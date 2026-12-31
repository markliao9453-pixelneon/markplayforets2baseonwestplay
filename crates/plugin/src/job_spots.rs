// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

//! ETS2 / ATS live pickup trailer spot & delivery parking spot reader.
//!
//! Shares its PE64 signature and `.data` Prism reflection rules with the companion's offline healthcheck in
//! [`westplay_shared::job_spots`]. Every memory read is guarded by user-space bounds and `VirtualQuery`
//! readability checks; any failure disables the reader once for the session so the game never crashes and
//! the map falls back cleanly to company pickup/drop-off flags.

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant};

use westplay_shared::job_spots::{
    JobSpotsOffsets, PLACEMENT_SIZE, PeSections, SectionBounds, decode_placement, parse_pe_sections, resolve_sections,
};
use westplay_shared::{JobSpot, JobSpots};
use windows::Win32::System::LibraryLoader::GetModuleHandleW;
use windows::Win32::System::Memory::{
    MEM_COMMIT, MEMORY_BASIC_INFORMATION, PAGE_EXECUTE_READ, PAGE_EXECUTE_READWRITE, PAGE_EXECUTE_WRITECOPY,
    PAGE_GUARD, PAGE_PROTECTION_FLAGS, PAGE_READONLY, PAGE_READWRITE, PAGE_WRITECOPY, VirtualQuery,
};
use windows::core::PCWSTR;

use crate::{bridge, log};

const TICK_INTERVAL: Duration = Duration::from_millis(100);
const MIN_USER_ADDR: usize = 0x1_0000;
const MAX_USER_ADDR: usize = 0x7FFF_FFFF_FFFF;
const READABLE_PAGE_FLAGS: PAGE_PROTECTION_FLAGS = PAGE_PROTECTION_FLAGS(
    PAGE_READONLY.0
        | PAGE_READWRITE.0
        | PAGE_WRITECOPY.0
        | PAGE_EXECUTE_READ.0
        | PAGE_EXECUTE_READWRITE.0
        | PAGE_EXECUTE_WRITECOPY.0,
);

struct InitState {
    base: usize,
    offsets: Option<JobSpotsOffsets>,
}

struct Runtime {
    last_tick: Instant,
    disabled_runtime: bool,
    last_published: JobSpots,
    has_published: bool,
    active_logged: bool,
}

static INIT: OnceLock<InitState> = OnceLock::new();
static RUNTIME: OnceLock<Mutex<Runtime>> = OnceLock::new();
static DISABLED_LOGGED: AtomicBool = AtomicBool::new(false);

fn is_readable(addr: usize, len: usize) -> bool {
    if len == 0 {
        return true;
    }
    let Some(end) = addr.checked_add(len) else {
        return false;
    };
    if addr < MIN_USER_ADDR || end > MAX_USER_ADDR {
        return false;
    }
    let mut cur = addr;
    while cur < end {
        let mut mbi = MEMORY_BASIC_INFORMATION::default();
        // SAFETY: `VirtualQuery` writes into stack-local `mbi` without dereferencing `cur`.
        let queried = unsafe { VirtualQuery(Some(cur as *const _), &mut mbi, size_of::<MEMORY_BASIC_INFORMATION>()) };
        if queried == 0 || mbi.State != MEM_COMMIT {
            return false;
        }
        if (mbi.Protect.0 & PAGE_GUARD.0) != 0 || (mbi.Protect.0 & READABLE_PAGE_FLAGS.0) == 0 {
            return false;
        }
        let region_end = (mbi.BaseAddress as usize).saturating_add(mbi.RegionSize);
        if region_end <= cur {
            return false;
        }
        cur = region_end;
    }
    true
}

fn mapped_section<'a>(base: usize, size_of_image: usize, sec: SectionBounds) -> Option<&'a [u8]> {
    let rva = sec.rva as usize;
    let len = sec.raw_size.min(sec.virtual_size) as usize;
    if len == 0 || rva.checked_add(len)? > size_of_image {
        return None;
    }
    let addr = base.checked_add(rva)?;
    if !is_readable(addr, len) {
        return None;
    }
    // SAFETY: `addr..addr+len` lies inside the main executable module mapped for the process's lifetime
    // and was verified committed and readable via `is_readable`.
    Some(unsafe { std::slice::from_raw_parts(addr as *const u8, len) })
}

