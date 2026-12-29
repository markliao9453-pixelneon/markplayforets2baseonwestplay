// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

//! Auto-discovery of new game, DLC, and mod vehicles (`def/vehicle/{truck,bus,car}/*`): reads their
//! `interior/*.sii` / `computers*.sui` (`gps_path`, `gps_drawable_size`) and measures `gps.tobj` screen
//! geometry (UV crop and physical aspect ratio) from their `.pmd` / `.pmg` interior and accessory models.

use std::collections::{BTreeSet, HashMap};
use std::path::PathBuf;

use westplay_mapdata::archive::Archive;
use westplay_mapdata::files::{GameFiles, Mount};
use westplay_mapdata::pmd::Pmd;
use westplay_mapdata::pmg::Pmg;
use westplay_shared::{AutoLayouts, AutoScreen, Glass, SCREEN_HEIGHT, SCREEN_WIDTH, layout_trucks, screen_layouts};

use crate::game::Kind;
use crate::game_mod::ShownPart;
use crate::trucks::{self, Source};

/// Minimum physical screen size (cm) to treat a `gps.tobj` piece as an infotainment display rather than a
/// tiny odometer/cluster window (such as the 2006 Crown Victoria's 256 x 256 cluster).
const MIN_SCREEN_WIDTH_CM: f64 = 8.0;
const MIN_SCREEN_HEIGHT_CM: f64 = 4.5;

/// `generic` (`ui/gps.sii`) `SHOWN_PARTS` strip in `game_mod.rs` (Scania 7" display).
const GENERIC_LEFT: f64 = 0.005;
const GENERIC_RIGHT: f64 = 0.995;
const GENERIC_TOP: f64 = 0.122;
const GENERIC_BOTTOM: f64 = 0.735;
/// Tolerance when deciding whether a `ui/gps.sii` screen fits inside Scania's `generic` strip vs needing
/// the full-canvas `generic-full` overlay.
const GENERIC_MARGIN: f64 = 0.015;

/// Mod vehicles that also exist as TruckersMP built-in vehicles: never emit `def/vehicle/...` overrides for
/// them into `westplay.scs`, because `westplay.scs` is mounted under TruckersMP where the SP mod isn't.
const SKIP_MOD_DEF_OVERRIDES: &[&str] = &["skoda.superb"];

/// A newly discovered dedicated `gps_path` screen to patch into `westplay.scs`.
#[derive(Clone, Debug, PartialEq)]
pub struct DiscoveredScreen {
    pub id: String,
    pub vehicle_id: String,
    pub script: String,
    pub script_text: String,
    pub shown: Option<ShownPart>,
    pub page_height: u32,
    pub is_bus: bool,
}

/// A newly discovered `gps_drawable_size` upgrade for a low-resolution (`<= 512` wide or default 256) screen
/// definition.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct SizeUpgrade {
    pub path: String,
    pub contents: Vec<u8>,
}

/// A discovered vehicle summary (for setup/companion reporting and mod building).
#[derive(Clone, Debug, PartialEq)]
pub struct DiscoveredVehicle {
    pub id: String,
    pub kind: &'static str,
    pub from_mod: bool,
    pub has_gps_screen: bool,
}

/// Everything auto-discovered from `game` and `mods`.
#[derive(Clone, Debug, Default)]
pub struct Discovery {
    pub screens: Vec<DiscoveredScreen>,
    pub size_upgrades: Vec<SizeUpgrade>,
    pub auto_layouts: AutoLayouts,
    pub vehicles: Vec<DiscoveredVehicle>,
}

