//! WestPlay's game plugin (`westplay.dll`), in the game's `bin/win_x64/plugins` folder, where the game loads
//! SDK plugins from (and TruckersMP's client too).
//!
//! Installing writes the new plugin beside the one there, then moves it over it, so the game never finds
//! half a file. WestPlay's probe (`westplay-probe.exe`, `westplay_shared::probe`) goes with it, beside it: the
//! plugin runs it to find the DirectX functions it hooks outside the game. Two things can stand in the way, and each is told apart: the game running (it holds the
//! plugin it loaded: close it first), and a folder that needs administrator rights (Steam installed under
//! Program Files). For the latter WestPlay starts itself again with them, for that one copy only
//! ([`install_as_administrator`]): Windows asks the player once, and nothing else runs with those rights.

use std::io;
use std::path::{Path, PathBuf};

use windows::Win32::Foundation::{CloseHandle, ERROR_CANCELLED, WAIT_OBJECT_0};
use windows::Win32::System::Threading::{GetExitCodeProcess, INFINITE, WaitForSingleObject};
use windows::Win32::UI::Shell::{SEE_MASK_NOCLOSEPROCESS, SHELLEXECUTEINFOW, ShellExecuteExW};
use windows::Win32::UI::WindowsAndMessaging::SW_HIDE;
use windows::core::{HSTRING, PCWSTR, w};

use crate::game::Game;

/// The plugin's file, in the game's plugins folder.
pub const FILE_NAME: &str = "westplay.dll";
/// The argument WestPlay is started with, as administrator, to copy the plugin and nothing else.
const COPY_ARGUMENT: &str = "--westplay-install-plugin";
/// The same, to remove it and nothing else (uninstalling).
const REMOVE_ARGUMENT: &str = "--westplay-remove-plugin";

/// Windows' errors for a file another program holds open (the game, AMD Radeon Software, or an overlay).
const ERROR_SHARING_VIOLATION: i32 = 32;
const ERROR_LOCK_VIOLATION: i32 = 33;
const ERROR_ACCESS_DENIED: i32 = 5;
/// Exit codes of the copy run as administrator.
const EXIT_COPIED: u32 = 0;
const EXIT_IN_USE: u32 = 2;
const EXIT_FAILED: u32 = 1;

/// The plugin in a game, against WestPlay's own.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum State {
    Missing,
    /// The same as WestPlay's.
    Current,
    /// Another version (an older WestPlay's, or a newer one's).
    Different,
}

/// Why the plugin couldn't be installed (or removed).
#[derive(Debug)]
pub enum InstallError {
    /// The game is running, holding the plugin it loaded: it can be replaced once the game is closed.
    InUse,
    /// The plugins folder needs administrator rights.
    NeedsAdministrator,
    /// The player said no to Windows' administrator prompt.
    Declined,
    Io(io::Error),
}

impl std::fmt::Display for InstallError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::InUse => write!(f, "the game is running: close it to install the plugin"),
            Self::NeedsAdministrator => write!(f, "the game's folder needs administrator rights"),
            Self::Declined => write!(f, "administrator rights weren't given"),
            Self::Io(error) => write!(f, "{error}"),
        }
    }
}

impl std::error::Error for InstallError {}

impl From<io::Error> for InstallError {
    fn from(error: io::Error) -> Self {
        match error.raw_os_error() {
            Some(ERROR_SHARING_VIOLATION | ERROR_LOCK_VIOLATION) => Self::InUse,
            _ if error.kind() == io::ErrorKind::PermissionDenied => Self::NeedsAdministrator,
            _ => Self::Io(error),
        }
    }
}

/// The plugin installed in `game`, against WestPlay's own (`ours`, the file WestPlay ships), with the probe beside
/// it against the one beside ours (when WestPlay ships one: a development build may not have built it).
pub fn state(game: &Game, ours: &Path) -> io::Result<State> {
    let installed = match std::fs::read(game.plugins_dir().join(FILE_NAME)) {
        Ok(bytes) => bytes,
        Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(State::Missing),
        Err(error) => return Err(error),
    };
    if installed != std::fs::read(ours)? {
        return Ok(State::Different);
    }
    let our_probe = probe_beside(ours);
    if our_probe.is_file() && std::fs::read(game.plugins_dir().join(PROBE)).ok() != Some(std::fs::read(&our_probe)?) {
        return Ok(State::Different);
    }
    Ok(State::Current)
}