fn init() -> &'static InitState {
    INIT.get_or_init(|| {
        // SAFETY: `GetModuleHandleW(null)` returns the main executable module mapped for the process lifetime.
        let base = unsafe { GetModuleHandleW(PCWSTR::null()) }.map(|h| h.0 as usize).unwrap_or(0);
        if base == 0 || !is_readable(base, 4096) {
            log!("JobSpots: failed to resolve main module handle; safely disabled");
            return InitState { base: 0, offsets: None };
        }
        // SAFETY: `base..base+4096` was verified committed and readable above and stays mapped for the process.
        let header = unsafe { std::slice::from_raw_parts(base as *const u8, 4096) };
        let Ok(bounds) = parse_pe_sections(header) else {
            log!("JobSpots: PE64 section header inspection failed; safely disabled");
            return InitState { base, offsets: None };
        };
        let image_size = bounds.size_of_image as usize;
        let (Some(text), Some(rdata), Some(data)) = (
            mapped_section(base, image_size, bounds.text),
            mapped_section(base, image_size, bounds.rdata),
            mapped_section(base, image_size, bounds.data),
        ) else {
            log!("JobSpots: required PE64 sections unreadable; safely disabled");
            return InitState { base, offsets: None };
        };
        let pdata = bounds.pdata.and_then(|s| mapped_section(base, image_size, s));
        let sections = PeSections {
            image_base: base as u64,
            text_rva: bounds.text.rva,
            text,
            rdata_rva: bounds.rdata.rva,
            rdata,
            data_rva: bounds.data.rva,
            data,
            pdata,
        };
        let (rules, offsets) = resolve_sections(&sections);
        if let Some(resolved) = offsets {
            log!(
                "JobSpots: signature & reflection check passed (economy RVA {:#x}, chain +{:#x}/+{:#x}, source +{:#x}, target +{:#x}, sel +{:#x})",
                resolved.economy_global_rva,
                resolved.player_off,
                resolved.current_job_off,
                resolved.source_placement_off,
                resolved.target_placement_off,
                resolved.selected_target_off
            );
        } else {
            let bad: Vec<&str> = rules.iter().filter(|r| !r.matched).map(|r| r.name.as_str()).collect();
            log!("JobSpots: signature/reflection check degraded (unmatched: {:?}); safely disabled", bad);
        }
        InitState { base, offsets }
    })
}

fn read_usize(addr: usize) -> Option<usize> {
    if !is_readable(addr, size_of::<usize>()) {
        return None;
    }
    // SAFETY: `is_readable` verified all pages covering `addr..addr+size_of::<usize>()` are committed & readable.
    Some(unsafe { (addr as *const usize).read_unaligned() })
}

fn read_u8(addr: usize) -> Option<u8> {
    if !is_readable(addr, 1) {
        return None;
    }
    // SAFETY: `is_readable` verified the page containing `addr` is committed & readable.
    Some(unsafe { (addr as *const u8).read() })
}

fn read_i32(addr: usize) -> Option<i32> {
    if !is_readable(addr, size_of::<i32>()) {
        return None;
    }
    // SAFETY: `is_readable` verified all pages covering `addr..addr+4` are committed & readable.
    Some(unsafe { (addr as *const i32).read_unaligned() })
}

fn read_placement_bytes(addr: usize) -> Option<[u8; PLACEMENT_SIZE]> {
    if !is_readable(addr, PLACEMENT_SIZE) {
        return None;
    }
    let mut out = [0u8; PLACEMENT_SIZE];
    // SAFETY: `is_readable` verified all pages covering `addr..addr+PLACEMENT_SIZE` are committed & readable.
    unsafe {
        std::ptr::copy_nonoverlapping(addr as *const u8, out.as_mut_ptr(), PLACEMENT_SIZE);
    }
    Some(out)
}

fn publish(rt: &mut Runtime, next: JobSpots) {
    if rt.has_published && rt.last_published == next {
        return;
    }
    if let Some(b) = bridge::get() {
        b.plugin.job_spots.write(&next);
        rt.last_published = next;
        rt.has_published = true;
    }
}