/// Pre-indexed view of all readable mods so cross-archive lookups (split mods like `DEF_Volvo_FM5.scs` +
/// `VolvoFM5.scs`) touch only the small handful of mods that actually carry relevant directories instead of
/// scanning hundreds of unrelated trailer/skin/map/sound mods.
struct ModIndex {
    mounts: Vec<GameFiles>,
    /// Mods that contain `def/vehicle/{kind}/{id}`, keyed by `(kind, id)`.
    vehicle_owners: HashMap<(&'static str, String), Vec<usize>>,
    /// Mods that contain `def/vehicle/`.
    def_vehicle_mods: Vec<usize>,
    /// Mods that contain `vehicle/`.
    vehicle_model_mods: Vec<usize>,
    /// Mods that contain `ui/`.
    ui_mods: Vec<usize>,
    /// Mods that contain `automat/` or `material/`.
    material_mods: Vec<usize>,
}

impl ModIndex {
    fn build(mods: &[PathBuf]) -> Self {
        let mut mounts = Vec::new();
        let mut vehicle_owners: HashMap<(&'static str, String), Vec<usize>> = HashMap::new();
        let mut def_vehicle_mods = Vec::new();
        let mut vehicle_model_mods = Vec::new();
        let mut ui_mods = Vec::new();
        let mut material_mods = Vec::new();

        for mod_path in mods {
            let mount = if mod_path.is_dir() {
                Mount::Folder(mod_path.clone())
            } else {
                let Ok(archive) = Archive::open(mod_path) else { continue };
                Mount::Archive(archive)
            };
            let gf = GameFiles::new(vec![mount]);
            let Ok(top_dirs) = gf.dirs("") else { continue };
            let has_def = top_dirs.iter().any(|d| d == "def");
            let has_vehicle = top_dirs.iter().any(|d| d == "vehicle");
            let has_ui = top_dirs.iter().any(|d| d == "ui");
            let has_mat = top_dirs.iter().any(|d| d == "automat" || d == "material");
            if !has_def && !has_vehicle && !has_ui && !has_mat {
                continue;
            }
            let idx = mounts.len();
            if has_def {
                let mut found_vehicle = false;
                for kind_dir in ["truck", "bus", "car"] {
                    if let Ok(ids) = gf.dirs(&format!("def/vehicle/{kind_dir}"))
                        && !ids.is_empty()
                    {
                        found_vehicle = true;
                        for id in ids {
                            vehicle_owners.entry((kind_dir, id)).or_default().push(idx);
                        }
                    }
                }
                if found_vehicle {
                    def_vehicle_mods.push(idx);
                }
            }
            if has_vehicle {
                vehicle_model_mods.push(idx);
            }
            if has_ui {
                ui_mods.push(idx);
            }
            if has_mat {
                material_mods.push(idx);
            }
            mounts.push(gf);
        }

        Self { mounts, vehicle_owners, def_vehicle_mods, vehicle_model_mods, ui_mods, material_mods }
    }

    fn candidates_for_path(&self, path: &str) -> &[usize] {
        let clean = path.trim_start_matches('/');
        if let Some(rest) = clean.strip_prefix("def/vehicle/") {
            let mut parts = rest.split('/');
            if let (Some(kind), Some(id)) = (parts.next(), parts.next()) {
                let kind_static: &'static str = match kind {
                    "truck" => "truck",
                    "bus" => "bus",
                    "car" => "car",
                    _ => "",
                };
                if !kind_static.is_empty()
                    && let Some(owners) = self.vehicle_owners.get(&(kind_static, id.to_owned()))
                {
                    return owners;
                }
            }
            &self.def_vehicle_mods
        } else if clean.starts_with("vehicle/") {
            &self.vehicle_model_mods
        } else if clean.starts_with("ui/") {
            &self.ui_mods
        } else if clean.starts_with("automat/") || clean.starts_with("material/") {
            &self.material_mods
        } else {
            &[]
        }
    }
}

/// Read-only asset lookup across the primary source archive, indexed companion mods, and the base game + DLCs.
struct AssetPool<'a> {
    primary: &'a GameFiles,
    primary_mod_idx: Option<usize>,
    include_companion_mods: bool,
    index: &'a ModIndex,
    game: &'a GameFiles,
    mat_gps_cache: &'a std::cell::RefCell<HashMap<String, bool>>,
}

impl<'a> AssetPool<'a> {
    fn read_bytes_with_owner(&self, path: &str, hint_mod: Option<usize>) -> Option<(Vec<u8>, Option<usize>)> {
        if let Some(idx) = hint_mod
            && let Ok(Some(b)) = self.index.mounts[idx].read(path)
        {
            return Some((b, Some(idx)));
        }
        if let Ok(Some(b)) = self.primary.read(path) {
            return Some((b, self.primary_mod_idx));
        }
        if self.include_companion_mods {
            for &idx in self.index.candidates_for_path(path) {
                if self.primary_mod_idx == Some(idx) || hint_mod == Some(idx) {
                    continue;
                }
                if let Ok(Some(b)) = self.index.mounts[idx].read(path) {
                    return Some((b, Some(idx)));
                }
            }
        }
        if !std::ptr::eq(self.game, self.primary)
            && let Ok(Some(b)) = self.game.read(path)
        {
            return Some((b, None));
        }
        None
    }

    fn read_bytes(&self, path: &str) -> Option<Vec<u8>> {
        self.read_bytes_with_owner(path, None).map(|(b, _)| b)
    }

    fn read_text(&self, path: &str) -> Option<String> {
        self.read_bytes(path).and_then(|b| String::from_utf8(b).ok())
    }

    /// Checks whether a `.mat` file references `gps.tobj`, preferring the `.pmd`'s own mod and the base game
    /// before searching other mods, and memoizing results across the scan.
    fn mat_uses_gps(&self, clean_path: &str, owner_mod: Option<usize>) -> bool {
        if let Some(&cached) = self.mat_gps_cache.borrow().get(clean_path) {
            return cached;
        }
        let bytes = owner_mod
            .and_then(|idx| self.index.mounts[idx].read(clean_path).ok().flatten())
            .or_else(|| self.primary.read(clean_path).ok().flatten())
            .or_else(|| {
                if !std::ptr::eq(self.game, self.primary) {
                    self.game.read(clean_path).ok().flatten()
                } else {
                    None
                }
            })
            .or_else(|| {
                if !self.include_companion_mods {
                    return None;
                }
                for &idx in self.index.candidates_for_path(clean_path) {
                    if self.primary_mod_idx == Some(idx) || owner_mod == Some(idx) {
                        continue;
                    }
                    if let Ok(Some(b)) = self.index.mounts[idx].read(clean_path) {
                        return Some(b);
                    }
                }
                None
            });
        let uses_gps = bytes
            .and_then(|b| String::from_utf8(b).ok())
            .is_some_and(|t| t.to_ascii_lowercase().contains("gps.tobj"));
        self.mat_gps_cache.borrow_mut().insert(clean_path.to_owned(), uses_gps);
        uses_gps
    }

