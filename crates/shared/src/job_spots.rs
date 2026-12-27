//! Static PE64 verification, pointer-chain decoding, `.data` Prism reflection parsing, and `placement_t`
//! decoding for ETS2 / ATS pickup trailer spots and delivery parking spots.
//!
//! Single source of truth shared between the companion's offline executable healthcheck (without launching
//! the game) and the in-game plugin (`crates/plugin/src/job_spots.rs`). No virtual addresses or
//! `player_job_u` field offsets are hardcoded; every offset is resolved dynamically from `.text` and `.data`.

use std::collections::HashMap;
use std::path::Path;

use crate::JobSpot;
use crate::convoy::{HealthReport, PeError, PeFingerprint, RuleOutcome};

const DOS_MAGIC: u16 = 0x5A4D;
const PE_SIGNATURE: [u8; 4] = *b"PE\0\0";
const PE64_OPTIONAL_MAGIC: u16 = 0x020B;
const MAX_SECTIONS: usize = 64;

/// Prism `placement_t` sector step (metres per sector index), verified from `.rdata` float constants used
/// by `placement_t` world conversion in ETS2 and ATS.
pub const SECTOR_STEP: f64 = 512.0;

/// Maximum plausible absolute world coordinate (metres) accepted from live game memory.
pub const MAX_WORLD_COORD: f64 = 500_000.0;

/// Encoded byte size of SCS Prism `placement_t` (`local_xyz: [f32; 3]`, `sector_xz: [i16; 2]`, `quat: [f32; 4]`).
pub const PLACEMENT_SIZE: usize = 32;

/// Prism reflection attribute descriptor stride in `.data` (40 bytes).
const REFLECTION_STRIDE: usize = 0x28;
/// Prism attribute type IDs in `.data` reflection tables.
const ATTR_TYPE_PLACEMENT: u64 = 0x19;
const ATTR_TYPE_I32: u64 = 0x27;
const ATTR_TYPE_BOOL: u64 = 0x39;
const ATTR_TYPE_UNIT_PTR: u64 = 0x3D;

/// Bounds of one PE64 section from the section header table.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct SectionBounds {
    pub rva: u32,
    pub virtual_size: u32,
    pub raw_offset: u32,
    pub raw_size: u32,
}

/// Parsed PE64 sections required to verify and resolve job spot offsets.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct PeSectionBounds {
    pub fingerprint: PeFingerprint,
    pub image_base: u64,
    pub size_of_image: u32,
    pub text: SectionBounds,
    pub rdata: SectionBounds,
    pub data: SectionBounds,
    pub pdata: Option<SectionBounds>,
}

/// Borrowed view of the PE64 sections, used identically for on-disk files and ASLR-mapped process images.
pub struct PeSections<'a> {
    /// Base address used to rebase absolute VAs stored in `.data` (`OptionalHeader.ImageBase` on disk,
    /// or `GetModuleHandleW(null)` in a running process).
    pub image_base: u64,
    pub text_rva: u32,
    pub text: &'a [u8],
    pub rdata_rva: u32,
    pub rdata: &'a [u8],
    pub data_rva: u32,
    pub data: &'a [u8],
    pub pdata: Option<&'a [u8]>,
}

/// Dynamically resolved offsets for traversing `core -> economy -> player_u -> current_job (player_job_u)`
/// and reading pickup/delivery `placement_t` fields.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct JobSpotsOffsets {
    pub core_global_rva: u32,
    pub economy_off: u32,
    pub player_off: u32,
    pub current_job_off: u32,
    pub target_placement_off: u32,
    pub target_placement_medium_off: u32,
    pub target_placement_hard_off: u32,
    pub target_placement_rigid_off: u32,
    pub selected_target_off: u32,
    pub source_placement_off: u32,
    pub is_trailer_loaded_off: u32,
}

impl JobSpotsOffsets {
    /// Returns the `player_job_u` field offset for `selected_target` (`0` easy, `1` medium, `2` hard, `3` rigid).
    pub fn target_offset_for(&self, selected_target: i32) -> Option<u32> {
        match selected_target {
            0 => Some(self.target_placement_off),
            1 => Some(self.target_placement_medium_off),
            2 => Some(self.target_placement_hard_off),
            3 => Some(self.target_placement_rigid_off),
            _ => None,
        }
    }
}

fn read_u16_le(bytes: &[u8], off: usize) -> Option<u16> {
    let slice = bytes.get(off..off + 2)?;
    Some(u16::from_le_bytes([slice[0], slice[1]]))
}

fn read_i16_le(bytes: &[u8], off: usize) -> Option<i16> {
    let slice = bytes.get(off..off + 2)?;
    Some(i16::from_le_bytes([slice[0], slice[1]]))
}

fn read_u32_le(bytes: &[u8], off: usize) -> Option<u32> {
    let slice = bytes.get(off..off + 4)?;
    Some(u32::from_le_bytes([slice[0], slice[1], slice[2], slice[3]]))
}

fn read_u64_le(bytes: &[u8], off: usize) -> Option<u64> {
    let slice = bytes.get(off..off + 8)?;
    Some(u64::from_le_bytes(slice.try_into().ok()?))
}

fn read_f32_le(bytes: &[u8], off: usize) -> Option<f32> {
    let slice = bytes.get(off..off + 4)?;
    Some(f32::from_le_bytes([slice[0], slice[1], slice[2], slice[3]]))
}