/// The probe's file (`westplay_shared::probe::FILE_NAME`), beside the plugin's.
const PROBE: &str = westplay_shared::probe::FILE_NAME;

/// The probe WestPlay ships beside its plugin (`ours`).
fn probe_beside(ours: &Path) -> PathBuf {
    ours.with_file_name(PROBE)
}

/// Other CarPlay apps WestPlay can't share the trucks' screens with, by their plugin's file in the game's
/// plugins folder (lower case), and the name the companion says.
const OTHER_APPS: &[(&str, &str)] = &[
    // YMN One: its plugin takes the trucks' GPS screens for its own texture, pink while its app isn't running,
    // WestPlay's screen never seen (a player's game.log, 2026-10-27: "[mem server] Failed to init update for
    // object '/home/YamanDrive/gps.tobj'").
    ("yamandrivebridge.dll", "ymnOne"),
];

/// The other CarPlay apps installed in `game` ([`OTHER_APPS`]), each once.
pub fn other_apps(game: &Game) -> Vec<&'static str> {
    other_apps_in(&game.plugins_dir())
}

fn other_apps_in(plugins: &Path) -> Vec<&'static str> {
    let Ok(entries) = std::fs::read_dir(plugins) else { return Vec::new() };
    let names: Vec<String> = entries.flatten().map(|entry| entry.file_name().to_string_lossy().to_lowercase()).collect();
    let mut found: Vec<&'static str> = OTHER_APPS
        .iter()
        .filter(|(file, _)| names.iter().any(|name| name == file))
        .map(|(_, app)| *app)
        .collect();
    found.dedup();
    found
}

/// Installs WestPlay's plugin (`ours`) in `game`: written beside the one there, then moved over it.
pub fn install(game: &Game, ours: &Path) -> Result<PathBuf, InstallError> {
    copy_into(ours, &game.plugins_dir())
}

/// Takes the plugin out of `game` (only WestPlay's own file, and a copy left half-written).
pub fn uninstall(game: &Game) -> Result<(), InstallError> {
    remove_from(&game.plugins_dir())
}

fn remove_from(plugins: &Path) -> Result<(), InstallError> {
    cleanup_stale(plugins);
    let target = plugins.join(FILE_NAME);
    if target.exists() && crate::game::running() {
        // The game itself is running and holding the plugin: tell the player to close it first.
        if let Err(err) = std::fs::OpenOptions::new().write(true).open(&target) {
            return Err(classify_file_error(&target, err));
        }
    }
    for file in [
        target,
        plugins.join(format!("{FILE_NAME}.partial")),
        plugins.join(PROBE),
        plugins.join(format!("{PROBE}.partial")),
    ] {
        remove_or_rename_aside(&file)?;
    }
    Ok(())
}

fn copy_into(ours: &Path, plugins: &Path) -> Result<PathBuf, InstallError> {
    let target = plugins.join(FILE_NAME);
    if target.exists() && crate::game::running() {
        // When ETS2/ATS itself is actively running, tell the player to close it rather than
        // swapping the DLL underneath a live game process.
        if let Err(err) = std::fs::OpenOptions::new().write(true).open(&target) {
            return Err(classify_file_error(&target, err));
        }
    }
    std::fs::create_dir_all(plugins).map_err(|e| classify_file_error(plugins, e))?;
    cleanup_stale(plugins);
    // The probe first, so a plugin that runs it finds it there.
    let our_probe = probe_beside(ours);
    if our_probe.is_file() {
        replace(&our_probe, &plugins.join(PROBE))?;
    }
    replace(ours, &target)?;
    Ok(target)
}

/// Removes stale `.old*` and `.partial` remnants left by earlier rename-aside replacements.
fn cleanup_stale(plugins: &Path) {
    let Ok(entries) = std::fs::read_dir(plugins) else { return };
    for entry in entries.flatten() {
        let name = entry.file_name().to_string_lossy().to_lowercase();
        let ours = name.starts_with(&format!("{FILE_NAME}.old"))
            || name.starts_with(&format!("{PROBE}.old"))
            || name == format!("{FILE_NAME}.partial")
            || name == format!("{PROBE}.partial");
        if ours {
            let _ = std::fs::remove_file(entry.path());
        }
    }
}

