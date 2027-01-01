---
trigger: always_on
description: MarkPlay 核心安全紅線、CI 防呆與規則索引（所有對話常駐）。
---

# MarkPlay CI 與安全核心紅線

> 本規則為精簡常駐版；詳細開發／測試地雷見 `.agents/rules/markplay-dev.md`，發版同步規範見 `.agents/rules/markplay-release.md`，Convoy 專屬規範見 `.agents/rules/convoy-maintenance.md`。

## 規則 0：持續歸檔新地雷（強制執行）
- 凡是 GitHub Actions 編譯或測試失敗並找出真實程式碼／CI 根因後，必須立刻將原因與防呆規則追加到對應規則檔（CI／簽章記本檔，程式碼／測試記 `markplay-dev.md`，發版記 `markplay-release.md`）。
- 本倉庫為公開專案，所有提交與規則檔中**嚴禁出現本機絕對路徑或任何私鑰／Token**。

## 絕對紅線（未經使用者明確要求禁止更動）
- **簽章金鑰與驗簽鏈**：嚴禁修改 `.github/workflows/` 裡的簽章環境變數（如 `TAURI_SIGNING_PRIVATE_KEY`）及 `app/tauri.conf.json` 的 `pubkey`；維持 `app/tauri.release.conf.json` 的 `"createUpdaterArtifacts": false`，由 CI 以獨立 `minisign.exe` 簽章驗證並產生 `latest.json`／`beta.json`。
- **編譯設定原則**：維持根目錄 `Cargo.toml` 的 `debug = false`、`strip = "symbols"`、`lto = "thin"`、`codegen-units = 16`、`opt-level = "s"`（地圖幾何／壓縮 crate 維持 `opt-level = 3`），不隨意改換 `lld-link`（避免 `WebView2LoaderStatic.lib` `/GL` 連結相容風險）或 `panic = "abort"`（會破壞插件 `catch_unwind` 防閃退隔離）。
- **省編譯提交習慣**：只修改文件、規格書或規則／Skill 檔（`AGENTS.md`、`MARKPLAY_SPEC.md`、`.agents/**`）時，commit 訊息務必帶 `[skip ci]`；修改 `README.md`、`docs/readme/**` 與 `.agents/**` 已由 `paths-ignore` 自動跳過編譯。

## GitHub Actions PowerShell（`pwsh`）與發版腳本防呆
- 允許外部 CLI（如 `gh release view`、`gh api`）回傳非零狀態的步驟，腳本尾端必須加 `$global:LASTEXITCODE = 0` 與 `exit 0`。
- 動態旗標（如 `-p crate1 -p crate2`）一律組成 PowerShell 陣列並用 `@pkgArgs` 展開，禁止拼成單一字串。
- **Changelog／Release 正則必含完整 SemVer 與空白邊界**：`sync-releases.yml` 與 `build.yml` 擷取版本標題時必須匹配可選 `-prerelease` 尾碼（如 `(?:\-[0-9A-Za-z.-]+)?`）並要求版號後接空白或行尾 `(?:\s|$)`，嚴禁使用 `\b` 或截斷 `-beta.N`（否則舊版 `-beta.1` 會覆蓋正式版 GitHub Release 說明）。
- **單一套件 `cargo test -p` 禁止無條件加 `--lib`**：`westplay-app`、`westplay-probe`、`westplay-maps` 為純 binary 套件（無 `src/lib.rs`），當 CI 變更偵測只針對這類套件執行 `cargo test -p <crate> --lib --bins --tests` 時，Cargo 會直接回報 `error: no library targets found in package`；CI 測試一律改用 `--all-targets`（同樣會略過 doctests，且對純 lib、純 bin 與 workspace 皆相容）。