/// Parses PE64 headers and locates `.text`, `.rdata`, `.data`, and optional `.pdata`.
pub fn parse_pe_sections(bytes: &[u8]) -> Result<PeSectionBounds, PeError> {
    if read_u16_le(bytes, 0) != Some(DOS_MAGIC) {
        return Err(PeError::InvalidHeader("missing MZ signature"));
    }
    let e_lfanew = read_u32_le(bytes, 0x3C).ok_or(PeError::InvalidHeader("missing e_lfanew"))? as usize;
    let sig = bytes.get(e_lfanew..e_lfanew + 4).ok_or(PeError::InvalidHeader("e_lfanew out of bounds"))?;
    if sig != PE_SIGNATURE {
        return Err(PeError::InvalidHeader("missing PE signature"));
    }
    let coff = e_lfanew + 4;
    let num_sections = read_u16_le(bytes, coff + 2).ok_or(PeError::InvalidHeader("missing section count"))? as usize;
    if num_sections == 0 || num_sections > MAX_SECTIONS {
        return Err(PeError::InvalidHeader("implausible section count"));
    }
    let time_date_stamp = read_u32_le(bytes, coff + 4).ok_or(PeError::InvalidHeader("missing TimeDateStamp"))?;
    let opt_size =
        read_u16_le(bytes, coff + 16).ok_or(PeError::InvalidHeader("missing SizeOfOptionalHeader"))? as usize;
    let opt = coff + 20;
    if opt_size < 0x40 || bytes.len() < opt + opt_size {
        return Err(PeError::InvalidHeader("truncated optional header"));
    }
    if read_u16_le(bytes, opt) != Some(PE64_OPTIONAL_MAGIC) {
        return Err(PeError::InvalidHeader("not a PE32+ (64-bit) image"));
    }
    let image_base = read_u64_le(bytes, opt + 24).ok_or(PeError::InvalidHeader("missing ImageBase"))?;
    let size_of_image = read_u32_le(bytes, opt + 56).ok_or(PeError::InvalidHeader("missing SizeOfImage"))?;
    let sections_start = opt + opt_size;

    let mut text = None;
    let mut rdata = None;
    let mut data = None;
    let mut pdata = None;

    for i in 0..num_sections {
        let entry = sections_start + i * 40;
        let name = bytes.get(entry..entry + 8).ok_or(PeError::InvalidHeader("truncated section table"))?;
        let bounds = SectionBounds {
            virtual_size: read_u32_le(bytes, entry + 8).ok_or(PeError::InvalidHeader("section vsize"))?,
            rva: read_u32_le(bytes, entry + 12).ok_or(PeError::InvalidHeader("section rva"))?,
            raw_size: read_u32_le(bytes, entry + 16).ok_or(PeError::InvalidHeader("section raw size"))?,
            raw_offset: read_u32_le(bytes, entry + 20).ok_or(PeError::InvalidHeader("section raw ptr"))?,
        };
        if name.starts_with(b".text\0") || name == b".text\0\0\0" {
            text = Some(bounds);
        } else if name.starts_with(b".rdata\0") || name == b".rdata\0\0" {
            rdata = Some(bounds);
        } else if name.starts_with(b".data\0") || name == b".data\0\0\0" {
            data = Some(bounds);
        } else if name.starts_with(b".pdata\0") || name == b".pdata\0\0" {
            pdata = Some(bounds);
        }
    }

    let text = text.ok_or(PeError::MissingTextSection)?;
    let rdata = rdata.ok_or(PeError::InvalidHeader("missing .rdata section"))?;
    let data = data.ok_or(PeError::InvalidHeader("missing .data section"))?;

    Ok(PeSectionBounds {
        fingerprint: PeFingerprint { time_date_stamp, size_of_image },
        image_base,
        size_of_image,
        text,
        rdata,
        data,
        pdata,
    })
}

fn find_bytes(haystack: &[u8], needle: &[u8]) -> Option<usize> {
    if needle.is_empty() || haystack.len() < needle.len() {
        return None;
    }
    haystack.windows(needle.len()).position(|w| w == needle)
}

fn find_rdata_cstr_rva(sections: &PeSections<'_>, needle_with_nul: &[u8]) -> Option<u32> {
    let off = find_bytes(sections.rdata, needle_with_nul)?;
    sections.rdata_rva.checked_add(u32::try_from(off).ok()?)
}

fn read_rdata_cstr<'a>(sections: &PeSections<'a>, va: u64) -> Option<&'a str> {
    let rva = u32::try_from(va.checked_sub(sections.image_base)?).ok()?;
    let rel = rva.checked_sub(sections.rdata_rva)? as usize;
    let tail = sections.rdata.get(rel..)?;
    let limit = tail.len().min(96);
    let nul = tail[..limit].iter().position(|&b| b == 0)?;
    if nul == 0 {
        return None;
    }
    let slice = &tail[..nul];
    if !slice.iter().all(|&b| (0x20..=0x7E).contains(&b)) {
        return None;
    }
    std::str::from_utf8(slice).ok()
}

/// Decodes a RIP-relative `lea` (`48/4C 8D <modrm:05> disp32`) at `off` inside `.text`.
fn lea_target_rva(text_rva: u32, text: &[u8], off: usize) -> Option<u32> {
    let b = text.get(off..off + 7)?;
    if (b[0] == 0x48 || b[0] == 0x4C) && b[1] == 0x8D && (b[2] & 0xC7) == 0x05 {
        let disp = i32::from_le_bytes([b[3], b[4], b[5], b[6]]) as i64;
        let next = text_rva as i64 + off as i64 + 7;
        u32::try_from(next + disp).ok()
    } else {
        None
    }
}

fn find_lea_refs(text_rva: u32, text: &[u8], target_rva: u32) -> Vec<usize> {
    let mut hits = Vec::new();
    if text.len() < 7 {
        return hits;
    }
    for i in 0..=text.len() - 7 {
        if lea_target_rva(text_rva, text, i) == Some(target_rva) {
            hits.push(i);
        }
    }
    hits
}

/// Resolves the shared core global pointer RVA via the `truck.navigation.distance` telemetry getter.
fn resolve_core_global_rva(sections: &PeSections<'_>) -> (usize, Option<u32>) {
    let Some(name_rva) = find_rdata_cstr_rva(sections, b"truck.navigation.distance\0") else {
        return (0, None);
    };
    let mut globals = Vec::new();
    for site in find_lea_refs(sections.text_rva, sections.text, name_rva) {
        for back in 1..=64 {
            let Some(pos) = site.checked_sub(back) else { break };
            let Some(getter_rva) = lea_target_rva(sections.text_rva, sections.text, pos) else {
                continue;
            };
            let Some(goff) = getter_rva.checked_sub(sections.text_rva).map(|v| v as usize) else {
                continue;
            };
            let Some(b) = sections.text.get(goff..goff + 16) else {
                continue;
            };
            if b[..4] == [0x48, 0x83, 0xEC, 0x28] && b[4..7] == [0x48, 0x8B, 0x05] {
                let disp = i32::from_le_bytes([b[7], b[8], b[9], b[10]]) as i64;
                if let Ok(global_rva) = u32::try_from(getter_rva as i64 + 11 + disp) {
                    if !globals.contains(&global_rva) {
                        globals.push(global_rva);
                    }
                    break;
                }
            }
        }
    }
    if globals.len() == 1 { (1, Some(globals[0])) } else { (globals.len(), None) }
}

