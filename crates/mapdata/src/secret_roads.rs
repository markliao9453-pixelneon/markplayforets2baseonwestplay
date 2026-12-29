// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

//! Secret roads (`flags.secret`) extracted from the game's map sectors for vanilla-like exploration:
//! hidden until approached, revealed as dashed lines when the truck nears an entrance, and turned into
//! explored styling once driven (or already present in the save game's `discovered_items`).
//!
//! Exported separately as `secret_roads.json` beside the map tiles so normal road tiles and surface
//! layers stay completely untouched and undiscovered secret roads never spoil the map.

use std::collections::{HashMap, HashSet};

use crate::geometry::{self, Point, PrefabPlacement};
use crate::sector::ItemData;
use crate::world::{Definitions, Map, Prefabs, RoadClass};

/// One secret road or secret prefab item on the map.
#[derive(Clone, Debug, PartialEq)]
pub struct SecretRoadSegment {
    /// Item UID formatted as lowercase hex, matching `game.sii`'s `economy.discovered_items[]`.
    pub uid: String,
    /// Connected secret-road network group id.
    pub group: u32,
    /// Approximate road width in metres.
    pub width: f32,
    /// Polylines in world `[x, z]` metres.
    pub lines: Vec<Vec<[f32; 2]>>,
}

/// A point where a secret road network connects to a normal road (or its open endpoint).
#[derive(Clone, Debug, PartialEq)]
pub struct SecretRoadEntrance {
    /// Connected secret-road network group id this entrance belongs to.
    pub group: u32,
    /// World `[x, z]` metres.
    pub at: [f32; 2],
}

/// All secret road segments and entrances exported into `secret_roads.json`.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct SecretRoads {
    pub segments: Vec<SecretRoadSegment>,
    pub entrances: Vec<SecretRoadEntrance>,
}

impl SecretRoads {
    /// Serializes secret roads into the JSON object written to `secret_roads.json`.
    pub fn to_json(&self) -> serde_json::Value {
        let segments: Vec<serde_json::Value> = self
            .segments
            .iter()
            .map(|seg| {
                serde_json::json!({
                    "uid": seg.uid,
                    "group": seg.group,
                    "width": seg.width,
                    "lines": seg.lines,
                })
            })
            .collect();
        let entrances: Vec<serde_json::Value> = self
            .entrances
            .iter()
            .map(|e| serde_json::json!({ "group": e.group, "at": e.at }))
            .collect();
        serde_json::json!({ "segments": segments, "entrances": entrances })
    }
}

fn round1(v: f32) -> f32 {
    (v * 10.0).round() / 10.0
}

fn round_point(p: Point) -> [f32; 2] {
    [round1(p[0]), round1(p[1])]
}

struct RawSecret {
    uid: u64,
    width: f32,
    lines: Vec<Vec<[f32; 2]>>,
    nodes: Vec<u64>,
}

