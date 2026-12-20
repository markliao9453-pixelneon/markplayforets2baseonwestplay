//! Auto-discovery of new game, DLC, and mod vehicles (`def/vehicle/{truck,bus,car}/*`): reads their
//! `interior/*.sii` / `computers*.sui` (`gps_path`, `gps_drawable_size`) and measures `gps.tobj` screen
//! geometry (UV crop and physical aspect ratio) from their `.pmd` / `.pmg` interior models.

use std::collections::BTreeSet;
use std::path::PathBuf;

use westplay_mapdata::archive::Archive;
use westplay_mapdata::files::{GameFiles, Mount};
use westplay_mapdata::pmd::Pmd;
use westplay_mapdata::pmg::Pmg;
use westplay_shared::{AutoLayouts, AutoScreen, Glass, SCREEN_HEIGHT, SCREEN_WIDTH, screen_layouts};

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

/// A newly discovered `gps_drawable_size` upgrade for a low-resolution (`<= 512` wide) screen definition.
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

/// Scans `game` and installed `mods` for vehicles not in the static [`trucks::trucks`] list, extracting
/// dedicated `gps_path` scripts, `generic` (`ui/gps.sii`) glass crops, low-res `gps_drawable_size` upgrades,
/// and all `def/vehicle/car/*` IDs.
pub fn scan(kind: Kind, game: &GameFiles, mods: &[PathBuf]) -> Discovery {
    let known_ids = static_vehicle_ids(kind);
    let known_scripts = static_gps_scripts();
    let mut discovery = Discovery::default();
    let mut seen_scripts: BTreeSet<String> = BTreeSet::new();
    let mut seen_generic: BTreeSet<String> = BTreeSet::new();
    let mut seen_cars: BTreeSet<String> = BTreeSet::new();
    let mut seen_vehicles: BTreeSet<String> = BTreeSet::new();
    let mut seen_upgrades: BTreeSet<String> = BTreeSet::new();

    // Scan game files first, then each readable mod archive/folder.
    scan_source(
        game,
        game,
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
    for mod_path in mods {
        let mount = if mod_path.is_dir() {
            Mount::Folder(mod_path.clone())
        } else {
            let Ok(archive) = Archive::open(mod_path) else { continue };
            Mount::Archive(archive)
        };
        let mod_files = GameFiles::new(vec![mount]);
        scan_source(
            &mod_files,
            game,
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
    trucks::trucks(kind)
        .iter()
        .filter_map(|t| match t.source {
            Source::Game(id) | Source::Bus(id) | Source::Car(id) => Some(id),
            Source::Mod(_) | Source::Any => None,
        })
        .collect()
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
    source: &GameFiles,
    game: &GameFiles,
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
        let Ok(ids) = source.dirs(&base_dir) else { continue };
        for id in ids {
            if is_car && seen_cars.insert(id.clone()) {
                discovery.auto_layouts.cars.push(id.clone());
            }
            if known_ids.contains(id.as_str()) {
                continue;
            }
            let interior_dir = format!("{base_dir}/{id}/interior");
            let info = inspect_interior(source, game, &interior_dir);
            let mut has_gps = false;

            if let Some(gps_path) = info.gps_path.as_deref() {
                if gps_path == "ui/gps.sii" {
                    if let Some(geom) = info.geometry
                        && !seen_generic.contains(&id)
                        && let Some(glass) = generic_glass_from_shown(geom.shown, geom.width_cm, geom.height_cm)
                    {
                        seen_generic.insert(id.clone());
                        discovery.auto_layouts.generic_glasses.push((id.clone(), glass));
                        has_gps = true;
                    }
                } else if !known_scripts.contains(gps_path)
                    && !seen_scripts.contains(gps_path)
                    && let Some(script_text) = read_text(source, game, gps_path)
                    && script_text.contains("group[]: 100")
                {
                    let (shown, page_height) = match info.geometry {
                        Some(geom) => (Some(geom.shown), geom.page_height),
                        None => (None, SCREEN_HEIGHT),
                    };
                    seen_scripts.insert(gps_path.to_owned());
                    discovery.screens.push(DiscoveredScreen {
                        id: format!("auto:{id}"),
                        vehicle_id: id.clone(),
                        script: gps_path.to_owned(),
                        script_text,
                        shown,
                        page_height,
                        is_bus,
                    });
                    has_gps = true;
                }
            }

            if has_gps {
                for (file_path, upgraded) in info.size_upgrades {
                    if seen_upgrades.insert(file_path.clone()) {
                        discovery.size_upgrades.push(SizeUpgrade { path: file_path, contents: upgraded });
                    }
                }
            }

            if seen_vehicles.insert(format!("{kind_dir}:{id}")) {
                discovery.vehicles.push(DiscoveredVehicle {
                    id,
                    kind: kind_dir,
                    from_mod,
                    has_gps_screen: has_gps,
                });
            }
        }
    }
}

struct InteriorInfo {
    gps_path: Option<String>,
    geometry: Option<ScreenGeometry>,
    size_upgrades: Vec<(String, Vec<u8>)>,
}

fn inspect_interior(source: &GameFiles, game: &GameFiles, interior_dir: &str) -> InteriorInfo {
    let mut info = InteriorInfo { gps_path: None, geometry: None, size_upgrades: Vec::new() };
    let Ok(entries) = source.list(interior_dir) else { return info };
    let mut visited = BTreeSet::new();
    let mut models = BTreeSet::new();

    for name in entries.iter().filter(|n| n.ends_with(".sii")) {
        let path = format!("{interior_dir}/{name}");
        collect_sii_fields(source, game, interior_dir, &path, &mut visited, &mut info, &mut models);
    }

    for pmd_path in models {
        if let Some(geom) = measure_pmd_gps(source, game, &pmd_path) {
            info.geometry = Some(geom);
            break;
        }
    }
    info
}

fn collect_sii_fields(
    source: &GameFiles,
    game: &GameFiles,
    interior_dir: &str,
    path: &str,
    visited: &mut BTreeSet<String>,
    info: &mut InteriorInfo,
    models: &mut BTreeSet<String>,
) {
    if !visited.insert(path.to_owned()) {
        return;
    }
    let Some(text) = read_text(source, game, path) else { return };
    let mut includes = Vec::new();
    let mut upgrade_size: Option<(u32, u32)> = None;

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
            && info.gps_path.is_none()
            && let Some(val) = quoted(trimmed)
        {
            info.gps_path = Some(val.trim_start_matches('/').to_owned());
        } else if trimmed.starts_with("model:")
            && let Some(val) = quoted(trimmed)
        {
            let clean = val.trim_start_matches('/');
            if clean.ends_with(".pmd") {
                models.insert(clean.to_owned());
            }
        } else if trimmed.starts_with("gps_drawable_size")
            && let Some((w, h)) = parse_size_pair(trimmed)
            && w > 0
            && w <= 512
            && h > 0
        {
            upgrade_size = Some(if w == h { (1024, 1024) } else { (1024, 512) });
        }
    }

    if let Some((nw, nh)) = upgrade_size
        && let Some(upgraded) = rewrite_drawable_size(&text, nw, nh)
    {
        info.size_upgrades.push((path.to_owned(), upgraded.into_bytes()));
    }

    for inc_path in includes {
        collect_sii_fields(source, game, interior_dir, &inc_path, visited, info, models);
    }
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

fn read_text(source: &GameFiles, game: &GameFiles, path: &str) -> Option<String> {
    read_bytes(source, game, path).and_then(|b| String::from_utf8(b).ok())
}

fn read_bytes(source: &GameFiles, game: &GameFiles, path: &str) -> Option<Vec<u8>> {
    source
        .read(path)
        .ok()
        .flatten()
        .or_else(|| game.read(path).ok().flatten())
}

#[derive(Clone, Copy, Debug)]
struct ScreenGeometry {
    shown: ShownPart,
    width_cm: f64,
    height_cm: f64,
    page_height: u32,
}

fn measure_pmd_gps(source: &GameFiles, game: &GameFiles, pmd_path: &str) -> Option<ScreenGeometry> {
    let pmd_bytes = read_bytes(source, game, pmd_path)?;
    let pmg_path = pmd_path.strip_suffix(".pmd").map(|stem| format!("{stem}.pmg"))?;
    let pmg_bytes = read_bytes(source, game, &pmg_path)?;

    let pmd = Pmd::read(&pmd_bytes)?;
    let materials = pmd.materials(None);
    let mut gps_mats = BTreeSet::new();
    for (idx, mat_path) in materials.iter().enumerate() {
        let clean = mat_path.trim_start_matches('/');
        if let Some(mat_text) = read_text(source, game, clean)
            && mat_text.to_ascii_lowercase().contains("gps.tobj")
        {
            gps_mats.insert(idx);
        }
    }
    if gps_mats.is_empty() {
        return None;
    }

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
    let u_min = u_min.clamp(0.0, 1.0);
    let u_max = u_max.clamp(0.0, 1.0);
    let v_min = v_min.clamp(0.0, 1.0);
    let v_max = v_max.clamp(0.0, 1.0);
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
            "SiiNunit\n{\nui::window : _nameless\n{\n\tgroup[]: 100\n}\n}\n",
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
}