/// Finds the enclosing function's start RVA for `rva` via `.pdata` runtime function table.
fn pdata_function_start(pdata: &[u8], rva: u32) -> Option<u32> {
    let count = pdata.len() / 12;
    if count == 0 {
        return None;
    }
    let mut low = 0usize;
    let mut high = count;
    while low < high {
        let mid = (low + high) / 2;
        let begin = read_u32_le(pdata, mid * 12)?;
        if begin <= rva {
            low = mid + 1;
        } else {
            high = mid;
        }
    }
    let idx = low.checked_sub(1)?;
    let begin = read_u32_le(pdata, idx * 12)?;
    let end = read_u32_le(pdata, idx * 12 + 4)?;
    (rva >= begin && rva < end).then_some(begin)
}

/// Parses a `mov rdx, [base_reg + disp]` instruction ending at `end` (either 4-byte disp8 or 7-byte disp32).
fn match_mov_rdx_from_reg_ending_at(text: &[u8], end: usize) -> Option<u32> {
    // 7-byte disp32: `48/49 8B 90..97 disp32` (exclude RSP=4, RBP=5)
    if end >= 7 {
        let b = &text[end - 7..end];
        let rm = b[2] & 0x07;
        if (b[0] == 0x48 || b[0] == 0x49) && b[1] == 0x8B && (b[2] & 0xF8) == 0x90 && rm != 4 && rm != 5 {
            let disp = i32::from_le_bytes([b[3], b[4], b[5], b[6]]);
            if (0..0x1000).contains(&disp) {
                return Some(disp as u32);
            }
        }
    }
    // 4-byte disp8: `48/49 8B 50..57 disp8` (exclude RSP=4, RBP=5)
    if end >= 4 {
        let b = &text[end - 4..end];
        let rm = b[2] & 0x07;
        if (b[0] == 0x48 || b[0] == 0x49) && b[1] == 0x8B && (b[2] & 0xF8) == 0x50 && rm != 4 && rm != 5 {
            let disp = b[3] as i8;
            if disp >= 0 {
                return Some(disp as u32);
            }
        }
    }
    None
}

/// Decodes `(economy_off, player_off, current_job_off)` immediately preceding a `call publish_job` at `call_off`.
fn decode_job_chain_before_call(text: &[u8], call_off: usize) -> Option<(u32, u32, u32)> {
    // Expect `test rcx, rcx` (`48 85 C9`) + `jz short` (`74 xx`) immediately before `call rel32`.
    if call_off < 16 {
        return None;
    }
    let test_off = call_off - 5;
    if text.get(test_off..call_off - 1) != Some(&[0x48, 0x85, 0xC9, 0x74]) {
        return None;
    }

    // Immediately before `test rcx, rcx`: `mov rcx, [rax + current_job_off]`
    // (`48 8B 48 disp8` or `48 8B 88 disp32`).
    let (after_player, current_job_off) = if test_off >= 4 && text[test_off - 4..test_off - 1] == [0x48, 0x8B, 0x48] {
        let disp = text[test_off - 1] as i8;
        if disp < 0 {
            return None;
        }
        (test_off - 4, disp as u32)
    } else if test_off >= 7 && text[test_off - 7..test_off - 4] == [0x48, 0x8B, 0x88] {
        let disp = i32::from_le_bytes(text[test_off - 4..test_off].try_into().ok()?);
        if !(0..0x1000).contains(&disp) {
            return None;
        }
        (test_off - 7, disp as u32)
    } else {
        return None;
    };

    // Immediately before that: `mov rax, [rdx + player_off]`
    // (`48 8B 42 disp8` or `48 8B 82 disp32`).
    let (after_econ, player_off) = if after_player >= 4 && text[after_player - 4..after_player - 1] == [0x48, 0x8B, 0x42]
    {
        let disp = text[after_player - 1] as i8;
        if disp < 0 {
            return None;
        }
        (after_player - 4, disp as u32)
    } else if after_player >= 7 && text[after_player - 7..after_player - 4] == [0x48, 0x8B, 0x82] {
        let disp = i32::from_le_bytes(text[after_player - 4..after_player].try_into().ok()?);
        if !(0..0x1000).contains(&disp) {
            return None;
        }
        (after_player - 7, disp as u32)
    } else {
        return None;
    };

    // Before `mov rax, [rdx + player_off]`, allow 0..=4 bytes of independent register setup (e.g. `32 DB` `xor bl, bl`).
    for gap in 0..=4usize {
        if let Some(end) = after_econ.checked_sub(gap)
            && let Some(economy_off) = match_mov_rdx_from_reg_ending_at(text, end)
        {
            return Some((economy_off, player_off, current_job_off));
        }
    }
    None
}

/// Resolves `(economy_off, player_off, current_job_off)` from callers of the `cargo.loaded` publisher function.
fn resolve_job_chain(sections: &PeSections<'_>) -> (usize, Option<(u32, u32, u32)>) {
    let Some(cl_rva) = find_rdata_cstr_rva(sections, b"cargo.loaded\0") else {
        return (0, None);
    };
    let refs = find_lea_refs(sections.text_rva, sections.text, cl_rva);
    if refs.len() != 1 {
        return (refs.len(), None);
    }
    let Some(pdata) = sections.pdata else {
        return (0, None);
    };
    let ref_rva = sections.text_rva.saturating_add(refs[0] as u32);
    let Some(publish_fn_rva) = pdata_function_start(pdata, ref_rva) else {
        return (0, None);
    };

    let mut decoded = Vec::new();
    let text = sections.text;
    if text.len() < 5 {
        return (0, None);
    }
    for i in 0..=text.len() - 5 {
        if text[i] != 0xE8 {
            continue;
        }
        let disp = i32::from_le_bytes([text[i + 1], text[i + 2], text[i + 3], text[i + 4]]) as i64;
        let target = sections.text_rva as i64 + i as i64 + 5 + disp;
        if target == publish_fn_rva as i64
            && let Some(chain) = decode_job_chain_before_call(text, i)
        {
            decoded.push(chain);
        }
    }

    if decoded.is_empty() {
        return (0, None);
    }
    let first = decoded[0];
    if decoded.iter().all(|&c| c == first) {
        (1, Some(first))
    } else {
        (decoded.len(), None)
    }
}