fn disable_runtime(rt: &mut Runtime, reason: &str) {
    rt.disabled_runtime = true;
    publish(rt, JobSpots::default());
    if !DISABLED_LOGGED.swap(true, Ordering::AcqRel) {
        log!("JobSpots: runtime check failed ({reason}); safely disabled for this session");
    }
}

/// Polls active `player_job_u` pickup trailer and selected delivery parking spots and publishes them to
/// `bridge.plugin.job_spots`. Called on the game's main thread at the end of a telemetry frame.
pub fn tick() {
    let init = init();
    let Some(offsets) = init.offsets else {
        return;
    };

    let rt_mutex = RUNTIME.get_or_init(|| {
        Mutex::new(Runtime {
            last_tick: Instant::now() - TICK_INTERVAL,
            disabled_runtime: false,
            last_published: JobSpots::default(),
            has_published: false,
            active_logged: false,
        })
    });
    let mut rt = rt_mutex.lock().unwrap_or_else(|e| e.into_inner());
    if rt.disabled_runtime {
        return;
    }
    let now = Instant::now();
    if now.duration_since(rt.last_tick) < TICK_INTERVAL {
        return;
    }
    rt.last_tick = now;

    let Some(economy) = read_usize(init.base.saturating_add(offsets.economy_global_rva as usize)) else {
        disable_runtime(&mut rt, "economy global unreadable");
        return;
    };
    if economy == 0 {
        publish(&mut rt, JobSpots::default());
        return;
    }

    let Some(player) = read_usize(economy.saturating_add(offsets.player_off as usize)) else {
        disable_runtime(&mut rt, "player_u pointer unreadable");
        return;
    };
    if player == 0 {
        publish(&mut rt, JobSpots::default());
        return;
    }

    let Some(job_ptr) = read_usize(player.saturating_add(offsets.current_job_off as usize)) else {
        disable_runtime(&mut rt, "current_job pointer unreadable");
        return;
    };
    if job_ptr == 0 {
        publish(&mut rt, JobSpots::default());
        return;
    }

    let Some(loaded_byte) = read_u8(job_ptr.saturating_add(offsets.is_trailer_loaded_off as usize)) else {
        disable_runtime(&mut rt, "is_trailer_loaded unreadable");
        return;
    };
    if loaded_byte > 1 {
        disable_runtime(&mut rt, "implausible is_trailer_loaded boolean");
        return;
    }

    let Some(selected_target) = read_i32(job_ptr.saturating_add(offsets.selected_target_off as usize)) else {
        disable_runtime(&mut rt, "selected_target unreadable");
        return;
    };
    if !(-1..=8).contains(&selected_target) {
        disable_runtime(&mut rt, "implausible selected_target index");
        return;
    }

    let Some(source_raw) = read_placement_bytes(job_ptr.saturating_add(offsets.source_placement_off as usize)) else {
        disable_runtime(&mut rt, "source_placement unreadable");
        return;
    };
    let source = decode_placement(&source_raw).unwrap_or_default();

    let target = if let Some(target_off) = offsets.target_offset_for(selected_target) {
        let Some(target_raw) = read_placement_bytes(job_ptr.saturating_add(target_off as usize)) else {
            disable_runtime(&mut rt, "target_placement unreadable");
            return;
        };
        decode_placement(&target_raw).unwrap_or_default()
    } else {
        JobSpot::default()
    };

    let next = JobSpots {
        active: true,
        trailer_loaded: loaded_byte != 0,
        selected_target,
        source,
        target,
    };
    if !rt.active_logged || rt.last_published.selected_target != next.selected_target {
        rt.active_logged = true;
        log!(
            "JobSpots: live job (loaded={}, sel={}, source={:?}@{:.1},{:.1}, target={:?}@{:.1},{:.1})",
            next.trailer_loaded,
            next.selected_target,
            next.source.valid,
            next.source.x,
            next.source.z,
            next.target.valid,
            next.target.x,
            next.target.z
        );
    }
    publish(&mut rt, next);
}
