---
trigger: model_decision
description: 在修改 Rust 或前端 TypeScript/React 程式碼、撰寫或除錯單元測試、搜尋符號引用，以及推送前執行本機驗證時啟用。
---

# MarkPlay 開發與測試防呆規則

> 本規則於修改程式碼或撰寫測試時載入，用來確保每次推送 GitHub Actions 一次綠燈。

## 1. 前端測試與 TypeScript 嚴格邊界（`tsc -b` / `vitest`）
- **Node 測試無 `window` / DOM**：純計算／語系／轉換邏輯必須抽成獨立純 `.ts` 檔，不要與 Zustand store 或 `isInHost()` 混在同一層測試；任何模組頂層的瀏覽器檢查一律加 `typeof window !== 'undefined'` 保護。
- **路徑與型別邊界**：
  - 修改 `.ts` / `.tsx` 前必先閱讀目標型別定義，不可猜測屬性名。
  - `ui/tsconfig.app.json` 限定 `"include": ["src"]`，嚴禁從 `ui/src/` 跨目錄匯入外部 `package.json`；讀取版本號一律用 `__WESTPLAY_VERSION__` 或 `appVersion()`。
  - Zustand v5 `persist` 的 `migrate` 必須明確轉型為完整 Store 型別（例如 `as TwitchStore`）。
- **伴生視窗 43 語系一致性（`words.test.ts`）**：修改既有 key 翻譯是安全的；新增標籤若未同步補齊全部 43 語系檔，改寫成 locale helper 並以既有 key 回退。
- **MapLibre 與 `nearby` 通道**：
  - 擴充 `MapData` 欄位優先宣告為可選（`?`）並同步更新 `ui/src/cabin/maps/style.test.ts`；MapLibre 數值型 layout/paint 屬性讀取 feature property 時一律包 `['coalesce', ['to-number', ['get', ...]], 0]`。
  - 修改 `store.ts` 的 `truckersmp` / `nearby` 邏輯時須區分 `server === 0`（Convoy）與 `server !== 0`（TruckersMP），並確認 `connectHost.test.ts`。

## 2. Rust `--release` 測試與語法防呆
- **CI 統一跑 `cargo test --release`**：所有單元測試（特別是堆疊追蹤、時間、`cfg!(debug_assertions)`）在 `--release` 下必須 100% 穩定；堆疊函式加 `#[inline(never)]`，測試基準不依賴測試函式內部的行號回傳位址。
- **內部 API、解構與 Clippy**：
  - 呼叫 workspace 其他 crate 函式前必先讀原始定義（例如 `Archive::list()` 回傳 `Result<Option<Listing>, ArchiveError>`）。
  - 所有 `unsafe` 區塊補 `// SAFETY:`；`unsafe fn` 補 `# Safety` 文件註解。
  - 定長陣列 `[T; N]` 一律用方括號解構 `let [a, b]`，不可寫成 tuple `let (a, b)`。
  - 測試輔助閉包若對參數做算術運算後呼叫 `.max()` / `.min()` / `.abs()`，一律明確標註參數型別；僅供測試用的常數加 `#[cfg(test)]`。
  - 動態調整節流週期（如 `set_fps`）須保留基準時間並立即重算下次 `due`。
  - 在既有測試追加臨時目錄（`root` / `GameFiles`）呼叫時，確保所有 `remove_dir_all` / `remove_file` 都在測試最尾端。

## 3. 重構引用檢查與本機推送前驗證
- **全倉引用掃描**：Windows PowerShell 禁止用 `**` 單層萬用字元；改動函式簽章或為 Rust `struct` 新增欄位時，必先執行 `Get-ChildItem -Path crates, app, ui\src -File -Recurse | Select-String -Pattern '<名稱>'` 補齊所有測試與結構字面值。
- **推送前驗證**：推送前於本機執行 `cargo check --workspace --tests`、`cargo test --release --workspace`；若本機有 Node 環境則同步執行 `npm --prefix ui exec tsc -- -b` 與 `npm --prefix ui test`。

## 歷史踩雷紀錄（新根因依日期追加於此）
- **2026-12-13｜`2.5.0-beta.1`**：PowerShell `**` 漏掃 `connectHost.test.ts` 與 `style.test.ts`；MapLibre `icon-rotate` 缺 `to-number`；`surface/mod.rs` `[f64; 2]` 誤用 tuple 解構；`capture.rs` `set_fps` 未重算 `slot.due`。
- **2026-12-13｜`2.5.0`**：`surface/mod.rs` 測試閉包缺參數型別標註觸發 `E0282`。
- **2026-12-17｜`2.6.0-beta.1` / `beta.2`**：`Settings` 新增欄位漏補測試結構字面值（`E0063`）；`trucks.rs` 測試把新呼叫放在 `remove_dir_all` 之後。
- **2026-12-20｜`2.6.0`**：`junctions.rs` 測試手動建 `sector::Node` 漏填 `flags`；`host/src/lib.rs` 改 `screen_message` 簽章漏更新尾端測試。
