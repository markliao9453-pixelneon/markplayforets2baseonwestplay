---
trigger: model_decision
description: 在升版號、準備正式版／Beta 版／Hotfix 發版、撰寫 CHANGELOG.md 或更新多語系 README 更新日誌時啟用。
---

# MarkPlay 發版與更新日誌規範

> 本規則於準備發版、升版號或整理更新日誌時載入。

## 1. 版本號同步（`app/tests/version.rs` 強制檢查）
- 每次正式發版必須同步更新：
  1. `app/Cargo.toml`（`version`）
  2. `app/tauri.conf.json`（`version`）
  3. `ui/package.json`（`version`）
  4. `ui/package-lock.json`（頂層與 `packages[""]` 兩處 `version`）
  5. `CHANGELOG.md`（對應 `## X.Y.Z (YYYY-MM-DD)`，附 `### [zh-TW]` / `[zh-CN]` / `[ja]` / `[en]`）
  6. `README.md` 與全部 `docs/readme/README.*.md` 同步寫入該正式版更新日誌（若含重大新功能亦同步更新核心特色區塊）；**各 README 頁面的更新日誌一律固定只保留最新 5 筆版本，超過 5 筆的較舊版本移除並僅保留於 `CHANGELOG.md`**。
- **版號解耦**：
  - 純前端 UI 更新**不要動根目錄 `Cargo.toml`** 的 `[workspace.package] version`，讓底層 Rust crates 命中 CI 快取。
  - 只有改到遊戲插件（`crates/plugin`）／主機協議需要更新 `westplay.dll` 或 MOD 版本時才同步升根目錄 `Cargo.toml`。
- 提交前務必跑 `cargo test --release -p westplay-app --test version`（同時更新 `Cargo.lock`）。

## 2. 更新日誌撰寫規範
- **只留使用者有感項目**：`CHANGELOG.md` 與各語系 `README` 只寫使用者有感的功能與 UI 重點，簡短條列；**不要寫入** CI 編譯加速、程式減肥、GitHub 文件／倉庫遷移、或更新日誌系統本身等內部工程優化。
- **Beta 通道（`X.Y.Z-beta.N`）**：同樣須寫入四語更新日誌並明確標註為 Beta 版（`Beta 測試版` / `Beta 测试版` / `Beta 先行版` / `Beta Preview`）；CI 會自動以 Pre-release 發布並只更新 `beta.json`。
- **正式版修補（Hotfix）**：底層版號維持遞增 Patch（如 `2.7.2`、`2.7.3`，符合 SemVer 與 Tauri 更新器要求）；若為純修補版，於 `CHANGELOG.md` 與 `README` 標註對應修補（如 `2.7.0 fix`）；若同時含新功能則不需標註 `fix`。

## 3. 跨端提交與分支習慣
- 跨 Rust + UI 的大型改動避免單筆提交塞入過多無關功能（先讓底層協議／核心綠燈再疊 UI）。
- 前一版本在遠端 CI 尚未綠燈前，下一版本開發應先切獨立分支，避免在 `main` 上疊交版本。