/// Extracts all secret roads and secret prefabs (`flags.secret && !flags.hidden`) from `map`,
/// groups connected secret items, and computes entrance points where they meet normal roads.
pub fn extract(map: &Map, definitions: &Definitions, prefabs: &mut Prefabs) -> SecretRoads {
    let mut normal_nodes: HashSet<u64> = HashSet::new();
    for item in &map.items {
        match &item.data {
            ItemData::Road { flags, start_node, end_node, .. } if !flags.hidden && !flags.secret => {
                normal_nodes.insert(*start_node);
                normal_nodes.insert(*end_node);
            }
            ItemData::Prefab { flags, nodes, .. } if !flags.hidden && !flags.secret => {
                normal_nodes.extend(nodes.iter().copied());
            }
            _ => {}
        }
    }

    let mut raw: Vec<RawSecret> = Vec::new();
    for item in &map.items {
        match &item.data {
            ItemData::Road { flags, look, start_node, end_node, .. } if flags.secret && !flags.hidden => {
                let look_def = definitions.road_looks.get(look);
                if look_def.is_some_and(|l| l.class == RoadClass::Rail) {
                    continue;
                }
                let (Some(start), Some(end)) = (map.nodes.get(start_node), map.nodes.get(end_node)) else {
                    continue;
                };
                let line: Vec<[f32; 2]> = geometry::road_curve(start, end).into_iter().map(round_point).collect();
                if line.len() < 2 {
                    continue;
                }
                let width = round1(look_def.map_or(6.0, |l| l.width().clamp(3.0, 20.0)));
                raw.push(RawSecret {
                    uid: item.uid,
                    width,
                    lines: vec![line],
                    nodes: vec![*start_node, *end_node],
                });
            }
            ItemData::Prefab { flags, model, nodes, origin, .. } if flags.secret && !flags.hidden => {
                let mut lines: Vec<Vec<[f32; 2]>> = Vec::new();
                if let Some(prefab) = prefabs.get(*model)
                    && let Some(own) = prefab.nodes.get(*origin as usize)
                    && let Some(start) = nodes.first().and_then(|uid| map.nodes.get(uid))
                {
                    let placement = PrefabPlacement::new(own, start);
                    for curve in &prefab.curves {
                        if !curve.length.is_finite() || curve.length <= 0.1 {
                            continue;
                        }
                        let segs = ((curve.length / 8.0).ceil() as usize).clamp(1, 32);
                        let pts: Vec<[f32; 2]> = (0..=segs)
                            .map(|i| {
                                let s = i as f32 / segs as f32;
                                let local = geometry::hermite(
                                    curve.start,
                                    curve.start_direction,
                                    curve.end,
                                    curve.end_direction,
                                    curve.length,
                                    s,
                                );
                                round_point(placement.place(local))
                            })
                            .collect();
                        if pts.len() >= 2 {
                            lines.push(pts);
                        }
                    }
                }
                if lines.is_empty() {
                    let pts: Vec<[f32; 2]> = nodes
                        .iter()
                        .filter_map(|uid| map.nodes.get(uid))
                        .map(|n| round_point(geometry::node_point(n)))
                        .collect();
                    if pts.len() >= 2 {
                        lines.push(pts);
                    }
                }
                if lines.is_empty() {
                    continue;
                }
                raw.push(RawSecret {
                    uid: item.uid,
                    width: 6.0,
                    lines,
                    nodes: nodes.clone(),
                });
            }
            _ => {}
        }
    }

    if raw.is_empty() {
        return SecretRoads::default();
    }

    // Union-Find over shared map nodes to group connected secret segments into networks.
    let mut parent: Vec<usize> = (0..raw.len()).collect();
    let find = |parent: &mut Vec<usize>, mut x: usize| -> usize {
        while parent[x] != x {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        x
    };
    let mut node_owner: HashMap<u64, usize> = HashMap::new();
    for (idx, item) in raw.iter().enumerate() {
        for &node_uid in &item.nodes {
            if let Some(&other) = node_owner.get(&node_uid) {
                let ra = find(&mut parent, idx);
                let rb = find(&mut parent, other);
                if ra != rb {
                    parent[rb] = ra;
                }
            } else {
                node_owner.insert(node_uid, idx);
            }
        }
    }

    let mut root_to_group: HashMap<usize, u32> = HashMap::new();
    let mut group_nodes: HashMap<u32, HashMap<u64, usize>> = HashMap::new();
    let mut segments: Vec<SecretRoadSegment> = Vec::with_capacity(raw.len());
    for (idx, item) in raw.into_iter().enumerate() {
        let root = find(&mut parent, idx);
        let next_id = root_to_group.len() as u32;
        let group = *root_to_group.entry(root).or_insert(next_id);
        let counts = group_nodes.entry(group).or_default();
        for n in &item.nodes {
            *counts.entry(*n).or_insert(0) += 1;
        }
        segments.push(SecretRoadSegment {
            uid: format!("{:x}", item.uid),
            group,
            width: item.width,
            lines: item.lines,
        });
    }

    let mut entrances: Vec<SecretRoadEntrance> = Vec::new();
    let mut group_has_entrance: HashSet<u32> = HashSet::new();
    let push_entrance = |entrances: &mut Vec<SecretRoadEntrance>,
                         group_has_entrance: &mut HashSet<u32>,
                         group: u32,
                         at: [f32; 2]| {
        let dup = entrances
            .iter()
            .any(|e| e.group == group && (e.at[0] - at[0]).hypot(e.at[1] - at[1]) < 2.0);
        if !dup {
            entrances.push(SecretRoadEntrance { group, at });
            group_has_entrance.insert(group);
        }
    };

    for (&group, nodes) in &group_nodes {
        for &node_uid in nodes.keys() {
            if normal_nodes.contains(&node_uid)
                && let Some(node) = map.nodes.get(&node_uid)
            {
                push_entrance(&mut entrances, &mut group_has_entrance, group, round_point(geometry::node_point(node)));
            }
        }
    }

    // Fallback: if a secret network has no shared node with a normal road (e.g. a mod dirt track),
    // expose its degree-1 endpoints so approaching either end still triggers discovery.
    for (&group, nodes) in &group_nodes {
        if group_has_entrance.contains(&group) {
            continue;
        }
        for (&node_uid, &count) in nodes {
            if count == 1
                && let Some(node) = map.nodes.get(&node_uid)
            {
                push_entrance(&mut entrances, &mut group_has_entrance, group, round_point(geometry::node_point(node)));
            }
        }
        if !group_has_entrance.contains(&group)
            && let Some(first_pt) = segments
                .iter()
                .find(|s| s.group == group)
                .and_then(|s| s.lines.first())
                .and_then(|l| l.first())
                .copied()
        {
            push_entrance(&mut entrances, &mut group_has_entrance, group, first_pt);
        }
    }

    entrances.sort_by(|a, b| {
        a.group
            .cmp(&b.group)
            .then_with(|| a.at[0].total_cmp(&b.at[0]))
            .then_with(|| a.at[1].total_cmp(&b.at[1]))
    });

    SecretRoads { segments, entrances }
}

/// Reads the set of secret item UIDs (`u64`) from an exported `secret_roads.json` file.
pub fn read_uids(path: &std::path::Path) -> HashSet<u64> {
    let Ok(bytes) = std::fs::read(path) else {
        return HashSet::new();
    };
    let Ok(data) = serde_json::from_slice::<serde_json::Value>(&bytes) else {
        return HashSet::new();
    };
    let Some(segments) = data.get("segments").and_then(|v| v.as_array()) else {
        return HashSet::new();
    };
    segments
        .iter()
        .filter_map(|seg| seg.get("uid").and_then(|u| u.as_str()))
        .filter_map(|hex| u64::from_str_radix(hex, 16).ok())
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::files::GameFiles;
    use crate::sector::{Item, MapFlags, Node, Relief};
    use crate::world::RoadLook;

    fn make_node(uid: u64, x: f32, z: f32) -> Node {
        Node {
            uid,
            position: [x, 0.0, z],
            rotation: [1.0, 0.0, 0.0, 0.0],
            backward_item: 0,
            forward_item: 0,
            flags: 0,
        }
    }

    fn make_road(uid: u64, look: u64, start: u64, end: u64, secret: bool, hidden: bool) -> Item {
        Item {
            uid,
            item_type: crate::sector::item_type::ROAD,
            bounds: [0.0; 4],
            data: ItemData::Road {
                flags: MapFlags { hidden, secret, dlc_guard: 0 },
                look,
                start_node: start,
                end_node: end,
                relief: [Relief::default(), Relief::default()],
                railings: [0; 6],
                sides: [0; 8],
                looks: [0; 3],
                length: 100.0,
                city_sidewalks: None,
            },
        }
    }

    #[test]
    fn extracts_secret_roads_groups_connected_segments_and_finds_entrances() {
        let mut definitions = Definitions::default();
        definitions.road_looks.insert(
            1,
            RoadLook {
                class: RoadClass::Minor,
                lanes: 2,
                lanes_left: 1,
                lanes_right: 1,
                offset: 0.0,
                invisible: false,
                no_vehicles: false,
                no_trucks: false,
            },
        );
        let mut nodes = HashMap::new();
        nodes.insert(10, make_node(10, 0.0, 0.0));
        nodes.insert(11, make_node(11, 100.0, 0.0));
        nodes.insert(12, make_node(12, 200.0, 0.0));
        nodes.insert(13, make_node(13, 300.0, 0.0));
        nodes.insert(20, make_node(20, 500.0, 500.0));
        nodes.insert(21, make_node(21, 600.0, 500.0));

        let map = Map {
            items: vec![
                // Normal road 10 -> 11
                make_road(0x100, 1, 10, 11, false, false),
                // Secret chain connected at node 11: 11 -> 12 -> 13
                make_road(0xabc1, 1, 11, 12, true, false),
                make_road(0xabc2, 1, 12, 13, true, false),
                // Hidden secret road should be skipped
                make_road(0xdead, 1, 13, 20, true, true),
                // Disconnected secret road 20 -> 21 (fallback endpoints as entrances)
                make_road(0xdef1, 1, 20, 21, true, false),
            ],
            nodes,
            road_terrain: HashMap::new(),
            prefab_data: HashMap::new(),
            models: Vec::new(),
            walls: Vec::new(),
        };
        let files = GameFiles::new(Vec::new());
        let mut prefabs = Prefabs::new(&files, &definitions);
        let extracted = extract(&map, &definitions, &mut prefabs);

        assert_eq!(extracted.segments.len(), 3);
        let seg1 = extracted.segments.iter().find(|s| s.uid == "abc1").unwrap();
        let seg2 = extracted.segments.iter().find(|s| s.uid == "abc2").unwrap();
        let seg3 = extracted.segments.iter().find(|s| s.uid == "def1").unwrap();
        assert_eq!(seg1.group, seg2.group, "connected secret segments share one group");
        assert_ne!(seg1.group, seg3.group, "disconnected secret road has its own group");
        assert_eq!(seg1.width, 8.0);
        // Entrance for group of seg1/seg2 is node 11 at [100, 0].
        let g1_entrances: Vec<[f32; 2]> =
            extracted.entrances.iter().filter(|e| e.group == seg1.group).map(|e| e.at).collect();
        assert_eq!(g1_entrances, vec![[100.0, 0.0]]);
        // Fallback entrances for disconnected group are its two endpoints.
        let g2_entrances: Vec<[f32; 2]> =
            extracted.entrances.iter().filter(|e| e.group == seg3.group).map(|e| e.at).collect();
        assert_eq!(g2_entrances, vec![[500.0, 500.0], [600.0, 500.0]]);
    }
}