    /// How many mounts (mods + game) contain a file at `path` under `def/vehicle/{kind}/{id}/...`.
    fn file_owner_count(&self, kind_dir: &'static str, vehicle_id: &str, path: &str) -> usize {
        let mut count = usize::from(self.game.source(path).is_some());
        if let Some(owners) = self.index.vehicle_owners.get(&(kind_dir, vehicle_id.to_owned())) {
            for &idx in owners {
                if self.index.mounts[idx].source(path).is_some() {
                    count += 1;
                }
            }
        }
        count
    }

    /// Lists subdirectories of `dir` for `(kind_dir, vehicle_id)` across `primary` and matching companion mods.
    fn dirs_in_scope(&self, kind_dir: &'static str, vehicle_id: &str, dir: &str) -> Vec<String> {
        let mut out = BTreeSet::new();
        if let Ok(list) = self.primary.dirs(dir) {
            out.extend(list);
        }
        if self.include_companion_mods
            && let Some(owners) = self.index.vehicle_owners.get(&(kind_dir, vehicle_id.to_owned()))
        {
            for &idx in owners {
                if self.primary_mod_idx == Some(idx) {
                    continue;
                }
                if let Ok(list) = self.index.mounts[idx].dirs(dir) {
                    out.extend(list);
                }
            }
        }
        out.into_iter().collect()
    }

    /// Lists files directly in `dir` for `(kind_dir, vehicle_id)` across `primary` and matching companion mods.
    fn files_in_scope(&self, kind_dir: &'static str, vehicle_id: &str, dir: &str) -> Vec<String> {
        let mut out = BTreeSet::new();
        if let Ok(list) = self.primary.list(dir) {
            out.extend(list);
        }
        if self.include_companion_mods
            && let Some(owners) = self.index.vehicle_owners.get(&(kind_dir, vehicle_id.to_owned()))
        {
            for &idx in owners {
                if self.primary_mod_idx == Some(idx) {
                    continue;
                }
                if let Ok(list) = self.index.mounts[idx].list(dir) {
                    out.extend(list);
                }
            }
        }
        out.into_iter().collect()
    }
}

/// Scans `game` and installed `mods` for vehicles not in the static [`trucks::trucks`] list, extracting
/// dedicated `gps_path` scripts, `generic` / `generic-full` (`ui/gps.sii`) glass crops, low-res
/// `gps_drawable_size` upgrades, and all `def/vehicle/car/*` IDs.
pub fn scan(kind: Kind, game: &GameFiles, mods: &[PathBuf]) -> Discovery {
    let known_ids = static_vehicle_ids(kind);
    let known_scripts = static_gps_scripts();
    let mut discovery = Discovery::default();
    let mut seen_scripts: BTreeSet<String> = BTreeSet::new();
    let mut seen_generic: BTreeSet<String> = BTreeSet::new();
    let mut seen_cars: BTreeSet<String> = BTreeSet::new();
    let mut seen_vehicles: BTreeSet<String> = BTreeSet::new();
    let mut seen_upgrades: BTreeSet<String> = BTreeSet::new();

    // Pre-index all readable mods once so split-archive mods resolve each other in O(1) buckets while
    // skipping unrelated trailer/skin/sound/map mods.
    let index = ModIndex::build(mods);
    let mat_gps_cache = std::cell::RefCell::new(HashMap::new());

    // Scan game files first, then only mods that actually define vehicles (`def_vehicle_mods`).
    let game_pool = AssetPool {
        primary: game,
        primary_mod_idx: None,
        include_companion_mods: false,
        index: &index,
        game,
        mat_gps_cache: &mat_gps_cache,
    };
    scan_source(
        &game_pool,
        false,
        &known_ids,
        &known_scripts,
        &mut discovery,
        &mut seen_scripts,
        &mut seen_generic,
        &mut seen_cars,
        &mut seen_vehicles,
        &mut seen_upgrades,
    );
    for &idx in &index.def_vehicle_mods {
        let pool = AssetPool {
            primary: &index.mounts[idx],
            primary_mod_idx: Some(idx),
            include_companion_mods: true,
            index: &index,
            game,
            mat_gps_cache: &mat_gps_cache,
        };
        scan_source(
            &pool,
            true,
            &known_ids,
            &known_scripts,
            &mut discovery,
            &mut seen_scripts,
            &mut seen_generic,
            &mut seen_cars,
            &mut seen_vehicles,
            &mut seen_upgrades,
        );
    }

    for screen in &discovery.screens {
        discovery.auto_layouts.screens.push(AutoScreen {
            id: screen.id.clone(),
            page_height: screen.page_height,
            is_bus: screen.is_bus,
        });
    }
    discovery
}

fn static_vehicle_ids(kind: Kind) -> BTreeSet<&'static str> {
    let mut ids: BTreeSet<&'static str> = trucks::trucks(kind)
        .iter()
        .filter_map(|t| match t.source {
            Source::Game(id) | Source::Bus(id) | Source::Car(id) => Some(id),
            Source::Mod(_) | Source::Any => None,
        })
        .collect();
    // Shared-layout trucks already handled statically (e.g. `scania.r_2016`, `isuzu.giga`, Oyuncuyusbis coaches).
    for layout in ["generic", "ob-gps"] {
        ids.extend(layout_trucks(layout).iter().copied());
    }
    ids
}

fn static_gps_scripts() -> BTreeSet<&'static str> {
    let mut set = BTreeSet::new();
    for layout in screen_layouts() {
        for &script in layout.gps_scripts {
            set.insert(script);
        }
    }
    set
}

