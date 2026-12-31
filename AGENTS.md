# MarkPlay Project Map

ETS2 / ATS in-cabin CarPlay infotainment & desktop companion app (Tauri 2 + Rust workspace + React/Vite/TypeScript, npm).

## Directory Layout
- `crates/mapdata/` — SCS `.scs`/HashFS archive reader, sector/prefab/external-map parser, vector tile exporter & junction/routing graph
- `crates/setup/` — Steam/game discovery, DLC & active mod scanner, `westplay.scs` generator, map builder runner (`westplay-maps.exe`)
- `crates/host/` — WebView2 capture/streaming, live telemetry/route/weather/mail/media services, runtime map & event-map switching
- `crates/plugin/` — In-game `westplay.dll` telemetry/DirectX hook, mod mounter (`1M` priority), TruckersMP & Convoy memory reader
- `crates/shared/` — Shared memory bridge struct (`BRIDGE_VERSION`), navigator/convoy signatures, CityHash64
- `app/` — Tauri desktop companion shell (`westplay.exe`), updater config (`tauri.conf.json`), `tests/version.rs`
- `ui/` — Frontend (`npm`, `ui/package-lock.json`): `src/cabin/` (in-truck CarPlay UI & MapLibre map) and `src/companion/` (desktop companion)
- `.agents/rules/` — Modular rules: `markplay-ci-safety.md` (always), `markplay-dev.md`, `markplay-release.md`, `convoy-maintenance.md`
- `.agents/skills/` — On-demand skills: `pre-release-audit/` (4-track audit with A/B/C risk triage)

## Local Verification Commands
- Rust: `cargo check --workspace --tests` and `cargo test --release --workspace`
- Frontend (when Node is available): `npm --prefix ui exec tsc -- -b` and `npm --prefix ui test`
- Version sync: `cargo test --release -p westplay-app --test version`