/// Removes `file`; if an overlay or driver (e.g. AMD Radeon Software) holds a read/mapped handle on it,
/// renames it aside (`*.old.<pid>`) so the original path is immediately freed, then best-effort deletes it.
fn remove_or_rename_aside(file: &Path) -> Result<(), InstallError> {
    match std::fs::remove_file(file) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(()),
        Err(error) if is_lock_error(&error) => {
            if let Some(moved) = rename_aside(file) {
                let _ = std::fs::remove_file(moved);
                Ok(())
            } else {
                Err(classify_file_error(file, error))
            }
        }
        Err(error) => Err(classify_file_error(file, error)),
    }
}

/// `from` copied over `target`: written beside it, then moved over it so nothing finds half a file.
/// If AMD Radeon Software or a third-party overlay holds a lock on `target` that blocks direct overwrite,
/// renames `target` aside first (`target.old.<pid>.<n>`), moves the new file into place, and cleans up the old one.
fn replace(from: &Path, target: &Path) -> Result<(), InstallError> {
    let mut partial = target.as_os_str().to_owned();
    partial.push(".partial");
    let partial = PathBuf::from(partial);
    std::fs::copy(from, &partial).map_err(|e| classify_file_error(&partial, e))?;
    match std::fs::rename(&partial, target) {
        Ok(()) => Ok(()),
        Err(first_error) if is_lock_error(&first_error) => {
            // Rename-aside strategy: Windows allows renaming a mapped/read-locked DLL on NTFS even
            // when overwriting it directly fails with ERROR_SHARING_VIOLATION / ERROR_ACCESS_DENIED.
            let Some(moved) = rename_aside(target) else {
                let _ = std::fs::remove_file(&partial);
                return Err(classify_file_error(target, first_error));
            };
            if let Err(rename_err) = std::fs::rename(&partial, target) {
                let _ = std::fs::rename(&moved, target);
                let _ = std::fs::remove_file(&partial);
                return Err(classify_file_error(target, rename_err));
            }
            // Best-effort cleanup now; if still held by an overlay, `cleanup_stale` removes it next run.
            let _ = std::fs::remove_file(&moved);
            Ok(())
        }
        Err(error) => {
            let _ = std::fs::remove_file(&partial);
            Err(classify_file_error(target, error))
        }
    }
}

fn is_lock_error(error: &io::Error) -> bool {
    matches!(
        error.raw_os_error(),
        Some(ERROR_SHARING_VIOLATION | ERROR_LOCK_VIOLATION | ERROR_ACCESS_DENIED)
    ) || error.kind() == io::ErrorKind::PermissionDenied
}

fn rename_aside(target: &Path) -> Option<PathBuf> {
    if !target.exists() {
        return None;
    }
    let pid = std::process::id();
    for attempt in 0..8u32 {
        let mut candidate = target.as_os_str().to_owned();
        candidate.push(format!(".old.{pid}.{attempt}"));
        let candidate = PathBuf::from(candidate);
        if candidate.exists() {
            let _ = std::fs::remove_file(&candidate);
        }
        if std::fs::rename(target, &candidate).is_ok() {
            return Some(candidate);
        }
    }
    None
}

/// Formats an I/O failure with the specific file name and Windows error code/reason, distinguishing
/// admin-required directories from locked files.
fn classify_file_error(path: &Path, error: io::Error) -> InstallError {
    let raw = error.raw_os_error();
    if matches!(raw, Some(ERROR_SHARING_VIOLATION | ERROR_LOCK_VIOLATION)) {
        if crate::game::running() {
            return InstallError::InUse;
        }
        let name = path.file_name().map(|n| n.to_string_lossy()).unwrap_or_else(|| path.to_string_lossy());
        let code = raw.unwrap_or_default();
        return InstallError::Io(io::Error::new(
            error.kind(),
            format!("{name} is locked by another process (Windows error {code}: {error})"),
        ));
    }
    if error.kind() == io::ErrorKind::PermissionDenied {
        return InstallError::NeedsAdministrator;
    }
    let name = path.file_name().map(|n| n.to_string_lossy()).unwrap_or_else(|| path.to_string_lossy());
    let detail = match raw {
        Some(code) => format!("{name} (Windows error {code}: {error})"),
        None => format!("{name}: {error}"),
    };
    InstallError::Io(io::Error::new(error.kind(), detail))
}

/// Installs the plugin with administrator rights: WestPlay starts itself again with them (Windows asks the
/// player), copies the plugin, and ends; this waits for it.
pub fn install_as_administrator(game: &Game, ours: &Path) -> Result<(), InstallError> {
    as_administrator(format!("{COPY_ARGUMENT} {} {}", quoted(ours), quoted(&game.plugins_dir())))
}