#[allow(clippy::too_many_arguments)]
fn scan_source(
    pool: &AssetPool<'_>,
    from_mod: bool,
    known_ids: &BTreeSet<&'static str>,
    known_scripts: &BTreeSet<&'static str>,
    discovery: &mut Discovery,
    seen_scripts: &mut BTreeSet<String>,
    seen_generic: &mut BTreeSet<String>,
    seen_cars: &mut BTreeSet<String>,
    seen_vehicles: &mut BTreeSet<String>,
    seen_upgrades: &mut BTreeSet<String>,
) {
    for (kind_dir, is_bus, is_car) in [("truck", false, false), ("bus", true, false), ("car", false, true)] {
        let base_dir = format!("def/vehicle/{kind_dir}");
        let Ok(ids) = pool.primary.dirs(&base_dir) else { continue };
        for id in ids {
            if is_car && seen_cars.insert(id.clone()) {
                discovery.auto_layouts.cars.push(id.clone());
            }
            if known_ids.contains(id.as_str()) {
                continue;
            }
            if !seen_vehicles.insert(format!("{kind_dir}:{id}")) {
                continue;
            }
            let vehicle_dir = format!("{base_dir}/{id}");
            let mut info = inspect_vehicle(pool, kind_dir, &id, &vehicle_dir);
            // Mod trucks that omit `gps_path` still render `ui/gps.sii` when they have a `gps.tobj` screen mesh.
            if from_mod && info.gps_paths.is_empty() && info.geometry.is_some() {
                info.gps_paths.insert("ui/gps.sii".to_owned());
            }
            let mut has_gps = false;
            let mut dedicated_count = 0usize;

            for gps_path in &info.gps_paths {
                if gps_path == "ui/gps.sii" {
                    if let Some(geom) = info.geometry
                        && !seen_generic.contains(&id)
                    {
                        if fits_generic_strip(geom.shown) {
                            if let Some(glass) = generic_glass_from_shown(geom.shown, geom.width_cm, geom.height_cm) {
                                seen_generic.insert(id.clone());
                                discovery.auto_layouts.generic_glasses.push((id.clone(), glass));
                                has_gps = true;
                            }
                        } else {
                            let glass = Glass {
                                left: geom.shown.left,
                                right: geom.shown.right,
                                top: geom.shown.top,
                                bottom: geom.shown.bottom,
                                width_cm: geom.width_cm,
                                height_cm: geom.height_cm,
                            };
                            seen_generic.insert(id.clone());
                            discovery.auto_layouts.generic_full_glasses.push((id.clone(), glass));
                            has_gps = true;
                        }
                    }
                } else if !known_scripts.contains(gps_path.as_str())
                    && !seen_scripts.contains(gps_path)
                    && let Some(script_text) = pool.read_text(gps_path)
                    && crate::game_mod::has_screen_on_group(&script_text)
                {
                    let (shown, page_height) = match info.geometry {
                        Some(geom) => (Some(geom.shown), geom.page_height),
                        None => (None, SCREEN_HEIGHT),
                    };
                    seen_scripts.insert(gps_path.clone());
                    let screen_id = if dedicated_count == 0 {
                        format!("auto:{id}")
                    } else {
                        format!("auto:{id}:{dedicated_count}")
                    };
                    dedicated_count += 1;
                    discovery.screens.push(DiscoveredScreen {
                        id: screen_id,
                        vehicle_id: id.clone(),
                        script: gps_path.clone(),
                        script_text,
                        shown,
                        page_height,
                        is_bus,
                    });
                    has_gps = true;
                }
            }

            if has_gps && (!from_mod || !SKIP_MOD_DEF_OVERRIDES.contains(&id.as_str())) {
                for (file_path, upgraded) in info.size_upgrades {
                    if pool.file_owner_count(kind_dir, &id, &file_path) > 1 {
                        continue;
                    }
                    if seen_upgrades.insert(file_path.clone()) {
                        discovery.size_upgrades.push(SizeUpgrade { path: file_path, contents: upgraded });
                    }
                }
            }

            discovery.vehicles.push(DiscoveredVehicle {
                id,
                kind: kind_dir,
                from_mod,
                has_gps_screen: has_gps,
            });
        }
    }
}

struct InteriorInfo {
    gps_paths: BTreeSet<String>,
    geometry: Option<ScreenGeometry>,
    size_upgrades: Vec<(String, Vec<u8>)>,
}