/// Scans `.data` (8-byte aligned) for Prism reflection descriptors whose `+0x18` name pointer matches `name_va`
/// and whose `+0x08` attribute type matches `expected_type`. Returns matching `(entry_off, field_off, codec_va)`.
fn find_reflection_anchors(
    sections: &PeSections<'_>,
    name_with_nul: &[u8],
    expected_type: u64,
) -> Vec<(usize, u32, u64)> {
    let Some(name_rva) = find_rdata_cstr_rva(sections, name_with_nul) else {
        return Vec::new();
    };
    let Some(name_va) = sections.image_base.checked_add(u64::from(name_rva)) else {
        return Vec::new();
    };
    let needle = name_va.to_le_bytes();
    let data = sections.data;
    let mut hits = Vec::new();
    let mut off = 0x18usize;
    while off + 0x10 <= data.len() {
        if data[off..off + 8] == needle {
            let entry = off - 0x18;
            if let (Some(field_off), Some(attr_type), Some(codec_va)) = (
                read_u64_le(data, entry),
                read_u64_le(data, entry + 0x08),
                read_u64_le(data, entry + 0x20),
            ) && attr_type == expected_type
                && field_off < 0x2000
                && codec_va >= sections.image_base
            {
                hits.push((entry, field_off as u32, codec_va));
            }
        }
        off += 8;
    }
    hits
}

/// Resolves `player_u::current_job` offset from `.data` Prism reflection table to cross-check `.text`.
fn resolve_player_u_current_job(sections: &PeSections<'_>) -> (usize, Option<u32>) {
    let hits = find_reflection_anchors(sections, b"current_job\0", ATTR_TYPE_UNIT_PTR);
    if hits.len() == 1 { (1, Some(hits[0].1)) } else { (hits.len(), None) }
}

struct PlayerJobFields {
    target_placement: u32,
    target_placement_medium: u32,
    target_placement_hard: u32,
    target_placement_rigid: u32,
    selected_target: u32,
    source_placement: u32,
    is_trailer_loaded: u32,
}

/// Dynamically resolves `player_job_u` field offsets from its `.data` Prism reflection table (stride `0x28`).
fn resolve_player_job_fields(sections: &PeSections<'_>) -> (usize, Option<PlayerJobFields>) {
    let anchors = find_reflection_anchors(sections, b"target_placement\0", ATTR_TYPE_PLACEMENT);
    if anchors.len() != 1 {
        return (anchors.len(), None);
    }
    let (anchor_entry, _, codec_va) = anchors[0];
    let data = sections.data;

    let mut fields: HashMap<&str, (u32, u64)> = HashMap::new();
    let mut collect_entry = |entry: usize| -> bool {
        let (Some(field_off), Some(attr_type), Some(name_va), Some(entry_codec)) = (
            read_u64_le(data, entry),
            read_u64_le(data, entry + 0x08),
            read_u64_le(data, entry + 0x18),
            read_u64_le(data, entry + 0x20),
        ) else {
            return false;
        };
        if entry_codec != codec_va || field_off >= 0x2000 {
            return false;
        }
        let Some(name) = read_rdata_cstr(sections, name_va) else {
            return false;
        };
        // Reject duplicate attribute names inside the same table.
        if fields.insert(name, (field_off as u32, attr_type)).is_some() {
            return false;
        }
        true
    };

    if !collect_entry(anchor_entry) {
        return (0, None);
    }
    // Walk backward along the table.
    let mut cur = anchor_entry;
    while let Some(prev) = cur.checked_sub(REFLECTION_STRIDE) {
        if !collect_entry(prev) {
            break;
        }
        cur = prev;
    }
    // Walk forward along the table.
    let mut cur = anchor_entry;
    while let Some(next) = cur.checked_add(REFLECTION_STRIDE) {
        if next + REFLECTION_STRIDE > data.len() || !collect_entry(next) {
            break;
        }
        cur = next;
    }

    let get = |name: &str, expected_type: u64| -> Option<u32> {
        let &(off, attr_type) = fields.get(name)?;
        (attr_type == expected_type).then_some(off)
    };

    let (
        Some(target_placement),
        Some(target_placement_medium),
        Some(target_placement_hard),
        Some(target_placement_rigid),
        Some(selected_target),
        Some(source_placement),
        Some(is_trailer_loaded),
    ) = (
        get("target_placement", ATTR_TYPE_PLACEMENT),
        get("target_placement_medium", ATTR_TYPE_PLACEMENT),
        get("target_placement_hard", ATTR_TYPE_PLACEMENT),
        get("target_placement_rigid", ATTR_TYPE_PLACEMENT),
        get("selected_target", ATTR_TYPE_I32),
        get("source_placement", ATTR_TYPE_PLACEMENT),
        get("is_trailer_loaded", ATTR_TYPE_BOOL),
    )
    else {
        return (0, None);
    };

    (
        1,
        Some(PlayerJobFields {
            target_placement,
            target_placement_medium,
            target_placement_hard,
            target_placement_rigid,
            selected_target,
            source_placement,
            is_trailer_loaded,
        }),
    )
}