/// Removes the plugin with administrator rights, as [`install_as_administrator`] copies it.
pub fn uninstall_as_administrator(game: &Game) -> Result<(), InstallError> {
    as_administrator(format!("{REMOVE_ARGUMENT} {}", quoted(&game.plugins_dir())))
}

/// WestPlay started again with administrator rights and `arguments` (Windows asks the player), waited for.
fn as_administrator(arguments: String) -> Result<(), InstallError> {
    let exe = std::env::current_exe()?;
    let (exe, arguments) = (HSTRING::from(exe.as_os_str()), HSTRING::from(arguments));
    let mut info = SHELLEXECUTEINFOW {
        cbSize: size_of::<SHELLEXECUTEINFOW>() as u32,
        fMask: SEE_MASK_NOCLOSEPROCESS,
        lpVerb: w!("runas"),
        lpFile: PCWSTR(exe.as_ptr()),
        lpParameters: PCWSTR(arguments.as_ptr()),
        nShow: SW_HIDE.0,
        ..Default::default()
    };
    // SAFETY: `info` is complete and its strings live through the call.
    if let Err(error) = unsafe { ShellExecuteExW(&mut info) } {
        return Err(if error.code() == ERROR_CANCELLED.to_hresult() {
            InstallError::Declined
        } else {
            InstallError::Io(io::Error::other(error))
        });
    }
    let mut code = EXIT_FAILED;
    // SAFETY: the process handle came from the call above (`SEE_MASK_NOCLOSEPROCESS`) and is closed once.
    unsafe {
        if WaitForSingleObject(info.hProcess, INFINITE) == WAIT_OBJECT_0 {
            let _ = GetExitCodeProcess(info.hProcess, &mut code);
        }
        let _ = CloseHandle(info.hProcess);
    }
    match code {
        EXIT_COPIED => Ok(()),
        EXIT_IN_USE => Err(InstallError::InUse),
        _ => Err(InstallError::Io(io::Error::other("the plugin couldn't be copied or removed"))),
    }
}

/// For WestPlay's `main`, first thing: when it was started to copy (or remove) the plugin as administrator,
/// does that and returns the exit code (WestPlay then ends); otherwise `None`, and it starts as usual.
pub fn run_as_administrator_copy(args: &[String]) -> Option<i32> {
    let done = match args {
        [_, argument, ours, plugins] if argument == COPY_ARGUMENT => {
            copy_into(Path::new(ours), Path::new(plugins)).map(|_| ())
        }
        [_, argument, plugins] if argument == REMOVE_ARGUMENT => remove_from(Path::new(plugins)),
        _ => return None,
    };
    let code = match done {
        Ok(()) => EXIT_COPIED,
        Err(InstallError::InUse) => EXIT_IN_USE,
        Err(_) => EXIT_FAILED,
    };
    Some(code as i32)
}

