// Copyright (C) 2026 MarkPlay
// SPDX-License-Identifier: GPL-3.0-or-later

//! Companion management for custom speed-alert voice packs (`Documents\WestPlay\voices\`).
//!
//! Lists the 8 standard voice/chime slots and which custom audio file is active for each, opens the folder in
//! Windows Explorer, imports a chosen `.mp3`/`.wav`/`.ogg` into a slot (automatically renamed), and removes a
//! slot's custom file back to the built-in voice/chime.

use std::path::{Path, PathBuf};

use serde::Serialize;
use tauri::{AppHandle, Manager, WebviewWindow};
use westplay_setup::pick;

const AUDIO_EXTENSIONS: [&str; 3] = ["mp3", "wav", "ogg"];
const MAX_VOICE_BYTES: u64 = 15 * 1024 * 1024;

/// Standard voice & chime slot keys, in display order.
pub const VOICE_SLOTS: [&str; 8] = ["camera", "weigh", "toll", "border", "overspeed", "approach", "beep", "clear"];

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VoiceSlotInfo {
    pub key: String,
    pub file: Option<String>,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct VoicesInfo {
    pub folder: String,
    pub slots: Vec<VoiceSlotInfo>,
}

fn resolve_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let data_dir = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    Ok(westplay_host::ensure_voices_dir(&data_dir))
}

fn find_slot_file(dir: &Path, slot: &str) -> Option<String> {
    for ext in AUDIO_EXTENSIONS {
        let name = format!("{slot}.{ext}");
        if dir.join(&name).is_file() {
            return Some(name);
        }
    }
    None
}

fn valid_slot(slot: &str) -> bool {
    VOICE_SLOTS.contains(&slot)
}

fn inspect(dir: &Path) -> VoicesInfo {
    let slots = VOICE_SLOTS
        .iter()
        .map(|&key| VoiceSlotInfo { key: key.to_owned(), file: find_slot_file(dir, key) })
        .collect();
    VoicesInfo { folder: dir.display().to_string(), slots }
}

/// Ensures the voice pack folder exists and lists each slot's current custom file (if any).
#[tauri::command]
pub async fn voices_info(app: AppHandle) -> Result<VoicesInfo, String> {
    let dir = resolve_dir(&app)?;
    tauri::async_runtime::spawn_blocking(move || inspect(&dir)).await.map_err(|e| e.to_string())
}

/// Opens the custom voice pack folder (`Documents\WestPlay\voices\`) in Windows Explorer.
#[tauri::command]
pub fn open_voices_folder(app: AppHandle) -> Result<(), String> {
    let dir = resolve_dir(&app)?;
    std::process::Command::new("explorer.exe")
        .arg(&dir)
        .spawn()
        .map(|_| ())
        .map_err(|e| format!("Couldn't open folder: {e}"))
}

/// Prompts the user to pick an audio file (`.mp3`/`.wav`/`.ogg`) and installs it into `slot`.
/// Returns `Ok(None)` if the picker was cancelled, or `Ok(Some(VoicesInfo))` with the updated listing.
#[tauri::command]
pub async fn import_voice_file(
    window: WebviewWindow,
    app: AppHandle,
    slot: String,
    title: String,
    kinds: String,
) -> Result<Option<VoicesInfo>, String> {
    if !valid_slot(&slot) {
        return Err(format!("Unknown voice slot: {slot}"));
    }
    let dir = resolve_dir(&app)?;
    let owner = window.hwnd().map(|hwnd| hwnd.0 as isize).unwrap_or(0);
    tauri::async_runtime::spawn_blocking(move || {
        let Some(source) = pick::files(owner, &title, &kinds, &AUDIO_EXTENSIONS, false).pop() else {
            return Ok(None);
        };
        let ext = source
            .extension()
            .and_then(|s| s.to_str())
            .map(str::to_ascii_lowercase)
            .filter(|e| AUDIO_EXTENSIONS.contains(&e.as_str()))
            .ok_or_else(|| "Unsupported audio format (use .mp3, .wav, or .ogg)".to_owned())?;
        let meta = std::fs::metadata(&source).map_err(|e| e.to_string())?;
        if meta.len() == 0 || meta.len() > MAX_VOICE_BYTES {
            return Err("Audio file must be smaller than 15 MB".to_owned());
        }
        // Clear any existing custom file for this slot with another extension so the newly imported file wins.
        for old_ext in AUDIO_EXTENSIONS {
            let old = dir.join(format!("{slot}.{old_ext}"));
            if old != source && old.is_file() {
                let _ = std::fs::remove_file(&old);
            }
        }
        let target = dir.join(format!("{slot}.{ext}"));
        if source != target {
            std::fs::copy(&source, &target).map_err(|e| format!("Couldn't copy audio file: {e}"))?;
        }
        Ok(Some(inspect(&dir)))
    })
    .await
    .map_err(|e| e.to_string())?
}

/// Removes any custom audio file for `slot` so it falls back to the built-in voice/chime.
#[tauri::command]
pub async fn remove_voice_file(app: AppHandle, slot: String) -> Result<VoicesInfo, String> {
    if !valid_slot(&slot) {
        return Err(format!("Unknown voice slot: {slot}"));
    }
    let dir = resolve_dir(&app)?;
    tauri::async_runtime::spawn_blocking(move || {
        for ext in AUDIO_EXTENSIONS {
            let file = dir.join(format!("{slot}.{ext}"));
            if file.is_file() {
                let _ = std::fs::remove_file(&file);
            }
        }
        inspect(&dir)
    })
    .await
    .map_err(|e| e.to_string())
}