/// Evaluates all job-spot signature & reflection rules against PE64 sections.
/// Returns offsets only when every rule matches uniquely and `.text` agrees with `.data` reflection.
pub fn resolve_sections(sections: &PeSections<'_>) -> (Vec<RuleOutcome>, Option<JobSpotsOffsets>) {
    let (core_count, core_global_rva) = resolve_core_global_rva(sections);
    let (chain_count, chain) = resolve_job_chain(sections);
    let (player_refl_count, player_current_job_off) = resolve_player_u_current_job(sections);
    let (job_refl_count, job_fields) = resolve_player_job_fields(sections);

    let rules = vec![
        RuleOutcome {
            name: "job_spots_core_global".to_owned(),
            matched: core_global_rva.is_some(),
            count: core_count,
        },
        RuleOutcome {
            name: "job_spots_cargo_loaded_chain".to_owned(),
            matched: chain.is_some(),
            count: chain_count,
        },
        RuleOutcome {
            name: "job_spots_player_u_reflection".to_owned(),
            matched: player_current_job_off.is_some(),
            count: player_refl_count,
        },
        RuleOutcome {
            name: "job_spots_player_job_u_reflection".to_owned(),
            matched: job_fields.is_some(),
            count: job_refl_count,
        },
    ];

    let (Some(core_global_rva), Some((economy_off, player_off, current_job_off)), Some(refl_job_off), Some(fields)) =
        (core_global_rva, chain, player_current_job_off, job_fields)
    else {
        return (rules, None);
    };

    // Cross-check `.text` `player_u -> current_job` offset against `.data` Prism reflection.
    if current_job_off != refl_job_off {
        return (rules, None);
    }

    (
        rules,
        Some(JobSpotsOffsets {
            core_global_rva,
            economy_off,
            player_off,
            current_job_off,
            target_placement_off: fields.target_placement,
            target_placement_medium_off: fields.target_placement_medium,
            target_placement_hard_off: fields.target_placement_hard,
            target_placement_rigid_off: fields.target_placement_rigid,
            selected_target_off: fields.selected_target,
            source_placement_off: fields.source_placement,
            is_trailer_loaded_off: fields.is_trailer_loaded,
        }),
    )
}

/// Decodes a 32-byte SCS Prism `placement_t` into world `(x, z)` metres and heading in turns (`0..1`,
/// counter-clockwise from north, matching `Telemetry::heading`). Returns `None` for identity/unset,
/// non-finite, or out-of-bounds placements.
pub fn decode_placement(raw: &[u8; PLACEMENT_SIZE]) -> Option<JobSpot> {
    let local_x = read_f32_le(raw, 0x00)?;
    let local_y = read_f32_le(raw, 0x04)?;
    let local_z = read_f32_le(raw, 0x08)?;
    let sector_x = read_i16_le(raw, 0x0C)?;
    let sector_z = read_i16_le(raw, 0x0E)?;
    let qw = read_f32_le(raw, 0x10)?;
    let qx = read_f32_le(raw, 0x14)?;
    let qy = read_f32_le(raw, 0x18)?;
    let qz = read_f32_le(raw, 0x1C)?;

    if ![local_x, local_y, local_z, qw, qx, qy, qz].iter().all(|v| v.is_finite()) {
        return None;
    }

    let world_x = f64::from(sector_x) * SECTOR_STEP + f64::from(local_x);
    let world_z = f64::from(sector_z) * SECTOR_STEP + f64::from(local_z);
    if !world_x.is_finite()
        || !world_z.is_finite()
        || world_x.abs() > MAX_WORLD_COORD
        || world_z.abs() > MAX_WORLD_COORD
        || (world_x.abs() < 1e-3 && world_z.abs() < 1e-3)
    {
        return None;
    }

    let norm_sq = qw * qw + qx * qx + qy * qy + qz * qz;
    if !(0.25..=4.0).contains(&norm_sq) {
        return None;
    }
    let inv = norm_sq.sqrt().recip();
    let (w, x, y, z) = (qw * inv, qx * inv, qy * inv, qz * inv);

    // Prism rotates forward (0, 0, -1) by quaternion (w, x, y, z) to:
    //   fx = -2 * (x * z + w * y)
    //   fz = -(1 - 2 * (x * x + y * y))
    // Heading in turns CCW from north (-Z) matches `(-fx).atan2(-fz) / TAU` (same as `Telemetry::heading`).
    let yaw = (2.0 * (x * z + w * y)).atan2(1.0 - 2.0 * (x * x + y * y));
    if !yaw.is_finite() {
        return None;
    }
    let heading = (yaw / std::f32::consts::TAU).rem_euclid(1.0);
    Some(JobSpot { valid: true, x: world_x, z: world_z, heading })
}

fn slice_section<'a>(bytes: &'a [u8], sec: SectionBounds) -> Option<&'a [u8]> {
    let start = sec.raw_offset as usize;
    let len = sec.raw_size.min(sec.virtual_size) as usize;
    bytes.get(start..start.checked_add(len)?)
}

/// Checks full PE64 executable bytes in memory and returns offline compatibility report.
pub fn check_pe_bytes(bytes: &[u8]) -> Result<HealthReport, PeError> {
    let bounds = parse_pe_sections(bytes)?;
    let text = slice_section(bytes, bounds.text).ok_or(PeError::MissingTextSection)?;
    let rdata = slice_section(bytes, bounds.rdata).ok_or(PeError::InvalidHeader(".rdata out of bounds"))?;
    let data = slice_section(bytes, bounds.data).ok_or(PeError::InvalidHeader(".data out of bounds"))?;
    let pdata = bounds.pdata.and_then(|s| slice_section(bytes, s));

    let sections = PeSections {
        image_base: bounds.image_base,
        text_rva: bounds.text.rva,
        text,
        rdata_rva: bounds.rdata.rva,
        rdata,
        data_rva: bounds.data.rva,
        data,
        pdata,
    };

    let (rules, offsets) = resolve_sections(&sections);
    let unmatched: Vec<String> = rules.iter().filter(|r| !r.matched).map(|r| r.name.clone()).collect();
    let error = if offsets.is_none() && unmatched.is_empty() {
        Some("current_job offset mismatch between .text and .data reflection".to_owned())
    } else {
        None
    };

    Ok(HealthReport {
        compatible: offsets.is_some() && unmatched.is_empty(),
        fingerprint: bounds.fingerprint,
        rules,
        unmatched,
        error,
    })
}