/// A path as one command-line argument.
fn quoted(path: &Path) -> String {
    format!("\"{}\"", path.display())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::game::{FoundBy, Kind};

    #[test]
    fn finds_other_carplay_apps_by_their_plugin() {
        let (game, _, root) = setup("others");
        let plugins = game.plugins_dir();
        std::fs::create_dir_all(&plugins).unwrap();
        std::fs::write(plugins.join(FILE_NAME), b"ours").unwrap();
        assert!(other_apps(&game).is_empty());
        // As its installer names it, whatever the case.
        std::fs::write(plugins.join("YamanDriveBridge.dll"), b"theirs").unwrap();
        assert_eq!(other_apps(&game), ["ymnOne"]);
        // No plugins folder at all: none.
        std::fs::remove_dir_all(&plugins).unwrap();
        assert!(other_apps(&game).is_empty());
        let _ = std::fs::remove_dir_all(root);
    }

    /// A game folder (temporary) and WestPlay's plugin beside it.
    fn setup(name: &str) -> (Game, PathBuf, PathBuf) {
        let root = std::env::temp_dir().join(format!("westplay-plugin-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&root);
        std::fs::create_dir_all(&root).unwrap();
        let ours = root.join("ours.dll");
        std::fs::write(&ours, b"the plugin, version 2").unwrap();
        std::fs::write(probe_beside(&ours), b"the probe, version 2").unwrap();
        let game =
            Game { kind: Kind::Ets2, dir: root.join("game"), found_by: FoundBy::Chosen, version: None, dlcs: vec![] };
        (game, ours, root)
    }

    #[test]
    fn installs_replaces_and_takes_out_the_plugin() {
        let (game, ours, root) = setup("cycle");
        assert_eq!(state(&game, &ours).unwrap(), State::Missing);
        let installed = install(&game, &ours).unwrap();
        assert_eq!(installed, game.plugins_dir().join(FILE_NAME));
        assert_eq!(state(&game, &ours).unwrap(), State::Current);
        // An older one there: replaced whole.
        std::fs::write(&installed, b"the plugin, version 1").unwrap();
        assert_eq!(state(&game, &ours).unwrap(), State::Different);
        install(&game, &ours).unwrap();
        assert_eq!(std::fs::read(&installed).unwrap(), b"the plugin, version 2");
        assert!(!game.plugins_dir().join(format!("{FILE_NAME}.partial")).exists());
        // The probe beside it; an older or missing one makes the plugin not current.
        let probe = game.plugins_dir().join(PROBE);
        assert_eq!(std::fs::read(&probe).unwrap(), b"the probe, version 2");
        std::fs::write(&probe, b"the probe, version 1").unwrap();
        assert_eq!(state(&game, &ours).unwrap(), State::Different);
        std::fs::remove_file(&probe).unwrap();
        assert_eq!(state(&game, &ours).unwrap(), State::Different);
        install(&game, &ours).unwrap();
        assert_eq!(state(&game, &ours).unwrap(), State::Current);
        uninstall(&game).unwrap();
        assert_eq!(state(&game, &ours).unwrap(), State::Missing);
        assert!(!probe.exists(), "taken out with the plugin");
        uninstall(&game).unwrap();
        let _ = std::fs::remove_dir_all(root);
    }

    #[test]
    fn renames_aside_when_an_overlay_holds_the_plugin_and_cleans_up_later() {
        use windows::Win32::Foundation::FreeLibrary;
        use windows::Win32::System::LibraryLoader::LoadLibraryW;
        let (game, ours, root) = setup("in-use");
        // Loaded as an overlay / AMD Radeon Software maps a DLL: direct overwrite fails, so
        // `install` renames the locked DLL aside and installs the fresh copy cleanly.
        let installed = game.plugins_dir().join(FILE_NAME);
        std::fs::create_dir_all(game.plugins_dir()).unwrap();
        std::fs::copy(r"C:\Windows\System32\version.dll", &installed).unwrap();
        // SAFETY: a copy of a system DLL, loaded only to hold the file open, and freed below.
        let module = unsafe { LoadLibraryW(&HSTRING::from(installed.as_os_str())) }.unwrap();
        install(&game, &ours).expect("rename-aside installs new plugin even when old DLL is mapped");
        assert_eq!(state(&game, &ours).unwrap(), State::Current);
        // SAFETY: the module was loaded above and is freed once.
        unsafe { FreeLibrary(module) }.unwrap();
        // A subsequent install/cleanup removes the stale `.old.*` file once unlocked.
        cleanup_stale(&game.plugins_dir());
        let remnants: Vec<_> = std::fs::read_dir(game.plugins_dir())
            .unwrap()
            .flatten()
            .filter(|e| e.file_name().to_string_lossy().contains(".old."))
            .collect();
        assert!(remnants.is_empty(), "stale .old remnants cleaned up");
        // Verify error classification includes exact filename and Windows error code on lock failure.
        let err = classify_file_error(&installed, io::Error::from_raw_os_error(ERROR_SHARING_VIOLATION));
        let msg = err.to_string();
        assert!(msg.contains(FILE_NAME) && msg.contains("32"), "unexpected error message: {msg}");
        let _ = std::fs::remove_dir_all(root);
    }

    #[test]
    fn copies_as_administrator_only_when_started_for_it() {
        let (game, ours, root) = setup("admin");
        let plugins = game.plugins_dir();
        let args = |argument: &str| {
            vec!["westplay.exe".into(), argument.into(), ours.display().to_string(), plugins.display().to_string()]
        };
        assert_eq!(run_as_administrator_copy(&["westplay.exe".into()]), None);
        assert_eq!(run_as_administrator_copy(&args("--something-else")), None);
        assert_eq!(run_as_administrator_copy(&args(COPY_ARGUMENT)), Some(0));
        assert_eq!(state(&game, &ours).unwrap(), State::Current);
        let _ = std::fs::remove_dir_all(root);
    }
}