fn inspect_vehicle(pool: &AssetPool<'_>, kind_dir: &'static str, vehicle_id: &str, vehicle_dir: &str) -> InteriorInfo {
    let mut info = InteriorInfo { gps_paths: BTreeSet::new(), geometry: None, size_upgrades: Vec::new() };
    let interior_dir = format!("{vehicle_dir}/interior");
    let entries = pool.files_in_scope(kind_dir, vehicle_id, &interior_dir);
    // Skin/tuning-only mods have no `interior/` definitions for this vehicle: skip immediately.
    if entries.is_empty() {
        return info;
    }
    let mut visited = BTreeSet::new();
    let mut models = BTreeSet::new();

    for name in entries.iter().filter(|n| n.ends_with(".sii")) {
        let path = format!("{interior_dir}/{name}");
        let has_explicit_size =
            collect_sii_fields(pool, &interior_dir, &path, &mut visited, &mut info, &mut models, true);
        // Stock `ui/gps.sii` interiors without `gps_drawable_size` default to 256 x 256 (blurry): add 1024 x 1024.
        if !has_explicit_size
            && let Some(text) = pool.read_text(&path)
            && let Some(upgraded) = insert_drawable_size(&text, 1024, 1024)
        {
            info.size_upgrades.push((path, upgraded.into_bytes()));
        }
    }

    for pmd_path in models {
        if let Some(geom) = measure_pmd_gps(pool, &pmd_path)
            && info.geometry.is_none_or(|b| geom.width_cm * geom.height_cm > b.width_cm * b.height_cm)
        {
            info.geometry = Some(geom);
        }
    }

    // Some vehicles mount their infotainment screen as an interior accessory (e.g. Volvo FM5's `tablet_gps.pmd`).
    // Only inspect `interior_model:` entries (never exterior bumpers/lights/spoilers) so scanning stays fast.
    if info.geometry.is_none() {
        let accessory_dir = format!("{vehicle_dir}/accessory");
        let mut acc_models = BTreeSet::new();
        for slot in pool.dirs_in_scope(kind_dir, vehicle_id, &accessory_dir) {
            let slot_dir = format!("{accessory_dir}/{slot}");
            for name in pool.files_in_scope(kind_dir, vehicle_id, &slot_dir).into_iter().filter(|n| n.ends_with(".sii")) {
                let path = format!("{slot_dir}/{name}");
                let Some(text) = pool.read_text(&path) else { continue };
                // Skip `accessory_addon_int_ui_data` items (Cabin Accessories portable GPS / phone) which draw
                // their own `ui_path` / `ui_drawable_texture_path`, not the vehicle's `gps_path`.
                if text.lines().any(|l| l.trim_start().starts_with("ui_path")) {
                    continue;
                }
                for line in text.lines() {
                    let trimmed = line.trim();
                    if trimmed.starts_with("interior_model:")
                        && let Some(val) = quoted(trimmed)
                    {
                        let clean = val.trim_start_matches('/');
                        if clean.ends_with(".pmd") && !clean.starts_with("vehicle/truck/upgrade/interior_decors/") {
                            acc_models.insert(clean.to_owned());
                        }
                    }
                }
            }
        }
        for pmd_path in acc_models {
            if let Some(geom) = measure_pmd_gps(pool, &pmd_path)
                && info.geometry.is_none_or(|b| geom.width_cm * geom.height_cm > b.width_cm * b.height_cm)
            {
                info.geometry = Some(geom);
            }
        }
    }

    info
}

/// Collects `gps_path`, `model:`, and low-res `gps_drawable_size` from `path` and its `@include`s.
/// Returns whether `path` or any of its included files already defines `gps_drawable_size`.
fn collect_sii_fields(
    pool: &AssetPool<'_>,
    interior_dir: &str,
    path: &str,
    visited: &mut BTreeSet<String>,
    info: &mut InteriorInfo,
    models: &mut BTreeSet<String>,
    top_level: bool,
) -> bool {
    let first_visit = visited.insert(path.to_owned());
    let Some(text) = pool.read_text(path) else { return false };
    let mut includes = Vec::new();
    let mut upgrade_size: Option<(u32, u32)> = None;
    let mut has_size = false;

    for line in text.lines() {
        let trimmed = line.trim();
        if trimmed.starts_with("@include")
            && let Some(inc) = quoted(trimmed)
        {
            let inc_path = if let Some(abs) = inc.strip_prefix('/') {
                abs.to_owned()
            } else {
                format!("{interior_dir}/{inc}")
            };
            includes.push(inc_path);
        } else if trimmed.starts_with("gps_path")
            && let Some(val) = quoted(trimmed)
        {
            info.gps_paths.insert(val.trim_start_matches('/').to_owned());
        } else if trimmed.starts_with("model:")
            && let Some(val) = quoted(trimmed)
        {
            let clean = val.trim_start_matches('/');
            if clean.ends_with(".pmd") {
                models.insert(clean.to_owned());
            }
        } else if trimmed.starts_with("gps_drawable_size") {
            has_size = true;
            if first_visit
                && let Some((w, h)) = parse_size_pair(trimmed)
                && w > 0
                && w <= 512
                && h > 0
            {
                upgrade_size = Some(if w == h { (1024, 1024) } else { (1024, 512) });
            }
        }
    }

    if first_visit
        && let Some((nw, nh)) = upgrade_size
        && let Some(upgraded) = rewrite_drawable_size(&text, nw, nh)
    {
        info.size_upgrades.push((path.to_owned(), upgraded.into_bytes()));
    }

    for inc_path in includes {
        if !first_visit && !top_level {
            continue;
        }
        if collect_sii_fields(pool, interior_dir, &inc_path, visited, info, models, false) {
            has_size = true;
        }
    }
    has_size
}

fn quoted(line: &str) -> Option<&str> {
    let start = line.find('"')? + 1;
    let rest = &line[start..];
    let end = rest.find('"')?;
    Some(&rest[..end])
}

fn parse_size_pair(line: &str) -> Option<(u32, u32)> {
    let start = line.find('(')? + 1;
    let end = line[start..].find(')')? + start;
    let mut parts = line[start..end].split(',').map(|p| p.trim().parse::<u32>().ok());
    Some((parts.next()??, parts.next()??))
}