/// Runs [`check_pe_bytes`] against a game executable file on disk without launching it.
pub fn check_pe_file(path: &Path) -> Result<HealthReport, PeError> {
    let bytes = std::fs::read(path).map_err(|e| PeError::Io(e.to_string()))?;
    check_pe_bytes(&bytes)
}

#[cfg(test)]
mod tests {
    use super::*;

    const TEST_IMAGE_BASE: u64 = 0x1_4000_0000;
    const TEXT_RVA: u32 = 0x1000;
    const RDATA_RVA: u32 = 0x2000;
    const DATA_RVA: u32 = 0x3000;
    const PDATA_RVA: u32 = 0x4000;

    struct SyntheticOffsets {
        core_rva: u32,
        economy_off: u32,
        player_off: u32,
        text_current_job_off: u32,
        refl_current_job_off: u32,
        target_off: u32,
        medium_off: u32,
        hard_off: u32,
        rigid_off: u32,
        selected_off: u32,
        source_off: u32,
        loaded_off: u32,
        omit_source_field: bool,
    }

    impl Default for SyntheticOffsets {
        fn default() -> Self {
            Self {
                core_rva: 0x0371_7168,
                economy_off: 0xF0,
                player_off: 0x18,
                text_current_job_off: 0x28,
                refl_current_job_off: 0x28,
                target_off: 0x68,
                medium_off: 0x88,
                hard_off: 0xA8,
                rigid_off: 0xC8,
                selected_off: 0xEC,
                source_off: 0xF0,
                loaded_off: 0x13C,
                omit_source_field: false,
            }
        }
    }

