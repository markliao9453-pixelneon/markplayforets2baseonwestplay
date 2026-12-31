---
name: pre-release-audit
description: 在準備正式版發佈前，或使用者要求「全面檢查程式／體檢／找有沒有問題」時啟用。採用 4 路並行專職審計與 A／B／C 三級風險分級，只憑實證回報問題並防止發版前亂動已穩定的核心邏輯。
---

# MarkPlay 發版前跨模組全面偵錯流程（Pre-Release Audit）

> 目的：用「跨模組找碴」視角補齊單元測試與 CI 抓不到的互動、效能、安全與發版地雷，同時守住**「能動就別在正式版前亂動」**原則。

## 1. 4 路並行專職審計

啟動 4 個 `research` 子代理並行細讀（優先聚焦上一正式版至今的所有變更，並掃描關聯模組）：

1. **Rust 核心與插件安全**：`crates/plugin/`、`crates/shared/`、`crates/host/`、`crates/mapdata/`、`crates/maps/`
   - 檢查 `unsafe` 區塊、`VirtualQuery`（必濾 `PAGE_GUARD`）、Windows `HANDLE` 早退清理、共享記憶體關閉清理與 Host 狀態同步、執行緒池與存檔寫入鎖。
2. **CI、發版腳本、設定與安裝程式**：`.github/workflows/`、`app/tauri.conf.json`、`app/src/`、`crates/host/src/speakers.rs`、`Cargo.toml`、`README.md`、`CHANGELOG.md`
   - 檢查 CSP 白名單、Changelog／Release 同步正則（含 `-beta.N` 邊界，必要時用 `gh release view` 實測線上狀態）、解除安裝 `keep = true` 保留清單、版號同步與規則一致性。
3. **車機地圖、遙測與音效**：`ui/src/cabin/maps/`、`ui/src/cabin/apps/job/`、`ui/src/cabin/state/store.ts`、`ui/src/shared/host.ts`
   - 檢查 60 Hz `useLive` 訂閱者是否觸發高頻重繪或同步 `localStorage.setItem`、裝卸格與旗幟狀態一致性、自動縮放邊界、音效競態與圖層／事件清理。
4. **儀表板、設定頁與伴生視窗 UI**：`ui/src/cabin/dashboard/`、`ui/src/cabin/apps/settings/`、`ui/src/companion/`
   - 檢查 React state updater 副作用、`window` 監聽卸載清理、滑桿拖曳存檔競態、語系與 `words.test.ts` 一致性、明顯排版溢位與廢碼。

## 2. 嚴格實證與 A／B／C 三級分級（強制執行）

整理報告前必須**親自讀檔或執行指令二次驗證**高風險項目，禁止臆測，並將所有發現嚴格分成三級：

- **🔥 A 級（確定出事／必修）**：已經發生或本次發版必踩的實證 bug（例如線上 Release 說明被覆蓋、60 Hz 每幀同步寫硬碟、明確崩潰或資料遺失）。
- **⚠️ B 級（1～3 行純邊界防呆／零副作用）**：只在錯誤或特定邊界生效、完全不改動正常運行路徑（例如加 `PAGE_GUARD` 判斷、早退清 handle、存檔加鎖、反安裝保留語音包、滑桿改放開才存檔、純靜態圖檔壓縮）。
- **🛑 C 級（能動就先別在發正式版前動）**：理論瑕疵、大型重構、改動已實機跑穩的記憶體掃描器／地圖引擎匯入／運鏡狀態機，或無 Windows 實機畫面驗證的 CSS 排版微調。

## 3. 回報與動工煞車規範

1. **先呈報、後動工**：向使用者呈現簡潔的 A／B／C 分級清單（每條附檔案與行號）以及「已確認沒問題的區塊」，**未經使用者選級前不直接修改程式碼**。
2. **正式版預設推薦「穩妥版（只修 A + B）」**：明確標出哪些 C 級項目建議留待下一個 Beta／Patch 實機測試，避免發版當天引入新回歸。
3. **驗證與歸檔**：修改完成後跑完前端 `build:release` 與 `vitest`（以及可用的 Rust／版號檢查）；若找出新的 CI 或程式碼根因，依 `.agents/rules/markplay-ci-safety.md` 規則 0 歸檔至對應規則檔。