fn rewrite_drawable_size(text: &str, w: u32, h: u32) -> Option<String> {
    let newline = if text.contains("\r\n") { "\r\n" } else { "\n" };
    let mut lines: Vec<String> = text.split(newline).map(str::to_owned).collect();
    let mut changed = false;
    for line in &mut lines {
        let trimmed = line.trim_start();
        if trimmed.starts_with("gps_drawable_size") {
            let indent = &line[..line.len() - trimmed.len()];
            *line = format!("{indent}gps_drawable_size: ({w}, {h})");
            changed = true;
        }
    }
    changed.then(|| lines.join(newline))
}

fn insert_drawable_size(text: &str, w: u32, h: u32) -> Option<String> {
    if text.contains("gps_drawable_size") {
        return None;
    }
    let newline = if text.contains("\r\n") { "\r\n" } else { "\n" };
    let mut lines: Vec<String> = text.split(newline).map(str::to_owned).collect();
    let anchor = lines
        .iter()
        .position(|line| line.trim_start().starts_with("gps_path"))
        .or_else(|| lines.iter().position(|line| line.trim_start().starts_with("dashboard_path")))?;
    let trimmed = lines[anchor].trim_start();
    let indent = lines[anchor][..lines[anchor].len() - trimmed.len()].to_owned();
    lines.insert(anchor + 1, format!("{indent}gps_drawable_size: ({w}, {h})"));
    Some(lines.join(newline))
}

#[derive(Clone, Copy, Debug)]
struct ScreenGeometry {
    shown: ShownPart,
    width_cm: f64,
    height_cm: f64,
    page_height: u32,
}

fn measure_pmd_gps(pool: &AssetPool<'_>, pmd_path: &str) -> Option<ScreenGeometry> {
    let (pmd_bytes, owner_mod) = pool.read_bytes_with_owner(pmd_path, None)?;
    let pmd = Pmd::read(&pmd_bytes)?;
    let mut gps_mats = BTreeSet::new();
    for look in 0..pmd.looks().max(1) {
        for (idx, mat_path) in pmd.look_materials(look).iter().enumerate() {
            if gps_mats.contains(&idx) {
                continue;
            }
            let clean = mat_path.trim_start_matches('/');
            if pool.mat_uses_gps(clean, owner_mod) {
                gps_mats.insert(idx);
            }
        }
    }
    if gps_mats.is_empty() {
        return None;
    }

    let pmg_path = pmd_path.strip_suffix(".pmd").map(|stem| format!("{stem}.pmg"))?;
    let pmg_bytes = pool.read_bytes_with_owner(&pmg_path, owner_mod)?.0;
    let pmg = Pmg::read(&pmg_bytes)?;
    let count = pmg.piece_count()?;
    let mut best: Option<ScreenGeometry> = None;
    for i in 0..count {
        let Some(piece) = pmg.piece(i) else { continue };
        if !gps_mats.contains(&piece.material) {
            continue;
        }
        if let Some(geom) = measure_piece(&pmg_bytes, &piece)
            && best.is_none_or(|b| geom.width_cm * geom.height_cm > b.width_cm * b.height_cm)
        {
            best = Some(geom);
        }
    }
    best
}