    fn build_synthetic_pe(cfg: &SyntheticOffsets) -> Vec<u8> {
        let mut rdata = Vec::new();
        let mut add_str = |s: &[u8]| -> u32 {
            let rva = RDATA_RVA + rdata.len() as u32;
            rdata.extend_from_slice(s);
            rdata.push(0);
            while !rdata.len().is_multiple_of(8) {
                rdata.push(0);
            }
            rva
        };

        let nav_str_rva = add_str(b"truck.navigation.distance");
        let cl_str_rva = add_str(b"cargo.loaded");
        let current_job_str_rva = add_str(b"current_job");
        let target_str_rva = add_str(b"target_placement");
        let medium_str_rva = add_str(b"target_placement_medium");
        let hard_str_rva = add_str(b"target_placement_hard");
        let rigid_str_rva = add_str(b"target_placement_rigid");
        let source_str_rva = add_str(b"source_placement");
        let selected_str_rva = add_str(b"selected_target");
        let loaded_str_rva = add_str(b"is_trailer_loaded");

        let mut text = vec![0x90u8; 0x300];
        let emit_lea_rax = |buf: &mut [u8], off: usize, target_rva: u32| {
            buf[off..off + 3].copy_from_slice(&[0x48, 0x8D, 0x05]);
            let disp = target_rva as i32 - (TEXT_RVA as i32 + off as i32 + 7);
            buf[off + 3..off + 7].copy_from_slice(&disp.to_le_bytes());
        };
        let emit_call = |buf: &mut [u8], off: usize, target_rva: u32| {
            buf[off] = 0xE8;
            let disp = target_rva as i32 - (TEXT_RVA as i32 + off as i32 + 5);
            buf[off + 1..off + 5].copy_from_slice(&disp.to_le_bytes());
        };

        // 1. Telemetry getter at text+0x10: `sub rsp, 28h; mov rax, [core_rva]`
        let getter_off = 0x10;
        text[getter_off..getter_off + 7].copy_from_slice(&[0x48, 0x83, 0xEC, 0x28, 0x48, 0x8B, 0x05]);
        let core_disp = cfg.core_rva as i32 - (TEXT_RVA as i32 + getter_off as i32 + 11);
        text[getter_off + 7..getter_off + 11].copy_from_slice(&core_disp.to_le_bytes());

        // Registration site at text+0x40: `lea rax, [getter]; ...; lea rax, ["truck.navigation.distance"]`
        emit_lea_rax(&mut text, 0x40, TEXT_RVA + getter_off as u32);
        emit_lea_rax(&mut text, 0x50, nav_str_rva);

        // 2. publish_job function at text+0x80..0xC0 referencing "cargo.loaded" at text+0x94
        let pub_fn_off = 0x80;
        emit_lea_rax(&mut text, 0x94, cl_str_rva);

        // Caller A at text+0x100: `mov rdx, [rsi + econ]; mov rax, [rdx + player]; mov rcx, [rax + job]; test rcx, rcx; jz +7; call pub_fn`
        let mut p = 0x100;
        text[p..p + 3].copy_from_slice(&[0x48, 0x8B, 0x96]);
        text[p + 3..p + 7].copy_from_slice(&cfg.economy_off.to_le_bytes());
        p += 7;
        text[p..p + 4].copy_from_slice(&[0x48, 0x8B, 0x42, cfg.player_off as u8]);
        p += 4;
        text[p..p + 4].copy_from_slice(&[0x48, 0x8B, 0x48, cfg.text_current_job_off as u8]);
        p += 4;
        text[p..p + 5].copy_from_slice(&[0x48, 0x85, 0xC9, 0x74, 0x07]);
        p += 5;
        emit_call(&mut text, p, TEXT_RVA + pub_fn_off as u32);

        // Caller B at text+0x160 with `xor bl, bl` (`32 DB`) interleaved (matching real ETS2/ATS).
        let mut q = 0x160;
        text[q..q + 3].copy_from_slice(&[0x49, 0x8B, 0x96]);
        text[q + 3..q + 7].copy_from_slice(&cfg.economy_off.to_le_bytes());
        q += 7;
        text[q..q + 2].copy_from_slice(&[0x32, 0xDB]);
        q += 2;
        text[q..q + 4].copy_from_slice(&[0x48, 0x8B, 0x42, cfg.player_off as u8]);
        q += 4;
        text[q..q + 4].copy_from_slice(&[0x48, 0x8B, 0x48, cfg.text_current_job_off as u8]);
        q += 4;
        text[q..q + 5].copy_from_slice(&[0x48, 0x85, 0xC9, 0x74, 0x09]);
        q += 5;
        emit_call(&mut text, q, TEXT_RVA + pub_fn_off as u32);

        // 3. .pdata entries sorted by begin RVA
        let mut pdata = Vec::new();
        for (begin, end) in [(TEXT_RVA + pub_fn_off as u32, TEXT_RVA + 0xC0)] {
            pdata.extend_from_slice(&begin.to_le_bytes());
            pdata.extend_from_slice(&end.to_le_bytes());
            pdata.extend_from_slice(&0u32.to_le_bytes());
        }

        // 4. .data Prism reflection tables (stride 0x28: [offset, type, extra, name_va, codec_va])
        let mut data = vec![0u8; 0x400];
        let write_attr = |buf: &mut [u8], at: usize, field_off: u32, ty: u64, name_rva: u32, codec_va: u64| {
            buf[at..at + 8].copy_from_slice(&u64::from(field_off).to_le_bytes());
            buf[at + 8..at + 16].copy_from_slice(&ty.to_le_bytes());
            buf[at + 16..at + 24].copy_from_slice(&0u64.to_le_bytes());
            buf[at + 24..at + 32].copy_from_slice(&(TEST_IMAGE_BASE + u64::from(name_rva)).to_le_bytes());
            buf[at + 32..at + 40].copy_from_slice(&codec_va.to_le_bytes());
        };

        let job_codec = TEST_IMAGE_BASE + 0x01E4_EDC0;
        let mut cursor = 0x20;
        let entries: &[(u32, u64, u32, bool)] = &[
            (cfg.target_off, ATTR_TYPE_PLACEMENT, target_str_rva, true),
            (cfg.medium_off, ATTR_TYPE_PLACEMENT, medium_str_rva, true),
            (cfg.hard_off, ATTR_TYPE_PLACEMENT, hard_str_rva, true),
            (cfg.rigid_off, ATTR_TYPE_PLACEMENT, rigid_str_rva, true),
            (cfg.source_off, ATTR_TYPE_PLACEMENT, source_str_rva, !cfg.omit_source_field),
            (cfg.selected_off, ATTR_TYPE_I32, selected_str_rva, true),
            (cfg.loaded_off, ATTR_TYPE_BOOL, loaded_str_rva, true),
        ];
        for &(field_off, ty, str_rva, include) in entries {
            if include {
                write_attr(&mut data, cursor, field_off, ty, str_rva, job_codec);
                cursor += REFLECTION_STRIDE;
            }
        }

        // player_u::current_job entry with its own codec pointer
        let player_codec = TEST_IMAGE_BASE + 0x01E4_F430;
        write_attr(&mut data, 0x300, cfg.refl_current_job_off, ATTR_TYPE_UNIT_PTR, current_job_str_rva, player_codec);

        // Assemble PE64 image
        let e_lfanew = 0x80usize;
        let opt_size = 0xF0usize;
        let text_raw = 0x400usize;
        let rdata_raw = text_raw + text.len();
        let data_raw = rdata_raw + rdata.len();
        let pdata_raw = data_raw + data.len();
        let mut pe = vec![0u8; pdata_raw + pdata.len()];

        pe[0..2].copy_from_slice(&DOS_MAGIC.to_le_bytes());
        pe[0x3C..0x40].copy_from_slice(&(e_lfanew as u32).to_le_bytes());
        pe[e_lfanew..e_lfanew + 4].copy_from_slice(&PE_SIGNATURE);
        let coff = e_lfanew + 4;
        pe[coff + 2..coff + 4].copy_from_slice(&4u16.to_le_bytes());
        pe[coff + 4..coff + 8].copy_from_slice(&0x6B1F_C7B1u32.to_le_bytes());
        pe[coff + 16..coff + 18].copy_from_slice(&(opt_size as u16).to_le_bytes());
        let opt = coff + 20;
        pe[opt..opt + 2].copy_from_slice(&PE64_OPTIONAL_MAGIC.to_le_bytes());
        pe[opt + 24..opt + 32].copy_from_slice(&TEST_IMAGE_BASE.to_le_bytes());
        pe[opt + 56..opt + 60].copy_from_slice(&0x039F_9000u32.to_le_bytes());

        let write_sec = |buf: &mut [u8], idx: usize, name: &[u8; 8], rva: u32, raw_off: usize, raw_len: usize| {
            let at = opt + opt_size + idx * 40;
            buf[at..at + 8].copy_from_slice(name);
            buf[at + 8..at + 12].copy_from_slice(&(raw_len as u32).to_le_bytes());
            buf[at + 12..at + 16].copy_from_slice(&rva.to_le_bytes());
            buf[at + 16..at + 20].copy_from_slice(&(raw_len as u32).to_le_bytes());
            buf[at + 20..at + 24].copy_from_slice(&(raw_off as u32).to_le_bytes());
        };
        write_sec(&mut pe, 0, b".text\0\0\0", TEXT_RVA, text_raw, text.len());
        write_sec(&mut pe, 1, b".rdata\0\0", RDATA_RVA, rdata_raw, rdata.len());
        write_sec(&mut pe, 2, b".data\0\0\0", DATA_RVA, data_raw, data.len());
        write_sec(&mut pe, 3, b".pdata\0\0", PDATA_RVA, pdata_raw, pdata.len());

        pe[text_raw..text_raw + text.len()].copy_from_slice(&text);
        pe[rdata_raw..rdata_raw + rdata.len()].copy_from_slice(&rdata);
        pe[data_raw..data_raw + data.len()].copy_from_slice(&data);
        pe[pdata_raw..pdata_raw + pdata.len()].copy_from_slice(&pdata);
        pe
    }

    #[test]
    fn resolves_dynamic_offsets_even_when_reordered_or_shifted() {
        let cfg = SyntheticOffsets {
            core_rva: 0x0371_DEC0,
            economy_off: 0x108,
            player_off: 0x20,
            text_current_job_off: 0x30,
            refl_current_job_off: 0x30,
            target_off: 0x70,
            medium_off: 0x90,
            hard_off: 0xB0,
            rigid_off: 0xD0,
            selected_off: 0x100,
            source_off: 0x110,
            loaded_off: 0x154,
            omit_source_field: false,
        };
        let pe = build_synthetic_pe(&cfg);
        let report = check_pe_bytes(&pe).unwrap();
        assert!(report.compatible, "{report:?}");
        assert!(report.unmatched.is_empty());

        let bounds = parse_pe_sections(&pe).unwrap();
        let sections = PeSections {
            image_base: bounds.image_base,
            text_rva: bounds.text.rva,
            text: slice_section(&pe, bounds.text).unwrap(),
            rdata_rva: bounds.rdata.rva,
            rdata: slice_section(&pe, bounds.rdata).unwrap(),
            data_rva: bounds.data.rva,
            data: slice_section(&pe, bounds.data).unwrap(),
            pdata: bounds.pdata.and_then(|s| slice_section(&pe, s)),
        };
        let (_, offsets) = resolve_sections(&sections);
        let offsets = offsets.expect("expected resolved offsets");
        assert_eq!(offsets.core_global_rva, 0x0371_DEC0);
        assert_eq!(offsets.economy_off, 0x108);
        assert_eq!(offsets.player_off, 0x20);
        assert_eq!(offsets.current_job_off, 0x30);
        assert_eq!(offsets.target_offset_for(0), Some(0x70));
        assert_eq!(offsets.target_offset_for(1), Some(0x90));
        assert_eq!(offsets.target_offset_for(2), Some(0xB0));
        assert_eq!(offsets.target_offset_for(3), Some(0xD0));
        assert_eq!(offsets.target_offset_for(-1), None);
        assert_eq!(offsets.selected_target_off, 0x100);
        assert_eq!(offsets.source_placement_off, 0x110);
        assert_eq!(offsets.is_trailer_loaded_off, 0x154);
    }

    #[test]
    fn fails_safely_when_reflection_field_missing_or_chain_disagrees() {
        let missing_source = build_synthetic_pe(&SyntheticOffsets { omit_source_field: true, ..Default::default() });
        let report = check_pe_bytes(&missing_source).unwrap();
        assert!(!report.compatible);
        assert_eq!(report.unmatched, vec!["job_spots_player_job_u_reflection"]);

        let mismatch = build_synthetic_pe(&SyntheticOffsets {
            text_current_job_off: 0x28,
            refl_current_job_off: 0x30,
            ..Default::default()
        });
        let report = check_pe_bytes(&mismatch).unwrap();
        assert!(!report.compatible);
        assert!(report.error.is_some());
    }

    fn encode_placement(
        local: [f32; 3],
        sector: [i16; 2],
        quat: [f32; 4],
    ) -> [u8; PLACEMENT_SIZE] {
        let mut raw = [0u8; PLACEMENT_SIZE];
        raw[0x00..0x04].copy_from_slice(&local[0].to_le_bytes());
        raw[0x04..0x08].copy_from_slice(&local[1].to_le_bytes());
        raw[0x08..0x0C].copy_from_slice(&local[2].to_le_bytes());
        raw[0x0C..0x0E].copy_from_slice(&sector[0].to_le_bytes());
        raw[0x0E..0x10].copy_from_slice(&sector[1].to_le_bytes());
        raw[0x10..0x14].copy_from_slice(&quat[0].to_le_bytes());
        raw[0x14..0x18].copy_from_slice(&quat[1].to_le_bytes());
        raw[0x18..0x1C].copy_from_slice(&quat[2].to_le_bytes());
        raw[0x1C..0x20].copy_from_slice(&quat[3].to_le_bytes());
        raw
    }

    #[test]
    fn decodes_placement_world_coordinates_and_heading_turns() {
        // World coordinates use SECTOR_STEP = 512.0.
        let north = encode_placement([12.5, 4.0, -7.25], [10, -4], [1.0, 0.0, 0.0, 0.0]);
        let spot = decode_placement(&north).unwrap();
        assert!((spot.x - (10.0 * 512.0 + 12.5)).abs() < 1e-4);
        assert!((spot.z - (-4.0 * 512.0 - 7.25)).abs() < 1e-4);
        assert!(spot.heading.abs() < 1e-4, "north heading={}", spot.heading);

        // 90° CCW around +Y = West (-X), Telemetry::heading = 0.25.
        let half = std::f32::consts::FRAC_PI_4;
        let west = encode_placement([100.0, 0.0, 50.0], [0, 0], [half.cos(), 0.0, half.sin(), 0.0]);
        assert!((decode_placement(&west).unwrap().heading - 0.25).abs() < 1e-4);

        // 90° CW around +Y = East (+X), Telemetry::heading = 0.75.
        let east = encode_placement([100.0, 0.0, 50.0], [0, 0], [half.cos(), 0.0, -half.sin(), 0.0]);
        assert!((decode_placement(&east).unwrap().heading - 0.75).abs() < 1e-4);

        // 180° around +Y = South (+Z), Telemetry::heading = 0.50.
        let south = encode_placement([100.0, 0.0, 50.0], [0, 0], [0.0, 0.0, 1.0, 0.0]);
        assert!((decode_placement(&south).unwrap().heading - 0.5).abs() < 1e-4);

        // Identity/unset, out-of-bounds, and NaN placements are rejected cleanly.
        assert_eq!(decode_placement(&encode_placement([0.0, 0.0, 0.0], [0, 0], [1.0, 0.0, 0.0, 0.0])), None);
        assert_eq!(decode_placement(&encode_placement([0.0, 0.0, 0.0], [2000, 0], [1.0, 0.0, 0.0, 0.0])), None);
        assert_eq!(decode_placement(&encode_placement([f32::NAN, 0.0, 10.0], [0, 0], [1.0, 0.0, 0.0, 0.0])), None);
    }

    #[test]
    #[ignore = "needs game executables: WESTPLAY_GAME_EXES"]
    fn checks_real_game_executables() {
        let exes = std::env::var("WESTPLAY_GAME_EXES").expect("WESTPLAY_GAME_EXES");
        for exe in exes.split(';').filter(|p| !p.is_empty()) {
            let report = check_pe_file(Path::new(exe)).unwrap();
            println!("{exe}: compatible={} fp={} unmatched={:?}", report.compatible, report.fingerprint.tag(), report.unmatched);
            assert!(report.compatible, "{exe}: {report:?}");
        }
    }
}