fn measure_piece(pmg_bytes: &[u8], piece: &westplay_mapdata::pmg::Piece) -> Option<ScreenGeometry> {
    let uv_base = piece.coordinates?;
    if piece.vertices < 3 || piece.indices < 3 || piece.stride < 12 || piece.coordinate_stride < 8 {
        return None;
    }

    let read_f32 = |at: usize| -> Option<f32> {
        let bytes = pmg_bytes.get(at..at + 4)?;
        let val = f32::from_le_bytes([bytes[0], bytes[1], bytes[2], bytes[3]]);
        val.is_finite().then_some(val)
    };
    let read_pos = |v: usize| -> Option<[f64; 3]> {
        let at = piece.positions + v * piece.stride;
        Some([f64::from(read_f32(at)?), f64::from(read_f32(at + 4)?), f64::from(read_f32(at + 8)?)])
    };
    let read_uv = |v: usize| -> Option<[f64; 2]> {
        let at = uv_base + v * piece.coordinate_stride;
        Some([f64::from(read_f32(at)?), f64::from(read_f32(at + 4)?)])
    };

    let mut u_min = f64::INFINITY;
    let mut u_max = f64::NEG_INFINITY;
    let mut v_min = f64::INFINITY;
    let mut v_max = f64::NEG_INFINITY;
    let mut sum_du = 0.0;
    let mut sum_dv = 0.0;
    let mut sum_area = 0.0;

    for t in 0..(piece.indices / 3) {
        let idx_at = piece.index_at + t * 6;
        let idx_bytes = pmg_bytes.get(idx_at..idx_at + 6)?;
        let i0 = u16::from_le_bytes([idx_bytes[0], idx_bytes[1]]) as usize;
        let i1 = u16::from_le_bytes([idx_bytes[2], idx_bytes[3]]) as usize;
        let i2 = u16::from_le_bytes([idx_bytes[4], idx_bytes[5]]) as usize;
        if i0 >= piece.vertices || i1 >= piece.vertices || i2 >= piece.vertices {
            continue;
        }
        let (p0, p1, p2) = (read_pos(i0)?, read_pos(i1)?, read_pos(i2)?);
        let (uv0, uv1, uv2) = (read_uv(i0)?, read_uv(i1)?, read_uv(i2)?);
        for uv in [uv0, uv1, uv2] {
            u_min = u_min.min(uv[0]);
            u_max = u_max.max(uv[0]);
            v_min = v_min.min(uv[1]);
            v_max = v_max.max(uv[1]);
        }
        let du1 = uv1[0] - uv0[0];
        let dv1 = uv1[1] - uv0[1];
        let du2 = uv2[0] - uv0[0];
        let dv2 = uv2[1] - uv0[1];
        let det = du1 * dv2 - du2 * dv1;
        let area = det.abs();
        if area > 1e-8 {
            let dp1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
            let dp2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
            let dp_du = [0, 1, 2].map(|k| (dp1[k] * dv2 - dp2[k] * dv1) / det);
            let dp_dv = [0, 1, 2].map(|k| (dp2[k] * du1 - dp1[k] * du2) / det);
            let len_du = (dp_du[0] * dp_du[0] + dp_du[1] * dp_du[1] + dp_du[2] * dp_du[2]).sqrt();
            let len_dv = (dp_dv[0] * dp_dv[0] + dp_dv[1] * dp_dv[1] + dp_dv[2] * dp_dv[2]).sqrt();
            sum_du += len_du * area;
            sum_dv += len_dv * area;
            sum_area += area;
        }
    }

    if sum_area <= 0.0 || !u_min.is_finite() || !v_min.is_finite() {
        return None;
    }
    // Unwrap single-tile integer UV offsets (e.g. ZModeler/Blender placing UVs in [3.0, 4.0] on repeat textures).
    let (u_min, u_max) = unwrap_uv_range(u_min, u_max);
    let (v_min, v_max) = unwrap_uv_range(v_min, v_max);
    if u_max <= u_min || v_max <= v_min {
        return None;
    }

    let width_cm = (sum_du / sum_area) * (u_max - u_min) * 100.0;
    let height_cm = (sum_dv / sum_area) * (v_max - v_min) * 100.0;
    if !width_cm.is_finite()
        || !height_cm.is_finite()
        || width_cm < MIN_SCREEN_WIDTH_CM
        || height_cm < MIN_SCREEN_HEIGHT_CM
    {
        return None;
    }

    let aspect = width_cm / height_cm;
    let page_height = (f64::from(SCREEN_WIDTH) / aspect).round().clamp(360.0, 2400.0) as u32;
    let shown = ShownPart { left: u_min, right: u_max, top: 1.0 - v_max, bottom: 1.0 - v_min };
    Some(ScreenGeometry { shown, width_cm, height_cm, page_height })
}

fn unwrap_uv_range(mut min: f64, mut max: f64) -> (f64, f64) {
    if max - min <= 1.05 {
        let shift = ((min + max) * 0.5).floor();
        min -= shift;
        max -= shift;
    }
    (min.clamp(0.0, 1.0), max.clamp(0.0, 1.0))
}

fn fits_generic_strip(shown: ShownPart) -> bool {
    shown.left >= GENERIC_LEFT - GENERIC_MARGIN
        && shown.right <= GENERIC_RIGHT + GENERIC_MARGIN
        && shown.top >= GENERIC_TOP - GENERIC_MARGIN
        && shown.bottom <= GENERIC_BOTTOM + GENERIC_MARGIN
}

fn generic_glass_from_shown(shown: ShownPart, width_cm: f64, height_cm: f64) -> Option<Glass> {
    let gw = GENERIC_RIGHT - GENERIC_LEFT;
    let gh = GENERIC_BOTTOM - GENERIC_TOP;
    let left = ((shown.left - GENERIC_LEFT) / gw).clamp(0.0, 1.0);
    let right = ((shown.right - GENERIC_LEFT) / gw).clamp(0.0, 1.0);
    let top = ((shown.top - GENERIC_TOP) / gh).clamp(0.0, 1.0);
    let bottom = ((shown.bottom - GENERIC_TOP) / gh).clamp(0.0, 1.0);
    (right > left && bottom > top).then_some(Glass { left, right, top, bottom, width_cm, height_cm })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_size_pair_and_rewrites_drawable_size() {
        assert_eq!(parse_size_pair("gps_drawable_size: (512, 256)"), Some((512, 256)));
        let text = "\tgps_path: \"/ui/dashboard/test_gps.sii\"\n\tgps_drawable_size: (512, 256)\n";
        let upgraded = rewrite_drawable_size(text, 1024, 512).unwrap();
        assert!(upgraded.contains("\tgps_drawable_size: (1024, 512)"));
        let without = "\tdashboard_path: \"/ui/dashboard/test.sii\"\n\tgps_path:\"/ui/gps.sii\"\n";
        let inserted = insert_drawable_size(without, 1024, 1024).unwrap();
        assert!(inserted.contains("\tgps_path:\"/ui/gps.sii\"\n\tgps_drawable_size: (1024, 1024)\n"));
    }

    #[test]
    fn unwraps_integer_tiled_uv_ranges() {
        // Volvo FM4's ZModeler UVs shifted by +3 tiles.
        let (u0, u1) = unwrap_uv_range(3.0055, 3.9880);
        assert!((u0 - 0.0055).abs() < 1e-6 && (u1 - 0.9880).abs() < 1e-6);
        let (v0, v1) = unwrap_uv_range(3.2719, 3.8110);
        assert!((v0 - 0.2719).abs() < 1e-6 && (v1 - 0.8110).abs() < 1e-6);
        // Negative UV tile.
        let (n0, n1) = unwrap_uv_range(-0.995, -0.005);
        assert!((n0 - 0.005).abs() < 1e-6 && (n1 - 0.995).abs() < 1e-6);
        // Slightly overhanging standard [0, 1] tile stays unshifted.
        let (s0, s1) = unwrap_uv_range(-0.002, 0.998);
        assert_eq!((s0, s1), (0.0, 0.998));
    }

    #[test]
    fn discovers_new_vehicle_with_dedicated_gps_script_from_folder() {
        let root = std::env::temp_dir().join(format!("westplay-discover-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&root);
        let int_dir = root.join("def/vehicle/truck/custom.mod/interior");
        std::fs::create_dir_all(&int_dir).unwrap();
        std::fs::write(
            int_dir.join("standard.sii"),
            "SiiNunit\n{\naccessory_interior_data : std.custom.mod.interior\n{\n\t@include \"computers.sui\"\n}\n}\n",
        )
        .unwrap();
        std::fs::write(
            int_dir.join("computers.sui"),
            "\tgps_path: \"/ui/dashboard/custom_mod_gps.sii\"\n\tgps_drawable_size: (512, 256)\n",
        )
        .unwrap();
        let ui_dir = root.join("ui/dashboard");
        std::fs::create_dir_all(&ui_dir).unwrap();
        std::fs::write(
            ui_dir.join("custom_mod_gps.sii"),
            "SiiNunit\n{\nui::window : _nameless.w {\n my_children: 1\n my_children[0]: _nameless.g\n coords_l: 0\n coords_r: 1280\n coords_t: 720\n coords_b: 0\n my_parent: null\n}\n\nui::group : _nameless.g {\n my_children: 0\n coords_l: 0\n coords_r: 1280\n coords_t: 720\n coords_b: 0\n id: 100\n my_parent: _nameless.w\n}\n}\n",
        )
        .unwrap();

        let files = GameFiles::new(vec![Mount::Folder(root.clone())]);
        let found = scan(Kind::Ets2, &files, &[]);
        let _ = std::fs::remove_dir_all(&root);

        assert_eq!(found.screens.len(), 1);
        assert_eq!(found.screens[0].id, "auto:custom.mod");
        assert_eq!(found.screens[0].script, "ui/dashboard/custom_mod_gps.sii");
        assert_eq!(found.size_upgrades.len(), 1);
        assert_eq!(found.size_upgrades[0].path, "def/vehicle/truck/custom.mod/interior/computers.sui");
        assert_eq!(found.auto_layouts.screens.len(), 1);
    }

    #[test]
    fn routes_full_canvas_uv_to_generic_full_and_strip_uv_to_generic() {
        let fm4_shown = ShownPart { left: 0.0055, right: 0.9880, top: 0.1890, bottom: 0.7281 };
        assert!(fits_generic_strip(fm4_shown));
        let fm5_shown = ShownPart { left: 0.0057, right: 0.9930, top: 0.0042, bottom: 0.9940 };
        assert!(!fits_generic_strip(fm5_shown));
    }

    #[test]
    fn resolves_dedicated_script_across_split_mod_folders() {
        let root = std::env::temp_dir().join(format!("westplay-split-mod-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&root);
        let game_dir = root.join("game");
        let def_mod = root.join("def_mod");
        let asset_mod = root.join("asset_mod");
        std::fs::create_dir_all(&game_dir).unwrap();
        let int_dir = def_mod.join("def/vehicle/truck/split.truck/interior");
        std::fs::create_dir_all(&int_dir).unwrap();
        std::fs::write(
            int_dir.join("day.sii"),
            "SiiNunit\n{\naccessory_interior_data : day.split.truck.interior\n{\n\tgps_path:\"/ui/dashboard/split_gps.sii\"\n}\n}\n",
        )
        .unwrap();
        let ui_dir = asset_mod.join("ui/dashboard");
        std::fs::create_dir_all(&ui_dir).unwrap();
        std::fs::write(
            ui_dir.join("split_gps.sii"),
            "SiiNunit\n{\nui::window : _nameless.w {\n my_children: 1\n my_children[0]: _nameless.g\n coords_l: 0\n coords_r: 1024\n coords_t: 512\n coords_b: 0\n my_parent: null\n}\n\nui::group : _nameless.g {\n my_children: 0\n coords_l: 0\n coords_r: 1024\n coords_t: 512\n coords_b: 0\n id: 100\n my_parent: _nameless.w\n}\n}\n",
        )
        .unwrap();

        let game = GameFiles::new(vec![Mount::Folder(game_dir)]);
        let found = scan(Kind::Ets2, &game, &[def_mod, asset_mod]);
        let _ = std::fs::remove_dir_all(&root);

        assert_eq!(found.screens.len(), 1);
        assert_eq!(found.screens[0].id, "auto:split.truck");
        assert_eq!(found.screens[0].script, "ui/dashboard/split_gps.sii");
        assert_eq!(found.size_upgrades.len(), 1);
        assert!(String::from_utf8_lossy(&found.size_upgrades[0].contents).contains("gps_drawable_size: (1024, 1024)"));
    }
}
