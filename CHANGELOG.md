# Changelog

What changed in each release of MarkPlay. The newest release's notes are what the app shows when it offers the
update.

## 2.8.2 (2027-01-01)
### [zh-TW] 繁體中文
- **2.8.0 fix（外部合約提貨狀態、首頁影片比例與 Twitch 小視窗、測速橫幅避讓與 Convoy 修正）**：本版為 `2.8.0` 體驗與相容性修補版（若使用 Convoy 聯運，建議更新後至伴生視窗重新安裝 `westplay.dll`）。
- **修正外部合約／貨運市場未掛車前的提貨顯示**：未掛上公司拖車前，地圖旗幟正確顯示**綠旗（取貨）**、首頁目的地卡片顯示「取貨地」與 `4%` 進度（不再誤判為已裝貨送達中而顯示 `96%`），工作資訊 App 亦同步顯示「前往提貨」；掛上拖車後自動切換送達模式並完整保留終點下貨紅框。
- **首頁影片比例依卡片尺寸自適應 ＋ 支援 Twitch 實況小視窗**：首頁 `L`（`2×2`）大卡改為上方標準 16:9 完整影片（不裁切左右畫面）搭配下方標題與直接控播列，其餘尺寸依長寬比自動切換完整／滿版顯示，並附一鍵切換比例按鈕；觀看 Twitch 實況切回首頁時，右上角「正在播放」卡片現可直接顯示即時實況小視窗與控播按鈕。
- **修正測速／收費站橫幅與導航指引重疊**：儀表板頁面將測速／收費站預警橫幅移至地圖左上角空位、全螢幕地圖移至右上角空位，不再遮擋路口導航提示。
- **修正 Convoy 聯運顯示自己名字與隊友名稱抽動**：強化本車過濾與 60 FPS 平滑插值對齊，解決行駛時誤顯示自己名稱及隊友標籤抖動的問題。
- **伴生視窗「關於」頁新增官方聯絡方式**：補上 MarkPlay 官方 X（`@MarkPlayForETS2`）連結與官方聯絡信箱（點擊即可複製）。

### [zh-CN] 简体中文
- **2.8.0 fix（外部合约提货状态、首页视频比例与 Twitch 小窗、测速横幅避让与 Convoy 修复）**：本版为 `2.8.0` 体验与兼容性修补版（若使用 Convoy 联运，建议更新后到伴生窗口重新安装 `westplay.dll`）。
- **修复外部合约／货运市场未挂车前的提货显示**：未挂上公司拖车前，地图旗帜正确显示**绿旗（取货）**、首页目的地卡片显示「取货地」与 `4%` 进度（不再误判为已装货送达中而显示 `96%`），工作信息 App 亦同步显示「前往提货」；挂上拖车后自动切换送达模式并完整保留终点下货红框。
- **首页视频比例按卡片尺寸自适应 ＋ 支持 Twitch 直播小窗**：首页 `L`（`2×2`）大卡改为上方标准 16:9 完整视频（不裁切左右画面）搭配下方标题与直接控播栏，其余尺寸按长宽比自动切换完整／满屏显示，并附一键切换比例按钮；观看 Twitch 直播切回首页时，右上角「正在播放」卡片现可直接显示实时直播小窗与控播按钮。
- **修复测速／收费站横幅与导航指引重叠**：仪表板页面将测速／收费站预警横幅移至地图左上角空位、全屏地图移至右上角空位，不再遮挡路口导航提示。
- **修复 Convoy 联运显示自己名字与队友名称抽动**：强化本车过滤与 60 FPS 平滑插值对齐，解决行驶时误显示自己名称及队友标签抖动的问题。
- **伴生窗口「关于」页新增官方联系方式**：补上 MarkPlay 官方 X（`@MarkPlayForETS2`）链接与官方联系邮箱（点击即可复制）。

### [ja] 日本語
- **2.8.0 fix（外部契約の積込表示・動画アスペクト比・Twitch ミニプレイヤー・速度警報の重なり・Convoy 修正）**：`2.8.0` の不具合・使い勝手修正版です（Convoy 利用時は更新後にコンパニオンから `westplay.dll` の再導入をおすすめします）。
- **外部契約／フレイトマーケットの連結前表示を修正**：会社トレーラー連結前にマップ旗を**緑旗（積込）**、ホーム目的地カードを「積込先」・`4%`（`96%` 誤表示を解消）、仕事アプリも「積込へ向かう」に統一。連結後は自動で配送モードへ切り替わり、目的地の赤い荷降ろし駐車枠も正しく表示されます。
- **ホーム動画のカードサイズ別アスペクト比最適化 ＋ Twitch ライブ小窓対応**：`L`（`2×2`）カードは上部を 16:9 原寸動画（左右トリミングなし）＋下部にタイトルと操作ボタンを配置し、他サイズも比率に応じて自動最適化＋ワンタップ切替に対応。Twitch 視聴中にホームへ戻った際も再生中カードにライブ小窓を表示します。
- **速度カメラ／料金所バナーとターンバイターン案内の重なりを解消**：ダッシュボードではマップ左上、フルスクリーン地図では右上の空きスペースへ自動配置し、右折・出口案内と被らないようにしました。
- **Convoy マルチプレイの自車名表示とネームタグのガタつきを修正**：走行中の自車誤検出フィルタを強化し、60 FPS カメラ同期の滑らかな補間でネームタグの揺れを解消しました。
- **コンパニオン「概要」に公式 X・連絡先メールを追加**：公式 X（`@MarkPlayForETS2`）リンクとワンクリックでコピーできる公式メールアドレスを追加しました。

### [en] English
- **2.8.0 fix (External Contract Pickup State, Adaptive Video/Twitch Widget, Radar Banner Layout & Convoy Fixes)**: Stability and UX hotfix for `2.8.0` (Convoy players should reinstall `westplay.dll` from the Companion app after updating).
- **Fixed External Contract & Freight Market Pre-Coupling Pickup State**: Before coupling a company trailer, the map now shows the **green pickup flag**, the Dashboard destination card displays Pickup at `4%` (instead of falsely jumping to `96%` Delivery), and the Job app stays in Pickup mode; once coupled, delivery mode and destination red drop-off parking bays work cleanly.
- **Adaptive Dashboard Video Aspect Ratio + Twitch Live Mini-Player**: Squarish `L` (`2×2`) cards now display an uncropped 16:9 video above a title & direct playback bar, other sizes auto-switch between fit and fill based on card aspect ratio with a 1-tap toggle, and active Twitch live streams now render inside the Dashboard Now Playing card.
- **Fixed Speed-Camera / Toll Banner Overlapping Turn-by-Turn Guidance**: Anchored the radar banner to the open top-left corner on the Dashboard and top-right in the fullscreen Maps app so maneuver instructions stay unobstructed.
- **Fixed Convoy Self-Name Leak & Jittery Teammate Labels**: Strengthened self-truck filtering while driving and added 60 FPS camera-aligned interpolation for nearby Convoy players and name labels.
- **Added Official X & Contact Email to Companion About**: Added `@MarkPlayForETS2` and one-click copy for the official contact email in the Companion About page.

## 2.8.1 (2026-12-31)
### [zh-TW] 繁體中文
- **2.8.0 fix（修正行駛地圖頓挫與車機畫面卡頓）**：本版為 `2.8.0` 效能與流暢度修補版（若已安裝 `2.8.0` 插件無須重裝 `westplay.dll`）。
- **修正地圖藍點與鏡頭一頓一頓跳動**：調整主機遙測推送節拍至穩定 ~30 Hz 以對齊 Windows 系統時脈，並將地圖鏡頭插值改為依實際接收間隔平滑調整的自適應緩衝，無論遊戲跑 30 FPS 或 60+ FPS 都能保持 60 FPS 平順滑動。
- **大幅降低車機介面 CPU 負擔**：為常駐測速橫幅加上掃描節流且無警報時零重繪，並收窄儀表板目的地／車輛／天氣小卡與車輛／工作／天氣 App 的遙測訂閱與城市查詢，顯著改善中低階電腦與市區行駛時的畫面掉幀。

### [zh-CN] 简体中文
- **2.8.0 fix（修复行驶地图顿挫与车机画面卡顿）**：本版为 `2.8.0` 性能与流畅度修补版（若已安装 `2.8.0` 插件无需重装 `westplay.dll`）。
- **修复地图蓝点与镜头一顿一顿跳动**：调整主机遥测推送节拍至稳定 ~30 Hz 以对齐 Windows 系统时钟，并将地图镜头插值改为按实际接收间隔平滑调节的自适应缓冲，无论游戏运行在 30 FPS 还是 60+ FPS 都能保持 60 FPS 平顺滑动。
- **大幅降低车机界面 CPU 负担**：为常驻测速横幅加入扫描节流且无警报时零重绘，并收窄仪表板目的地／车辆／天气小卡与车辆／工作／天气 App 的遥测订阅与城市查询，显著改善中低配电脑与市区行驶时的画面掉帧。

### [ja] 日本語
- **2.8.0 fix（走行マップのガクつきと車載 UI のフレーム低下を修正）**：`2.8.0` のパフォーマンス修正版です（`2.8.0` 導入済みなら `westplay.dll` の再導入は不要です）。
- **自車マーカーとカメラの引っかかり・飛びを解消**：Windows の既定タイマー周期に合う安定した ~30 Hz 送信間隔へ見直し、受信間隔に応じて滑らかに伸縮する適応補間バッファへ刷新したことで、ゲームが 30 FPS〜60+ FPS のいずれでも 60 FPS で滑らかに追従します。
- **車載 UI の CPU 負荷を大幅に軽減**：常駐する速度警報バナーの走査を間引き未警報時の再描画をゼロにし、ダッシュボード各ウィジェットや車両／仕事／天気アプリの購読範囲と最寄り都市検索を最適化して、市街地や中〜低スペック環境でのカクつきを改善しました。

### [en] English
- **2.8.0 fix (Map Stutter & Cabin UI Performance Fix)**: Hotfix for `2.8.0` (no `westplay.dll` reinstall required if already on `2.8.0`).
- **Fixed Stuttering Truck Marker & Map Camera**: Aligned host telemetry pacing cleanly to ~30 Hz against Windows' default timer tick and switched the map camera to a smooth adaptive interpolation delay, eliminating stop-and-jump motion whether the game runs at 30 FPS or 60+ FPS.
- **Reduced Cabin UI CPU Overhead**: Throttled background speed-camera scanning with zero re-renders when idle, and narrowed telemetry subscriptions and nearest-city lookups across Dashboard widgets and the Vehicle, Job, and Weather apps to eliminate frame drops in busy areas and on mid/lower-end CPUs.

## 2.8.0 (2026-12-31)
### [zh-TW] 繁體中文
- **🎆 新年快樂！感謝這一年一路同行**：祝所有歐卡／美卡司機朋友新的一年平安順行、趟趟滿載、一路綠燈！本版亦於 12/31～1/3 期間在更新通知視窗顯示期間限定新年祝福橫幅。
- **任務接貨拖車格 🟢 ＋ 卸貨停車格 🔴 精準顯示**：接貨途中於目標拖車處繪製綠色接貨框與車頭方向箭頭，抵達目的地選擇停車難度後即時繪製紅色卸貨停車格；採車尾月台錨點精準對齊地面標線，完整相容貨運市場、外部合約、自備貨櫃、單體貨車（Rigid）與活動地圖，並置於 3D 建築上方避免遮擋（更新後請先由伴生視窗重新安裝 `westplay.dll`）。
- **進貨場自動平滑拉遠俯瞰視野**：低速駛入接貨／卸貨貨場（或自由行駛低速進入公司貨場）時，地圖自動平滑拉遠至貨場俯瞰倍率並放平俯角，一次看清整個貨場動線與綠／紅停車格，開出貨場自動恢復原視角。
- **60 Hz 即時車位追蹤與更順滑的行駛體驗**：取消 10 公尺內強制吸線改顯示真實車道位置，遙測更新頻率由 20 Hz 提升至 60 Hz、縮短鏡頭插值與轉向延遲，並最佳化任務紀錄寫入避免高頻卡頓。
- **主力美卡與皮卡專屬多聲道 3D 音場**：依實車座艙尺寸與喇叭配置，為 **Volvo VNL 2025（12 顆）**、**Freightliner Cascadia 2019／2024 與 Western Star 57X（12 顆）**、**Kenworth T680 2022（12 顆）**、**2023 Ford F-150 SuperCrew（10 顆）** 與 **2024 Ford Bronco（8 顆）** 補齊專屬單體座標與分頻調校。
- **測速系統獨立音量滑桿、首頁「正在播放」歌詞整合與伴生視窗升級**：車機與伴生視窗同步新增測速系統 `0%–100%` 獨立音量滑桿；首頁「正在播放」與歌詞整合為單一小卡；伴生視窗「地圖」頁全區塊可摺疊，準備地圖啟用 `mimalloc` 與依可用記憶體動態並行大幅提速，解除安裝「保留資料」同步保留自訂語音包。
- **資安防護與官方開源標註**：伴生視窗啟用嚴格 CSP 白名單、升級 `maplibre-gl` 至 `5.24.2` 修補上游 XSS 漏洞，並於「關於」頁與車機設定頁補上 MarkPlay 永久免費開源（GPL-3.0）與官方 GitHub 連結。

### [zh-CN] 简体中文
- **🎆 新年快乐！感谢这一年一路同行**：祝所有欧卡／美卡司机朋友新的一年平安顺行、趟趟满载、一路绿灯！本版亦于 12/31～1/3 期间在更新通知窗口显示期间限定新年祝福横幅。
- **任务接货拖车格 🟢 ＋ 卸货停车格 🔴 精准显示**：接货途中在目标拖车处绘制绿色接货框与车头方向箭头，抵达目的地选择停车难度后实时绘制红色卸货停车格；采用车尾月台锚点精准对齐地面标线，完整兼容货运市场、外部合约、自备货柜、单体货车（Rigid）与活动地图，并置于 3D 建筑上方避免遮挡（更新后请先通过伴生窗口重新安装 `westplay.dll`）。
- **进货场自动平滑拉远俯瞰视野**：低速驶入接货／卸货货场（或自由行驶低速进入公司货场）时，地图自动平滑拉远至货场俯瞰倍率并放平俯角，一次看清整个货场布局与绿／红停车格，驶离货场自动恢复原视角。
- **60 Hz 实时车位追踪与更顺滑的行驶体验**：取消 10 米内强制吸线改显示真实车道位置，遥测更新频率由 20 Hz 提升至 60 Hz、缩短镜头插值与转向延迟，并优化任务记录写入避免高频卡顿。
- **主力美卡与皮卡专属多声道 3D 音场**：按实车座舱尺寸与扬声器布局，为 **Volvo VNL 2025（12 颗）**、**Freightliner Cascadia 2019／2024 与 Western Star 57X（12 颗）**、**Kenworth T680 2022（12 颗）**、**2023 Ford F-150 SuperCrew（10 颗）** 与 **2024 Ford Bronco（8 颗）** 补齐专属单体坐标与分频调校。
- **测速系统独立音量滑块、首页「正在播放」歌词整合与伴生窗口升级**：车机与伴生窗口同步新增测速系统 `0%–100%` 独立音量滑块；首页「正在播放」与歌词整合为单个小卡；伴生窗口「地图」页全区块可折叠，准备地图启用 `mimalloc` 与按可用内存动态并行大幅提速，卸载「保留数据」同步保留自定义语音包。
- **安全防护与官方开源标注**：伴生窗口启用严格 CSP 白名单、升级 `maplibre-gl` 至 `5.24.2` 修复上游 XSS 漏洞，并在「关于」页与车机设置页加上 MarkPlay 永久免费开源（GPL-3.0）与官方 GitHub 链接。

### [ja] 日本語
- **🎆 あけましておめでとうございます！いつも MarkPlay をご利用いただきありがとうございます**：新しい一年も安全運転で楽しいトラック旅になりますように！12/31〜1/3 の期間中はアップデート画面に期間限定の新年お祝いバナーを表示します。
- **積込トレーラー枠 🟢 ＋ 荷降ろし駐車枠 🔴 の高精度表示**：積込時は対象トレーラー位置に緑枠と車両向き矢印、荷降ろし時は駐車難易度選択後に赤枠をリアルタイム描画。ドック後端アンカーで路面白線に正確に一致し、フレイトマーケット／外部契約／自家トレーラー／リジッド車／イベントマップに対応、3D 建物より前面に表示されます（更新後はコンパニオンから `westplay.dll` を再導入してください）。
- **荷役場での自動俯瞰ズームアウト**：積込・荷降ろし先の荷役場（およびフリー走行で低速進入した会社敷地）に入ると地図が滑らかに俯瞰倍率へ引き、チルト角も緩やかになるため構内レイアウトと駐車枠を一目で把握できます。敷地外へ出ると元の走行視点へ自動復帰します。
- **60 Hz リアルタイム自車追従**：10 m 強制ルート吸着を廃止して実車線位置を表示し、テレメトリを 20 Hz → 60 Hz へ高速化、カメラ補間と旋回追従の遅れを短縮するとともに高頻度記録書き込みを最適化しました。
- **主要 ATS 車種向け専用マルチチャンネル 3D 音響**：実車キャビン寸法に合わせて **Volvo VNL 2025（12ch）**、**Freightliner Cascadia 2019／2024・Western Star 57X（12ch）**、**Kenworth T680 2022（12ch）**、**2023 Ford F-150（10ch）**、**2024 Ford Bronco（8ch）** の専用座標とクロスオーバーを個別調整しました。
- **速度警報の独立音量・歌詞統合カード・コンパニオン改善**：車載／コンパニオン双方に `0%–100%` 独立音量スライダーを追加；ホームの再生中カードへ歌詞を統合；コンパニオン「マップ」画面の全セクション折りたたみ対応、`mimalloc`＋空きメモリ連動並列によるマップ準備高速化、データ保持アンインストール時のカスタム音声パック保護を追加しました。
- **セキュリティ強化と公式オープンソース表記**：コンパニオン画面へ厳格な CSP を適用し `maplibre-gl` を `5.24.2` へ更新（上流 XSS 修正）、概要画面と車載設定に完全無料オープンソース（GPL-3.0）と公式 GitHub リンクを明記しました。

### [en] English
- **🎆 Happy New Year! Thanks for riding with MarkPlay all year**: Wishing every ETS2 & ATS driver safe miles, smooth hauls, and green lights ahead! Includes a seasonal New Year greeting banner on the update sheets during Dec 31 – Jan 3.
- **Live Pickup Trailer Bay 🟢 & Delivery Parking Bay 🔴**: Draws a green pickup bay with heading arrow at your target trailer and a red delivery parking bay once you choose a parking difficulty, anchored to the rear dock to match in-game white markings and rendered above 3D buildings across Freight Market, External Contracts, Cargo Market, rigid trucks, and event maps (reinstall `westplay.dll` in the Companion app after updating).
- **Automatic Freight-Yard Overview Zoom**: Smoothly zooms out and eases camera pitch when entering pickup/delivery yards (or rolling slowly into a company depot in free roam) so the full yard layout and bays are easy to spot, then restores your driving camera on exit.
- **60 Hz True-Position Tracking**: Disabled forced 10 m lateral route snapping so the blue puck shows your true lane position, raised telemetry forwarding from 20 Hz to 60 Hz with tighter camera/heading responsiveness, and eliminated redundant high-frequency trip-tracker storage writes.
- **Flagship ATS Multi-Channel 3D Cab Audio**: Added tailored cab-tuned speaker layouts and crossovers for **Volvo VNL 2025 (12-speaker)**, **Freightliner Cascadia 2019/2024 & Western Star 57X (12-speaker)**, **Kenworth T680 2022 (12-speaker)**, **2023 Ford F-150 SuperCrew (10-speaker)**, and **2024 Ford Bronco (8-speaker)**.
- **Independent Radar Volume, Unified Now Playing Lyrics & Companion Upgrades**: Added a synced `0%–100%` speed-alert volume slider in both Cabin and Companion; unified Dashboard Now Playing and live lyrics into a single card; made all Companion Map sections collapsible, accelerated map preparation with `mimalloc` and memory-aware parallelism, and preserved custom voice packs when uninstalling with "Keep data".
- **Security Hardening & Official Open-Source Notices**: Enabled a strict Companion CSP allowlist, upgraded `maplibre-gl` to `5.24.2` (upstream XSS fix), and added GPL-3.0 free software and official GitHub attribution to Companion About and in-cabin Settings.

## 2.8.0-beta.6 (2026-12-29)
### [zh-TW] 繁體中文
- **Beta 測試版（主力美卡專屬多聲道音響、伴生視窗嚴格 CSP 資安強化與官方開源標註）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者（若已安裝 `beta.2` 插件無須重裝 `westplay.dll`）。
- **主力美卡與皮卡專屬多聲道 3D 音場**：依實車座艙尺寸與喇叭配置，為 **Volvo VNL 2025（12 顆）**、**Freightliner Cascadia 2019／2024 與 Western Star 57X（12 顆）**、**Kenworth T680 2022（12 顆）**、**2023 Ford F-150 SuperCrew（10 顆含車頂氛圍環繞）** 與 **2024 Ford Bronco（8 顆含防滾架環繞音箱）** 補上專屬單體座標與分頻調校。
- **資安防護強化**：伴生視窗啟用嚴格內容安全政策（CSP）白名單限制外部資源與腳本，並升級地圖引擎 `maplibre-gl` 至 `5.24.2` 修補上游 XSS 安全性漏洞。
- **官方免費開源來源標註**：於伴生視窗「關於」頁與車機設定頁加上 MarkPlay 永久免費開源（GPL-3.0）與官方 GitHub 連結，方便辨識正版來源。

### [zh-CN] 简体中文
- **Beta 测试版（主力美卡专属多声道音响、伴生窗口严格 CSP 安全强化与官方开源标注）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户（若已安装 `beta.2` 插件无需重装 `westplay.dll`）。
- **主力美卡与皮卡专属多声道 3D 音场**：按实车座舱尺寸与扬声器布局，为 **Volvo VNL 2025（12 颗）**、**Freightliner Cascadia 2019／2024 与 Western Star 57X（12 颗）**、**Kenworth T680 2022（12 颗）**、**2023 Ford F-150 SuperCrew（10 颗含车顶氛围环绕）** 与 **2024 Ford Bronco（8 颗含防滚架环绕音箱）** 补上专属单体坐标与分频调校。
- **安全防护强化**：伴生窗口启用严格内容安全策略（CSP）白名单限制外部资源与脚本，并升级地图引擎 `maplibre-gl` 至 `5.24.2` 修复上游 XSS 安全漏洞。
- **官方免费开源来源标注**：在伴生窗口「关于」页与车机设置页加上 MarkPlay 永久免费开源（GPL-3.0）与官方 GitHub 链接，方便辨识正版来源。

### [ja] 日本語
- **Beta 先行版（主要 ATS 車種向け専用マルチチャンネル音響・CSP セキュリティ強化・公式ソース表記）**：本版は「Beta 版アップデートを受け取る」を有効にしたユーザー向けの先行テスト版です（`beta.2` 導入済みなら `westplay.dll` の再導入不要です）。
- **主要 ATS トラック／ピックアップ専用 3D サウンド配置**：キャビン寸法に合わせ **Volvo VNL 2025（12ch）**、**Freightliner Cascadia 2019／2024・Western Star 57X（12ch）**、**Kenworth T680 2022（12ch）**、**2023 Ford F-150（10ch・ルーフ補助スピーカー付き）**、**2024 Ford Bronco（8ch・ロールバーポッド配置）** の専用座標とクロスオーバーを個別調整しました。
- **セキュリティ強化**：コンパニオン画面に厳格な Content Security Policy（CSP）を適用し、地図エンジン `maplibre-gl` を `5.24.2` へ更新して上流の XSS 脆弱性を修正しました。
- **公式オープンソース表記の追加**：コンパニオン「概要」画面および車載設定画面に、完全無料のオープンソース（GPL-3.0）であることと公式 GitHub リンクを明記しました。

### [en] English
- **Beta Preview (Flagship ATS Multi-Channel Audio, Strict Companion CSP & Official Open-Source Notices)**: Pre-release build for Beta-channel users (no `westplay.dll` reinstall needed if already on `beta.2`).
- **Tailored Multi-Channel Audio for Flagship ATS Vehicles**: Added dedicated cab-tuned speaker coordinates and crossovers for **Volvo VNL 2025 (12-speaker)**, **Freightliner Cascadia 2019/2024 & Western Star 57X (12-speaker)**, **Kenworth T680 2022 (12-speaker)**, **2023 Ford F-150 SuperCrew (10-speaker with headliner fill)**, and **2024 Ford Bronco (8-speaker with roll-bar pods)**.
- **Security Hardening**: Enabled a strict Content Security Policy (CSP) allowlist for the companion window and upgraded `maplibre-gl` to `5.24.2` to patch the upstream XSS sanitizer advisory.
- **Official Free & Open-Source Attribution**: Added clear GPL-3.0 free software notices and the official GitHub link to the Companion About page and in-cabin Settings.

## 2.8.0-beta.5 (2026-12-29)
### [zh-TW] 繁體中文
- **Beta 測試版（進貨場自動拉遠俯瞰視野）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者（純前端更新，若已安裝 `beta.2` 插件無須重裝 `westplay.dll`）。
- **進貨場自動縮小地圖方便找點**：低速駛入接貨／卸貨貨場（或自由行駛低速進入公司貨場）時，地圖自動平滑拉遠至貨場俯瞰倍率（`15.85`）、稍微放平俯角（`34°`）並暫時壓抑特寫放大，讓整個貨場配置與綠／紅停車格一次看清；開出貨場後自動平滑恢復原本駕駛視角，貨場內仍可手動縮放。

### [zh-CN] 简体中文
- **Beta 测试版（进货场自动拉远俯瞰视野）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户（纯前端更新，若已安装 `beta.2` 插件无需重装 `westplay.dll`）。
- **进货场自动缩小地图方便找点**：低速驶入接货／卸货货场（或自由行驶低速进入公司货场）时，地图自动平滑拉远至货场俯瞰倍率（`15.85`）、略微放平俯角（`34°`）并暂时抑制特写放大，让整个货场布局与绿／红停车格一目了然；驶离货场后自动平滑恢复原驾驶视角，货场内仍支持手动缩放。

### [ja] 日本語
- **Beta 先行版（荷役場での自動俯瞰ズームアウト）**：本版は「Beta 版アップデートを受け取る」を有効にしたユーザー向けの先行テスト版です（UI のみの更新のため、`beta.2` 導入済みなら `westplay.dll` の再導入不要です）。
- **荷役場に入ると自動で地図を引き、駐車位置を探しやすく改善**：積込・荷降ろし先の荷役場（およびフリー走行で低速進入した会社敷地）に入ると、地図が自動で俯瞰倍率（`15.85`）まで滑らかに引いてチルト角も緩やか（`34°`）になり、近接ズームの干渉も抑えるため緑・赤の駐車枠を一目で把握できます。敷地外へ出ると元の走行視点へ自然に戻り、構内での手動ズームも可能です。

### [en] English
- **Beta Preview (Automatic Freight-Yard Overview Zoom)**: Pre-release build for Beta-channel users (UI-only update; no `westplay.dll` reinstall needed if already on `beta.2`).
- **Automatic Zoom-Out Inside Freight Yards**: When entering a pickup/delivery yard at yard speed (or rolling slowly into a company depot in free roam), the navigation map smoothly pulls out to an overview zoom (`15.85`) with a gentler tilt (`34°`) and suppresses close-up smart zoom so the whole yard layout and green/red parking bays are easy to spot; returns smoothly to normal driving view when leaving, while keeping manual zoom controls active.

## 2.8.0-beta.4 (2026-12-27)
### [zh-TW] 繁體中文
- **Beta 測試版（修正貨運市場／外部合約接貨框未顯示與 3D 建築遮擋）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者（純前端更新，若已安裝 `beta.2` 插件無須重裝 `westplay.dll`）。
- **修正貨運市場／外部合約（含活動地圖）接貨未顯示綠框**：針對 `freight_market` 與 `external_contracts` 在尚未掛接公司貨櫃前（`trailerConnected = false`）正確顯示綠色接貨框、綠旗與目的地紅旗預覽；自備貨櫃與單體貨車（Rigid）的 `cargo_market` / `external_market` 維持依裝貨狀態判定，避免運送途中誤判。
- **修正 3D 建築物與倉儲棚頂遮擋裝卸框**：將接貨綠框與卸貨紅框圖層移至 3D 建築物上方（仍位於玩家藍點與隊友箭頭下方），有棚頂或緊鄰高牆的貨場也能清楚看見裝卸格。

### [zh-CN] 简体中文
- **Beta 测试版（修复货运市场／外部合约接货框未显示与 3D 建筑遮挡）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户（纯前端更新，若已安装 `beta.2` 插件无需重装 `westplay.dll`）。
- **修复货运市场／外部合约（含活动地图）接货未显示绿框**：针对 `freight_market` 与 `external_contracts` 在尚未挂接公司货柜前（`trailerConnected = false`）正确显示绿色接货框、绿旗与目的地红旗预览；自备货柜与单体货车（Rigid）的 `cargo_market` / `external_market` 维持按装货状态判定，避免运送途中误判。
- **修复 3D 建筑物与仓储棚顶遮挡装卸框**：将接货绿框与卸货红框图层移至 3D 建筑物上方（仍位于玩家蓝点与队友箭头下方），有棚顶或紧邻高墙的货场也能清楚看见装卸格。

### [ja] 日本語
- **Beta 先行版（フレイトマーケット／外部契約の積込枠表示と 3D 建物重なり修正）**：本版は「Beta 版アップデートを受け取る」を有効にしたユーザー向けの先行テスト版です（UI のみの更新のため、`beta.2` 導入済みなら `westplay.dll` の再導入不要です）。
- **フレイトマーケット／外部契約（イベントマップ含む）で積込枠が出ない不具合を修正**：`freight_market` と `external_contracts` で会社トレーラー連結前（`trailerConnected = false`）に緑の積込枠・緑旗・目的地赤旗プレビューを正しく表示するよう改善しました。自家トレーラーおよびリジッド車（Rigid）の `cargo_market` / `external_market` は積載状態のみで判定し、配送中の誤判定を防止しています。
- **3D 建物・屋根による駐車枠の隠れを修正**：積込・荷降ろし枠レイヤーを 3D 建物より手前（自車アイコン・他車アイコンより奥）へ移動し、屋根付き倉庫や高い壁際でも枠が隠れないようにしました。

### [en] English
- **Beta Preview (Fixed Freight Market / External Contract Pickup Bays & 3D Building Occlusion)**: Pre-release build for Beta-channel users (UI-only update; no `westplay.dll` reinstall needed if already on `beta.2`).
- **Fixed Missing Pickup Bay on Freight Market & External Contracts**: Shows the green pickup bay, green pickup flag, and red drop-off preview for `freight_market` and `external_contracts` while the company trailer is not yet coupled (`trailerConnected = false`), while keeping `cargo_market` / `external_market` (including rigid trucks) strictly keyed to `cargoLoaded`.
- **Fixed 3D Buildings & Warehouse Canopies Covering Bays**: Moved pickup/delivery bay layers above 3D building meshes (while staying below the truck puck and peer icons) so covered depots and tall walls never hide the bay.

## 2.8.0-beta.3 (2026-12-27)
### [zh-TW] 繁體中文
- **Beta 測試版（修正裝卸點 7.5 公尺錨點偏移、取消強制吸線與 60 Hz 即時車位追蹤）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者（未更動 `westplay.dll`，若已安裝 `beta.2` 插件無須重裝）。
- **修正接貨／卸貨停車格插牆偏移 7.5 公尺**：改以 SCS 預製件車尾月台端作為錨點往前延伸整段車位（`0 ～ +15 m`），讓綠／紅框完整貼齊地上白色標線且不再插入建築牆面。
- **行駛地圖車位即時貼合**：取消藍點 10 公尺內強制吸附路線（直接顯示真實車道座標），遙測更新頻率由 20 Hz 提升至 60 Hz，並縮短鏡頭插值（`45 → 18 ms`）與地圖轉向阻尼延遲。

### [zh-CN] 简体中文
- **Beta 测试版（修复装卸点 7.5 米锚点偏移、取消强制吸线与 60 Hz 实时车位追踪）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户（未改动 `westplay.dll`，若已安装 `beta.2` 插件无需重装）。
- **修复接货／卸货停车格插墙偏移 7.5 米**：改为以 SCS 预制件车尾月台端作为锚点往前延伸整段车位（`0 ～ +15 m`），让绿／红框完整贴齐地上白色标线且不再插入建筑墙面。
- **行驶地图车位实时贴合**：取消蓝点 10 米内强制吸附路线（直接显示真实车道坐标），遥测更新频率由 20 Hz 提升至 60 Hz，并缩短镜头插值（`45 → 18 ms`）与地图转向阻尼延迟。

### [ja] 日本語
- **Beta 先行版（駐車枠の 7.5 m 位置ズレ修正・ルート吸着廃止・60 Hz 自車追従）**：本版は「Beta 版アップデートを受け取る」を有効にしたユーザー向けの先行テスト版です（`westplay.dll` に変更はないため、`beta.2` 導入済みなら再導入不要です）。
- **積込・荷降ろし枠の 7.5 m めり込みズレを修正**：枠の基準点を SCS プレハブの後端（ドック側）へ合わせ前方へ伸ばす形（`0 ～ +15 m`）に改め、建物へめり込まず路面の白枠と一致するよう修正しました。
- **走行中の自車位置追従を高速化**：ルート線への 10 m 強制吸着を廃止して実車線位置をそのまま表示し、テレメトリ送信を 20 Hz → 60 Hz、カメラ補間遅延を `45 → 18 ms`、旋回追従の遅れも短縮しました。

### [en] English
- **Beta Preview (Fixed 7.5 m Bay Anchor Offset, True-Position Puck & 60 Hz Telemetry)**: Pre-release build for Beta-channel users (`westplay.dll` is unchanged; no plugin reinstall needed if already on `beta.2`).
- **Fixed 7.5 m Pickup/Delivery Bay Offset**: Anchored rendered bays at the SCS prefab rear (dock) point extending `0..+15 m` forward so green/red bays align cleanly with the in-game white markings instead of clipping into the dock wall.
- **Tighter Real-Time Driving Position**: Disabled forced 10 m lateral route snapping so the blue puck shows your true lane position, raised host telemetry forwarding from 20 Hz to 60 Hz, and lowered camera interpolation (`45 → 18 ms`) and heading damping latency.

## 2.8.0-beta.2 (2026-12-27)
### [zh-TW] 繁體中文
- **Beta 測試版（修正接貨／卸貨停車格讀取、地圖建置全面加速與伴生視窗地圖頁可摺疊區塊）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者；更新後請先透過伴生視窗重新安裝 `westplay.dll` 再啟動遊戲。
- **修正接貨拖車格與卸貨停車格未顯示問題**：改由遊戲獨立的 `g_economy` 全域指標直接串接 `player_u → current_job`（主副雙規則＋`.data` 反射表三重驗證），修正 `beta.1` 無法讀出接貨與卸貨格座標的問題。
- **準備地圖全面加速**：地圖建置程序（`westplay-maps.exe`）常駐啟用 `mimalloc` 記憶體配置器消除多執行緒鎖競爭；優化「加快準備地圖」改依當下可用記憶體動態決定安全並行區塊數（保留 20% 系統空間防 OOM），並針對地圖幾何與壓縮核心啟用高速最佳化。
- **伴生視窗「地圖」頁全區塊可摺疊**：將「地圖顯示與效能設定」、「測速系統」、「自訂語音包與即時試聽」與各遊戲設定檔地圖統一改為可點擊展開／收合的摺疊卡片，並於標題列即時顯示精簡狀態摘要。

### [zh-CN] 简体中文
- **Beta 测试版（修复接货／卸货停车格读取、地图构建全面加速与伴生窗口地图页可折叠区块）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户；更新后请先通过伴生窗口重新安装 `westplay.dll` 再启动游戏。
- **修复接货拖车格与卸货停车格未显示问题**：改为直接由游戏独立的 `g_economy` 全局指针串接 `player_u → current_job`（主副双规则＋`.data` 反射表三重验证），修复 `beta.1` 无法读出接货与卸货格坐标的问题。
- **准备地图全面加速**：地图构建进程（`westplay-maps.exe`）常驻启用 `mimalloc` 内存分配器消除多线程锁竞争；优化「加快准备地图」改为按当前可用内存动态决定安全并行区块数（保留 20% 系统空间防 OOM），并对地图几何与压缩核心启用高速优化。
- **伴生窗口「地图」页全区块可折叠**：将「地图显示与性能设置」、「测速系统」、「自定义语音包与即时试听」与各游戏存档地图统一改为可点击展开／收起的折叠卡片，并在标题栏实时显示精简状态摘要。

### [ja] 日本語
- **Beta 先行版（駐車枠読み取り修正・マップ構築高速化・コンパニオンマップ画面の折りたたみ対応）**：本版は「Beta 版アップデートを受け取る」を有効にしたユーザー向けの先行テスト版です。更新後はコンパニオンから `westplay.dll` を再導入してゲームを起動してください。
- **積込トレーラー枠・荷降ろし駐車枠が表示されない不具合を修正**：ゲーム独自の `g_economy` グローバルポインタから直接 `player_u → current_job` を辿る二重ルール＋`.data` リフレクション三重検証へ刷新し、`beta.1` で座標が取得できなかった問題を修正しました。
- **マップ準備を大幅高速化**：マップ生成プロセス（`westplay-maps.exe`）で常に `mimalloc` を有効化してヒープ競合を解消し、「マップ準備を高速化」は空きメモリに応じた動的安全並列数（システム用 20% を維持し OOM 防止）へ改善、さらにジオメトリ・圧縮処理を最高速最適化しました。
- **コンパニオン「マップ」画面の全セクションを折りたたみ可能に**：「マップ表示・パフォーマンス」「速度警報システム」「カスタム音声パック」「各ゲームのプロファイル一覧」をワンタップで開閉でき、閉じた状態でも要約ステータスを一目で確認できます。

### [en] English
- **Beta Preview (Fixed Pickup/Delivery Bay Reading, Faster Map Building & Collapsible Companion Map Sections)**: Pre-release build for Beta-channel users. After updating, reinstall `westplay.dll` in the Companion app before launching ETS2/ATS.
- **Fixed Pickup Trailer Bay & Delivery Parking Bay Detection**: Switched to resolving the dedicated `g_economy` global directly (`g_economy -> player_u -> current_job`) with dual `.text` cross-checks and `.data` Prism reflection verification, fixing the missing bays in `beta.1`.
- **Faster Map Preparation**: Always enables `mimalloc` in `westplay-maps.exe` to eliminate Windows heap lock contention, scales concurrent surface blocks dynamically from available free RAM (keeping a 20% safety floor against OOM), and enables `opt-level = 3` for map geometry and compression crates.
- **Collapsible Sections on Companion Map Page**: Made Map Display & Performance, Speed Alert System, Custom Voice Pack, and per-game Profile Maps collapsible with compact live status summaries.

## 2.8.0-beta.1 (2026-12-27)
### [zh-TW] 繁體中文
- **Beta 測試版（接貨／卸貨停車格顯示、測速獨立音量與音樂歌詞整合小卡）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者；更新後請先透過伴生視窗重新安裝 `westplay.dll` 插件再啟動遊戲。
- **任務接貨拖車格 🟢 ＋ 卸貨停車格 🔴 精準顯示**：
  - 接貨途中放大地圖時，於目標拖車位置精準繪製**綠色接貨拖車格框線與車頭方向箭頭**。
  - 運送途中抵達公司選擇停車難度（簡單／標準／困難）後，即時於地圖繪製所選的**紅色卸貨停車格框線與車頭方向箭頭**；選擇前維持原本公司紅旗不誤標。
  - 內建動態反射解析與完整安全防護，遇到不相容版本自動安全退回公司旗幟不影響遊戲穩定。
- **測速系統獨立音量滑桿**：於車機「設定 › 測速系統」與伴生視窗「地圖 › 測速系統」新增雙向同步的 `0%`–`100%` 獨立音量滑桿（預設 `80%`，保留原各語音與提示音比例；`0%` 時靜音但保留上方警告浮窗；拖曳滑桿不自動發聲，按試聽鈕才播報）。
- **音樂＋歌詞整合於同一張「正在播放」小卡**：移除獨立歌詞小卡，升級 `M` 尺寸為左右雙欄整合動態歌詞，確保關閉「正在播放：動態歌詞」設定後首頁完全隱藏歌詞。

### [zh-CN] 简体中文
- **Beta 测试版（接货／卸货停车格显示、测速独立音量与音乐歌词整合小卡）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户；更新后请先通过伴生窗口重新安装 `westplay.dll` 插件再启动游戏。
- **任务接货拖车格 🟢 ＋ 卸货停车格 🔴 精准显示**：
  - 接货途中放大地图时，在目标拖车位置精准绘制**绿色接货拖车格框线与车头方向箭头**。
  - 运送途中抵达公司选择停车难度（简单／标准／困难）后，实时在地图绘制所选的**红色卸货停车格框线与车头方向箭头**；选择前维持原有公司红旗不误标。
  - 内置动态反射解析与完整安全防护，遇到不兼容版本自动安全回退公司旗帜不影响游戏稳定。
- **测速系统独立音量滑块**：在车机「设置 › 测速系统」与伴生窗口「地图 › 测速系统」新增双向同步的 `0%`–`100%` 独立音量滑块（默认 `80%`，保留原有各语音与提示音比例；`0%` 时静音但保留顶部警告浮窗；拖动滑块不自动发声，按试听按钮才播报）。
- **音乐＋歌词整合于同一张「正在播放」小卡**：移除独立歌词小卡，升级 `M` 尺寸为左右双栏整合动态歌词，确保关闭「正在播放：动态歌词」设置后首页完全隐藏歌词。

### [ja] 日本語
- **Beta 先行版（積込／荷降ろし駐車枠表示・警報音独立ボリューム・再生中カード統合歌詞）**：本版は「Beta 版アップデートを受け取る」を有効にしたユーザー向けの先行テスト版です。更新後はコンパニオンから `westplay.dll` プラグインを再導入してからゲームを起動してください。
- **積込トレーラー枠 🟢 ＋ 荷降ろし駐車枠 🔴 のリアルタイム表示**：
  - 積込へ向かう間、高ズーム時にトレーラー位置へ**緑色の積込枠と車頭方向矢印**を正確に描画します。
  - 配送先で駐車難易度（イージー／スタンダード／ハード）を選ぶと、選択した位置へ**赤色の荷降ろし駐車枠と方向矢印**を即座に描画します（未選択時は従来どおり会社の赤旗を維持）。
  - 動的リフレクション解析と多重安全チェックを備え、非対応バージョンでも安全に会社フラッグへフォールバックします。
- **速度警報システム独立音量スライダー**：車載「設定 › オービス・速度警報システム」およびコンパニオン「マップ › 速度警報システム」に双方向同期の `0%`–`100%` 音量スライダーを追加（既定 `80%`、既存の音声・チャイム比率を維持、`0%` で無音・バナー表示維持、ドラッグ中は自動再生せずテストボタン押下時のみ試聴）。
- **音楽＋歌詞を「再生中」カード 1 枚へ統合**：独立歌詞ウィジェットを廃止し、`M` サイズを左右 2 カラム歌詞表示へ刷新。「再生中：同期歌詞」をオフにするとホーム画面の歌詞を確実に非表示にします。

### [en] English
- **Beta Preview (Pickup/Delivery Parking Bays, Independent Speed-Alert Volume & Unified Now Playing Lyrics)**: Pre-release build for users opted into the Beta update channel. After updating, reinstall the `westplay.dll` plugin in the Companion app before launching ETS2/ATS.
- **Live Pickup Trailer Bay 🟢 & Delivery Parking Bay 🔴 on the Map**:
  - While driving to pick up cargo, high-zoom map views render the exact **green pickup trailer bay outline with a forward nose arrow**.
  - While delivering, once you choose a parking difficulty (Easy / Medium / Hard) at the depot trigger, the map immediately draws the selected **red delivery parking bay outline and direction arrow** (staying on the standard red company flag before selection).
  - Built with dynamic reflection parsing and strict fail-safe memory guards so incompatible builds fall back safely to standard flags without crashing.
- **Independent Speed-Alert Volume Slider**: Added a synced `0%`–`100%` volume slider (default `80%`) in both cabin Settings › Speed Alert System and Companion Map › Speed Alert System—preserving existing relative voice/chime balance, muting audio at `0%` while keeping the top warning banner, and staying silent while dragging until you press Test.
- **Unified Now Playing + Live Lyrics Card**: Removed the standalone Lyrics widget and upgraded the `M` Now Playing card to a side-by-side layout with synced lyrics; turning off "Now Playing: Live Lyrics" now hides all dashboard lyrics cleanly.

## 2.7.6 (2026-12-27)
### [zh-TW] 繁體中文
- **地圖圖標直接點擊設為導航點 ＋ 搜尋分類捲動修正**：
  - 在地圖 App 中可直接點擊加油站、維修站、停車場、公司、旅館、渡輪等圖標，立即跳出地點卡片並一鍵「開始導航」或「新增中途點」（搭配藍色選取光圈標示）。
  - 修正進入「加油站」等分類頁面時捲動位置停在中間的問題（切換視圖一律自動回到最頂部），並將「尋找附近／沿途」移至搜尋首頁最上方，不必再捲過大量車庫。
- **隱藏道路探索顯示、導航體驗與路線規劃升級**：
  - 新增隱藏道路（Secret Roads）即時探索顯示（接近入口虛線揭露、駛過轉為琥珀色已探索路線並同步存檔），支援路線方向箭頭與道路分級繪製（主幹道不再被小路蓋過）。
  - 優化轉彎與圓環指引（圓環圖示中央直接顯示出口編號、提早切換下一路口並加快轉向跟隨）；路線規劃器升級自動避開禁卡車道路並套用各國／州卡車速限，同時放寬大型模組地圖邊界與加速地點搜尋。
- **覆蓋層防閃退、插件安裝與桌布縮圖優化**：
  - 強化 DirectX 掛鉤遞迴保護，避免與 TruckersMP、Discord／AMD 覆蓋層衝突爆棧；改善被覆蓋層鎖檔時的插件置換流程，並新增非 DirectX 11 渲染器提示與更精準的 TruckersMP 啟動器偵測。
  - 較大的自訂靜態桌布改於背景自動產生縮圖，提升桌布選單滑動流暢度。

### [zh-CN] 简体中文
- **地图图标直接点击设为导航点 ＋ 搜索分类滚动修复**：
  - 在地图 App 中可直接点击加油站、维修站、停车场、公司、旅馆、渡轮等图标，立即弹出地点卡片并一键「开始导航」或「添加途经点」（附蓝色选中光圈提示）。
  - 修复进入「加油站」等分类页面时滚动位置停在中间的问题（切换视图自动回到顶部），并将「查找附近／沿途」移至搜索首页最上方，无需再滚过大量车库。
- **隐藏道路探索显示、导航体验与路线规划升级**：
  - 新增隐藏道路（Secret Roads）实时探索显示（接近入口虚线提示、驶过转为琥珀色已探索路线并同步存档），支持路线方向箭头与道路分级绘制（主干道不再被小路遮盖）。
  - 优化转向与环岛指引（环岛图标中央直接显示出口编号、提前切换下一路口并加快转向跟随）；路线规划器升级自动避开禁货车道路并应用各国／州货车限速，同时放宽大型模组地图边界并加速地点搜索。
- **覆盖层防闪退、插件安装与壁纸缩略图优化**：
  - 强化 DirectX 挂钩递归保护，避免与 TruckersMP、Discord／AMD 覆盖层冲突崩溃；改善被覆盖层锁文件时的插件替换流程，并新增非 DirectX 11 渲染器提示与更精准的 TruckersMP 启动器检测。
  - 较大的自定义静态壁纸改为后台自动生成缩略图，提升壁纸列表滑动流畅度。

### [ja] 日本語
- **マップアイコンの直接タップで目的地設定 ＋ 検索カテゴリスクロール修正**：
  - マップアプリ上でガソリンスタンド・整備工場・駐車場・配送先・休憩所・フェリーなどのアイコンを直接タップし、カードからそのまま「ナビ開始」または「経由地を追加」できるようになりました（選択リング表示付き）。
  - 「ガソリンスタンド」などのカテゴリを開いた際にリスト途中へスクロールしたままになる不具合を修正（画面切替時に必ず先頭へ戻す）し、「周辺／ルート上を検索」をガレージ一覧より上に配置しました。
- **シークレットロード表示・案内精度・ルート探索を強化**：
  - シークレットロード（隠し道路）のリアルタイム発見表示に対応（入口付近で破線表示、走行後にアンバー実線化しセーブと同期）。ルート方向矢印と道路クラス順描画（幹線道路が細道に覆われない描画）を追加しました。
  - ラウンドアバウト中央に出口番号を表示し、交差点通過後の案内切替とカメラ追従を高速化。ルート探索はトラック進入禁止道路を回避し、国／州別トラック制限速度を反映するとともに、大型マップ Mod でのカメラ境界制限緩和・検索高速化を実施しました。
- **オーバーレイ衝突クラッシュ防止・プラグイン導入改善・壁紙サムネイル**：
  - TruckersMP や Discord／AMD オーバーレイとの DirectX フック再帰クラッシュを防ぐ保護を追加し、ファイルロック時のプラグイン差し替え、非 DX11 レンダラー検出、TruckersMP ランチャー判定精度を改善しました。
  - 大容量のカスタム静止画壁紙にバックグラウンドで軽量サムネイルを生成し、一覧スクロールを滑らかにしました。

### [en] English
- **Tap Map Icons Directly to Navigate + Search Category Scroll Fix**:
  - Tap fuel stations, service shops, rest stops, depots, hotels, ferries, and other map icons directly inside the Maps app to highlight the place and immediately open its navigation card (Go or Add stop).
  - Fixed category pages (such as Fuel) opening scrolled partway down by always resetting scroll position to the top on view changes, and moved Find nearby / Along route to the top of Search Home above owned garages.
- **Secret Roads Discovery, Turn Guidance & Truck-Aware Routing**:
  - Added live Secret Roads discovery on the map (dashed when approaching an entrance, amber solid once driven, synced with save progress), along with route direction arrows and road-class layer ordering so minor roads never paint over highways.
  - Added roundabout exit numbers inside maneuver icons, snappier junction transitions and camera bearing follow, truck-prohibited road avoidance and country/state truck speed limits in route planning, expanded camera bounds for large map mods, and chunked background search indexing.
- **Overlay Crash Protection, Locked-DLL Install & Wallpaper Thumbnails**:
  - Hardened DirectX hook chaining against TruckersMP / Discord / AMD overlay recursion crashes, added rename-aside plugin replacement when overlays lock `westplay.dll`, detected non-DirectX 11 renderers, and fixed TruckersMP Launcher detection after uninstall.
  - Automatically generates lightweight background thumbnails for large custom static wallpapers for smoother picker scrolling.

## 2.7.5 (2026-12-25)
### [zh-TW] 繁體中文
- **首頁儀表板動態歌詞（正在播放內嵌／分割歌詞＋獨立歌詞小卡）**：
  - 支援 Spotify、Apple Music 即時同步歌詞（點擊歌詞跳轉進度）與 YouTube Music 歌詞，並自動排除 YouTube 影片、Podcast 與廣告。
  - 「正在播放」小卡於 `S`／`M` 尺寸新增右上角歌詞切換鈕，放大至 `L`／`XL` 自動呈現封面控制與動態歌詞雙欄分割畫面；獨立「歌詞」小卡預設啟用，播歌時自動顯示於首頁空位。
- **無原生螢幕小車：中控冷氣出風口平板支架**：新增夾式出風口平板掛載（`toyac` 槽位，支援左右駕與自動傾角補償），涵蓋 ATS Road Trip 經典車款（Mustang、Crown Victoria、Charger、Viper 等）與具備出風口槽位的小車／卡車 MOD，螢幕比例自然不擋前擋視線。
- **Volvo 9700 DD 客艙乘客喇叭升級為 28 顆雙層陣列**：保留原車實測下層前排 5 顆座標並補齊下層後段與上層全段頭頂喇叭（共 28 顆），客艙環繞音場與 MAN Lion's Coach／Scania Touring 同級。

### [zh-CN] 简体中文
- **首页仪表板动态歌词（正在播放内嵌／分割歌词＋独立歌词小卡）**：
  - 支持 Spotify、Apple Music 实时同步歌词（点击歌词跳转进度）与 YouTube Music 歌词，并自动排除 YouTube 视频、播客与广告。
  - 「正在播放」小卡在 `S`／`M` 尺寸新增右上角歌词切换按钮，放大至 `L`／`XL` 自动呈现封面控制与动态歌词双栏分割画面；独立「歌词」小卡默认启用，播歌时自动显示于首页空位。
- **无原生屏幕小车：中控空调出风口平板支架**：新增夹式出风口平板挂载（`toyac` 槽位，支持左右舵与自动倾角补偿），覆盖 ATS Road Trip 经典车型（Mustang、Crown Victoria、Charger、Viper 等）与具备出风口槽位的小车／卡车 MOD，屏幕比例自然不遮挡前挡视线。
- **Volvo 9700 DD 客舱乘客喇叭升级为 28 颗双层阵列**：保留原车实测下层前排 5 颗坐标并补齐下层后段与上层全段头顶喇叭（共 28 颗），客舱环绕声场与 MAN Lion's Coach／Scania Touring 同级。

### [ja] 日本語
- **ダッシュボードのリアルタイム歌詞表示（再生中カード内表示／分割表示＋独立歌詞ウィジェット）**：
  - Spotify・Apple Music の同期歌詞（行タップでシーク対応）および YouTube Music 歌詞に対応し、YouTube 動画・ポッドキャスト・広告では自動的に非表示になります。
  - 再生中カードの `S`／`M` サイズに右上トグルを追加し、`L`／`XL` ではアートワーク操作＋スクロール歌詞の 2 ペイン分割表示を標準有効化；独立「歌詞」ウィジェットも既定で有効となり、空きスロットへ自動表示されます。
- **純正画面のない小型車向けエアコン吹き出し口タブレットマウント**：`toyac` スロット対応のクリップ式吹き出し口マウント（左右ハンドル・傾斜角自動補正対応）を追加し、ATS Road Trip のクラシックカー（Mustang、Crown Victoria、Charger、Viper 等）や対応 Mod 車でフロント視界を遮らず設置できます。
- **Volvo 9700 DD の客室スピーカーを 28 基の 2 階建て配列へ拡張**：実測の下階前方 5 基を保持しつつ下階後方と 2 階全長の天井スピーカーを補完（計 28 基）し、MAN Lion's Coach／Scania Touring と同等の客室音響を実現しました。

### [en] English
- **Dashboard Live Lyrics (Now Playing Inline/Split Lyrics + Standalone Lyrics Card)**:
  - Supports synced live lyrics with tap-to-seek for Spotify & Apple Music and lyrics for YouTube Music, automatically hidden for YouTube videos, podcasts, and ads.
  - Adds a quick lyrics toggle button to `S`/`M` Now Playing cards and defaults `L`/`XL` Now Playing cards to a two-pane cover + scrolling lyrics layout; enables the standalone Lyrics widget by default so it automatically appears in open dashboard space while music plays.
- **Air-Vent Center Console Tablet Mount for Screenless Cars**: Added a clip-on air-vent tablet mount (`toyac` slot, LHD/RHD with automatic vent pitch leveling) covering ATS Road Trip classic cars (Mustang, Crown Victoria, Charger, Viper, etc.) and vehicle mods without blocking the windshield.
- **Expanded Volvo 9700 DD Passenger Speakers to a 28-Unit Double-Deck Array**: Kept all 5 measured front lower-deck units and completed both lower-deck rear and full-length upper-deck overhead speaker rows (28 units total), matching MAN Lion's Coach and Scania Touring cabin acoustics.

## 2.7.4 (2026-12-21)
### [zh-TW] 繁體中文
- **徹底修復 Project Japan（日本地圖）道路與路口破圖**：支援標準檔尾 ZIP／`AEM!` 封包與地圖資產包（`prefab/`、`prefab2/`、`road_template/`）掛載，完整補回 `model1`／`model2` 內數百個日本橋樑、交流道與路口模型。
- **固定測速照相桿真實擷取與播報體驗優化**：
  - 修正原版與模組地圖固定測速照相桿（`ROAD_SIDE` 標誌物件）擷取，補齊 Project Japan（103 支）與歐美原版地圖（900+ 支）真實測速點。
  - 「即時超速提醒」預設改為關閉，且手動開啟時僅單次提醒、不再每 3.5 秒狂叫；切至車外視角或切換視窗時立即靜音不播報。
- **新增任務接貨綠旗 🟢 與卸貨紅旗 🔴**：接貨途中路線終點顯示綠色旗幟（並於遠方目標公司預覽卸貨紅旗），裝貨後自動切換為紅色卸貨旗幟，與歐卡原版地圖一致。

### [zh-CN] 简体中文
- **彻底修复 Project Japan（日本地图）道路与路口破图**：支持标准档尾 ZIP／`AEM!` 封包与地图资产包（`prefab/`、`prefab2/`、`road_template/`）挂载，完整补回 `model1`／`model2` 内数百个日本桥梁、立交与路口模型。
- **固定测速照相杆真实提取与播报体验优化**：
  - 修复原版与模组地图固定测速照相杆（`ROAD_SIDE` 标志物件）提取，补齐 Project Japan（103 支）与欧美原版地图（900+ 支）真实测速点。
  - 「实时超速提醒」默认改为关闭，且手动开启时仅单次提醒、不再每 3.5 秒循环提示；切至车外视角或切换窗口时立即静音不播报。
- **新增任务接货绿旗 🟢 与卸货红旗 🔴**：接货途中路线终点显示绿色旗帜（并在远方目标公司预览卸货红旗），装货后自动切换为红色卸货旗帜，与欧卡原版地图一致。

### [ja] 日本語
- **Project Japan マップの道路・交差点欠落を完全修正**：末尾 EOCD／`AEM!` 形式の ZIP アーカイブおよびマップアセットパック（`prefab/`・`prefab2/`・`road_template/`）の読み込みに対応し、`model1`／`model2` に含まれる数百の橋・インターチェンジ・交差点が正しく描画されるようになりました。
- **固定式オービスの実抽出と音声案内を改善**：
  - 路側標識（`ROAD_SIDE`）からの固定式オービス抽出を実装し、Project Japan（103 基）および公式マップ（900 基以上）の実オービス地点に対応しました。
  - 「速度超過警告」の既定値をオフに変更し、オン時でも 3.5 秒ごとの連続ビープを廃止；車外視点やゲーム非表示時は即座に無音化します。
- **積込（緑旗 🟢）・荷降ろし（赤旗 🔴）マーカーを追加**：積込へ向かう間は目的地を緑旗で表示し（最終荷降ろし先も赤旗でプレビュー）、積込完了後は赤旗へ自動切替します。

### [en] English
- **Fixed Missing Roads & Intersections on Project Japan**: Added tail-EOCD / `AEM!` ZIP archive support and map asset-pack detection (`prefab/`, `prefab2/`, `road_template/`), restoring hundreds of bridges, interchanges, and junctions from `model1` & `model2`.
- **Real Fixed Speed-Camera Extraction & Smarter Audio**:
  - Extracted real fixed speed-camera poles from `ROAD_SIDE` sign items across official and mod maps (103 cameras in Project Japan, 900+ in Europe).
  - Turned standalone overspeed alerts off by default, removed the 3.5 s nagging loop when enabled, and immediately muted radar voice/chimes in exterior camera views or when the game window is hidden.
- **ETS2/ATS-Style Job Flags (Green Pickup 🟢 & Red Drop-off 🔴)**: Route endpoints now display a green flag while driving to pick up cargo (with a red preview flag at the destination depot when unambiguous) and automatically switch to a red drop-off flag once loaded.

## 2.7.3 (2026-12-21)
### [zh-TW] 繁體中文
- **2.7.0 fix — 完整修復聖誕 Winterland（`event2023`）活動地圖顯示與導航（ETS2／ATS 雙支援）**：
  - 支援解析遊戲內外部活動地圖設定（`map/europe.external.sii`、`map/usa.external.sii` 指向之 `/map/event2023`），自動建置 Winterland 道路、建築、地點與圖磚（約數秒完成）。
  - 修復進入 Winterland 後未自動切換底圖、ATS 州別 DLC 過濾誤刪活動道路，以及雙遊戲共用活動地圖資料夾互相覆蓋的問題，並補齊活動地圖內路口轉向指引（Turn-by-Turn）與伴生視窗「地圖」頁狀態顯示。

### [zh-CN] 简体中文
- **2.7.0 fix — 完整修复圣诞 Winterland（`event2023`）活动地图显示与导航（ETS2／ATS 双支持）**：
  - 支持解析游戏内外部活动地图配置（`map/europe.external.sii`、`map/usa.external.sii` 指向的 `/map/event2023`），自动构建 Winterland 道路、建筑、地点与瓦片（仅需数秒）。
  - 修复进入 Winterland 后未自动切换底图、ATS 州别 DLC 过滤误删活动道路以及双游戏共用活动地图目录互相覆盖的问题，并补齐活动地图内路口转向指引（Turn-by-Turn）与伴生窗口「地图」页状态显示。

### [ja] 日本語
- **2.7.0 fix — クリスマス Winterland（`event2023`）イベントマップ表示＆ナビ案内を完全修正（ETS2／ATS 両対応）**：
  - ゲーム内の外部イベントマップ定義（`map/europe.external.sii`／`map/usa.external.sii` の `/map/event2023`）の自動検出とタイル生成に対応し、道路・建物・拠点・交差点ガイド（ターンバイターン案内）まで正常表示されるようになりました。
  - ATS での州 DLC フィルタ誤除外、ETS2／ATS 間のフォルダ競合、および構築完了直後の自動切替漏れを修正し、コンパニオンの「マップ」画面にも Winterland の状態を表示します。

### [en] English
- **2.7.0 fix — Fixed Christmas Winterland (`event2023`) Event Map Display & Turn-by-Turn Navigation (ETS2 & ATS)**:
  - Added detection and tile building for SCS external event maps referenced by `map/europe.external.sii` and `map/usa.external.sii` (`/map/event2023`), rendering all Winterland roads, buildings, depots, and live turn-by-turn junction guidance.
  - Fixed ATS DLC guard filtering on event maps, isolated ETS2/ATS event map folders, enabled live hot-reload when event maps finish building, and added Winterland status & rebuild rows to the Companion Map page.

## 2.7.2 (2026-12-21)
### [zh-TW] 繁體中文
- **2.7.1 fix — 安裝／掃描大量 MOD 大幅加速**：改為僅掃描玩家設定檔中實際啟用的 MOD 並加入材質快取與分類索引、消除重複掃描，將數百個 MOD 環境下的建置時間從數分鐘縮短至數秒內完成（同時確保 FM4／FM5 等車型即時完成寫入）。
- **2.7.1 fix — 提高 MarkPlay 模組掛載權重（相容 Improved Dashboard 等儀表板 MOD）**：將 `westplay.scs` 掛載優先權提升至 `1,000,000`，確保安裝 Improved Dashboard（如 MAN TGX 2020）時中控導航螢幕仍由 MarkPlay 穩定接管，同時保留玩家原有的儀表板改裝。

### [zh-CN] 简体中文
- **2.7.1 fix — 安装／扫描大量 MOD 大幅加速**：改为仅扫描玩家存档中实际启用的 MOD 并加入材质缓存与分类索引、消除重复扫描，将数百个 MOD 环境下的构建时间从数分钟缩短至数秒内完成（同时确保 FM4／FM5 等车型即时完成写入）。
- **2.7.1 fix — 提高 MarkPlay 模组挂载权重（兼容 Improved Dashboard 等仪表盘 MOD）**：将 `westplay.scs` 挂载优先级提升至 `1,000,000`，确保安装 Improved Dashboard（如 MAN TGX 2020）时中控导航屏幕仍由 MarkPlay 稳定接管，同时保留玩家原有的仪表盘改装。

### [ja] 日本語
- **2.7.1 fix — 大量 Mod 環境でのスキャン・構築を大幅高速化**：プロフィールで実際に有効化された Mod のみを対象にし、マテリアルキャッシュ・事前インデックス・重複スキャン排除により、数百個の Mod 環境でも数分から数秒へ短縮しました。
- **2.7.1 fix — Mod マウント優先度を引き上げ（Improved Dashboard 系 Mod との併用改善）**：`westplay.scs` のマウント優先度を `1,000,000` に引き上げ、MAN TGX 2020 の Improved Dashboard 等を導入していても純正メーター改変を維持したままセンター画面で MarkPlay が安定表示されるようにしました。

### [en] English
- **2.7.1 fix — Much Faster Mod Scanning on Large Mod Lists**: Scoped auto-discovery to mods actually active in your profiles with pre-indexed lookups, material caching, and single-pass reuse—cutting mod build time on 200+ mod setups from several minutes down to a few seconds.
- **2.7.1 fix — Higher MarkPlay Mod Mount Priority (Improved Dashboard Compatibility)**: Raised `westplay.scs` mount priority to `1,000,000` so MarkPlay's patched GPS screens reliably take priority over dashboard overhaul mods (such as Improved Dashboard on MAN TGX 2020) while preserving custom gauge clusters.

## 2.7.1 (2026-12-20)
### [zh-TW] 繁體中文
- **模組車與新車自動偵測全面修復與升級（支援 Volvo FM4／FM5 等拆包與配件螢幕）**：
  - 支援跨壓縮包解析（如 `DEF_Volvo_FM5.scs`＋`VolvoFM5.scs`）、內裝配件 GPS 螢幕掃描（如 `tablet_gps.pmd`）與整數磁磚偏移 UV 還原（修正 Volvo FM4／FMX 等模組車無法量測螢幕的問題）。
  - 新增全幅公版螢幕覆蓋層（`generic-full`）並自動將未設定解析度的公版螢幕升至 `1024×1024` 高畫質，全螢幕顯示無上下黑邊或原生導航露餡；同步修正專屬 GPS 腳本（如 Renault E-Tech T、Volvo 9700 等）自動偵測與 MOD 變動自動重編。
- **測速系統自訂語音包與伴生視窗即時同步**：
  - 車機內新增獨立「測速系統」設定子頁，伴生視窗「地圖」頁同步提供完整開關與即時試聽。
  - 新增自訂語音包管理（`Documents\WestPlay\voices\`），支援 8 個語音／提示音槽位一鍵匯入 `.mp3`／`.wav`／`.ogg`、移除還原與個別試聽，未自訂項目自動回退內建語音與警示音。

### [zh-CN] 简体中文
- **模组车与新车自动检测全面修复与升级（支持 Volvo FM4／FM5 等拆包与配件屏幕）**：
  - 支持跨压缩包解析（如 `DEF_Volvo_FM5.scs`＋`VolvoFM5.scs`）、内饰配件 GPS 屏幕扫描（如 `tablet_gps.pmd`）与整数瓦片偏移 UV 还原（修复 Volvo FM4／FMX 等模组车无法测量屏幕的问题）。
  - 新增全幅公版屏幕覆盖层（`generic-full`）并自动将未设定分辨率的公版屏幕升至 `1024×1024` 高清画质，全屏显示无上下黑边或原生导航漏出；同步修复专属 GPS 脚本（如 Renault E-Tech T、Volvo 9700 等）自动检测与 MOD 变动自动重编。
- **测速系统自定义语音包与伴生窗口实时同步**：
  - 车机内新增独立「测速系统」设置子页，伴生窗口「地图」页同步提供完整开关与实时试听。
  - 新增自定义语音包管理（`Documents\WestPlay\voices\`），支持 8 个语音／提示音槽位一键导入 `.mp3`／`.wav`／`.ogg`、移除还原与单独试听，未自定义项目自动回退内置语音与警示音。

### [ja] 日本語
- **Mod 車両・新車の自動検出を全面改善（Volvo FM4／FM5 等の分割 Mod・アクセサリー画面対応）**：
  - 定義ファイルと 3D モデルが別アーカイブに分かれた分割 Mod、内装アクセサリー上の GPS 画面（`tablet_gps.pmd` 等）、および UV タイルオフセットを持つ車両（Volvo FM4／FMX 等）の自動検出に対応しました。
  - 全面表示用ストック画面レイヤー（`generic-full`）と `1024×1024` 高解像度化を追加し、専用 GPS スクリプト（Renault E-Tech T・Volvo 9700 等）の検出漏れおよび Mod 追加時の自動再構築も修正しました。
- **速度警報カスタム音声パック＆コンパニオン設定同期**：
  - 車載設定に独立した「オービス・道路警報」サブページを追加し、コンパニオンの「マップ」画面とリアルタイム同期・試聴に対応しました。
  - `Documents\WestPlay\voices\` の 8 スロットに対して `.mp3`／`.wav`／`.ogg` のインポート・削除・個別試聴が可能になりました（未設定スロットは内蔵音声／警報音へ自動フォールバック）。

### [en] English
- **Overhauled Vehicle Auto-Discovery (Volvo FM4 / FM5, Split-Archive Mods & Accessory Screens)**:
  - Added cross-archive asset resolution for split mods (e.g. `DEF_Volvo_FM5.scs` + `VolvoFM5.scs`), interior accessory GPS screen scanning (e.g. `tablet_gps.pmd`), and integer-tiled UV unwrapping (fixing Volvo FM4 / FMX and similar mod trucks).
  - Added full-canvas stock GPS overlay (`generic-full`) with automatic `1024×1024` sharp resolution upgrades for widescreen `ui/gps.sii` displays, fixed dedicated `id: 100` script discovery (e.g. Renault E-Tech T, Volvo 9700), and enabled automatic mod rebuilds when installed mods change.
- **Custom Speed-Alert Voice Packs & Live Companion Sync**:
  - Moved speed-alert settings to a dedicated in-cabin Settings sub-page with live two-way sync and test playback in the Companion Map page.
  - Added an 8-slot custom voice/chime manager (`Documents\WestPlay\voices\`) supporting `.mp3` / `.wav` / `.ogg` import, per-slot preview, and seamless fallback to built-in speech and chimes.

## 2.7.0 (2026-12-20)
### [zh-TW] 繁體中文
- **測速系統與道路預警（多語語音＋即時合成警示音）**：
  - 自動從原版與模組地圖擷取固定測速照相點、地磅站、收費站與邊境檢查站，行駛時沿車頭方向掃描前方路段。
  - 接近目標或超速時於車機頂部彈出預警倒數浮窗（距離倒數、限速圓標、即時車速與超速紅框脈衝），並內建 Web Audio 叮咚／急促逼逼／解除提示音與多語系語音播報。
  - 於車機「設定 › 儀表板」提供完整開關（測速照相／地磅／收費站／邊境／即時超速）、預警距離（300m／500m／800m）、超速容許值（+0／+5／+10 km/h）與提醒模式（語音＋警示音／僅警示音／僅視覺）。
- **活動限定獨立地圖（Winterland／萬聖節等）支援**：自動偵測並建置遊戲內附的獨立活動地圖（如聖誕節 Winterland、萬聖節 Brackenreach 等 `.mbd`），進入活動傳送門後動態切換對應地圖圖磚，離開後自動切回主地圖。
- **日本地圖（Project Japan）海陸多邊形與圖磚破圖修正**：修正凹多邊形海岸線與海灣孔洞在圖磚裁切時產生自交毛刺或整格孔洞殘留導致的方塊狀藍水覆蓋陸地問題，並修正海陸封閉邊界溢格。

### [zh-CN] 简体中文
- **测速系统与道路预警（多语语音＋实时合成警示音）**：
  - 自动从原版与模组地图提取固定测速照相点、地磅站、收费站与边境检查站，行驶时沿车头方向扫描前方路段。
  - 接近目标或超速时在车机顶部弹出预警倒数浮窗（距离倒数、限速圆标、实时车速与超速红框脉冲），并内置 Web Audio 叮咚／急促滴滴／解除提示音与多语系语音播报。
  - 在车机「设置 › 仪表板」提供完整开关（测速照相／地磅／收费站／边境／实时超速）、预警距离（300m／500m／800m）、超速容许值（+0／+5／+10 km/h）与提醒模式（语音＋警示音／仅警示音／仅视觉）。
- **活动限定独立地图（Winterland／万圣节等）支持**：自动检测并构建游戏内附的独立活动地图（如圣诞节 Winterland、万圣节 Brackenreach 等 `.mbd`），进入活动传送门后动态切换对应地图瓦片，离开后自动切回主地图。
- **日本地图（Project Japan）海陆多边形与瓦片破图修复**：修复凹多边形海岸线与海湾孔洞在瓦片裁切时产生自交毛刺或整格孔洞残留导致的方块状蓝水覆盖陆地问题，并修复海陆封闭边界溢格。

### [ja] 日本語
- **オービス・道路警報システム（多言語音声＋合成警報音）**：
  - 公式マップおよび Mod マップから固定式オービス・計量所・料金所・国境検問を自動抽出し、進行方向前方をリアルタイムスキャンします。
  - 接近時や速度超過時に画面上部へカウントダウンバナー（残距離・制限速度標識・現在速度・超過赤枠点滅）を表示し、Web Audio 合成警報音（接近チャイム／超過ビープ／通過解除音）と多言語音声案内を行います。
  - 車載「設定 › ダッシュボード」で種別ごとのオン／オフ、警報距離（300m／500m／800m）、許容超過（+0／+5／+10 km/h）、通知モード（音声＋警報音／警報音のみ／画面のみ）を設定可能です。
- **イベント限定独立マップ（Winterland／ハロウィン等）対応**：ゲーム内のイベント用 `.mbd` マップ（Winterland・Brackenreach 等）を自動検出・生成し、ポータル進入時に自動でイベントマップへ切り替えます。
- **日本マップ（Project Japan）海陸ポリゴン・タイル描画崩れを修正**：凹形状の海岸線や湾の穴がタイル境界でクリップされる際の自己交差・全タイル穴残りによる四角い青水被りを解消し、海陸シールの 1 セル超過も修正しました。

### [en] English
- **Speed-Camera & Road Warning System (Multi-Language Voice + Synthesized Chimes)**:
  - Automatically extracts fixed speed cameras, weigh stations, toll gates, and border crossings from base and mod maps and scans ahead along your driving corridor.
  - Displays a top floating countdown banner (remaining distance, speed limit sign, live speed, and pulsing red overspeed alert) with synthesized Web Audio chimes (approach ding-dong, escalating overspeed beep, pass-clear chime) and Web Speech multi-language voice announcements.
  - Configurable in cabin Settings › Dashboard: individual hazard toggles, alert distance (300m / 500m / 800m), overspeed tolerance (+0 / +5 / +10 km/h), and mode (Voice + Chime / Chime Only / Visual Only).
- **Standalone Event Map Support (Winterland / Halloween)**: Automatically detects and builds bundled standalone event `.mbd` maps (such as Christmas Winterland and Halloween Brackenreach) and switches map tiles dynamically when entering or leaving an event area.
- **Project Japan Sea/Land Polygon & Tile Clipping Fix**: Fixed square blue sea glitches covering land on complex coastal mod maps by eliminating tile-filling hole rings, border foldback spikes, pinched concave lobes, and the off-by-one seal-growth breach.

## 2.6.0 (2026-12-20)
### [zh-TW] 繁體中文
- **歐卡／美卡大量新增原廠中控螢幕支援（含倒車顯影保護）**：
  - **歐卡（ETS2）**：新增 **MAN TGX (2020)** 與 **Isuzu GIGA** 原廠螢幕支援。
  - **美卡（ATS）卡車**：新增 **Volvo VNL (2025 / 2018)**、**Volvo VNR Electric**、**Kenworth T680 (2022)**、**Freightliner Cascadia (2019 ICC5 / 2024 數位儀表)**、**Western Star 57X / 49X**、**Mack Anthem / Pinnacle** 與 **Peterbilt 579** 原廠螢幕直出支援。
  - **美卡 Road Trip DLC 小車**：支援 **2023 Ford F-150**、**2024 Ford Bronco**、**2023 Dodge Challenger SRT** 與 **2025 Ram 1500（直立式大螢幕）**原廠中控螢幕並保留倒車影像；**Crown Victoria**、**Mustang**、**Charger**、**Viper GTS** 支援車內平板掛載。
- **新遊戲／DLC／Mod 車輛自動偵測（Auto-Discovery）**：建置模組時自動掃描所有 `def/vehicle/{truck,bus,car}/*` 並量測 `.pmd`／`.pmg` 原廠螢幕尺寸與比例，自動接管新車款中控螢幕或於無螢幕車款自動掛載平板與預設空間音場。
- **中控 DIN 與通用前擋吸盤平板支架**：新增 `din_casel`／`din_caser` 懸浮中控支架與 `set_lglass` 前擋吸盤支架，修正支架破圖與擺放角度，讓無中控紅點的小車與模組車也能穩固安裝平板。
- **美卡多聲道空間音響系統**：新增美卡長頭大臥鋪 12 聲道環繞音場與美卡小車／皮卡 8 聲道音場，並修正無 `cab_mark` 模組車轉頭看窗外時聲音變悶的問題。
- **地圖最大縮放提升與彎道導航線對齊**：將地圖最大縮放等級提高至 `21.0`，並修正彎道導航藍線貼合真實路面弧長與端點銜接；安裝非地圖 DLC／MOD 不再觸發整張地圖重製。
- **Apple Music 全面強化與遊戲關閉後自動退出**：修正 Apple Music 佇列起播、直播電台暫停、Apple Music Select 精選電台與無訂閱 90 秒試聽無聲問題；伴生視窗「設定」新增「遊戲關閉後自動退出」節省記憶體。

### [zh-CN] 简体中文
- **欧卡／美卡大量新增原厂中控屏幕支持（含倒车影像保护）**：
  - **欧卡（ETS2）**：新增 **MAN TGX (2020)** 与 **Isuzu GIGA** 原厂屏幕支持。
  - **美卡（ATS）卡车**：新增 **Volvo VNL (2025 / 2018)**、**Volvo VNR Electric**、**Kenworth T680 (2022)**、**Freightliner Cascadia (2019 ICC5 / 2024 数字仪表)**、**Western Star 57X / 49X**、**Mack Anthem / Pinnacle** 与 **Peterbilt 579** 原厂屏幕直出支持。
  - **美卡 Road Trip DLC 小车**：支持 **2023 Ford F-150**、**2024 Ford Bronco**、**2023 Dodge Challenger SRT** 与 **2025 Ram 1500（竖屏大屏）**原厂中控屏幕并保留倒车影像；**Crown Victoria**、**Mustang**、**Charger**、**Viper GTS** 支持车内平板挂载。
- **新游戏／DLC／Mod 车辆自动检测（Auto-Discovery）**：构建模组时自动扫描所有 `def/vehicle/{truck,bus,car}/*` 并测量 `.pmd`／`.pmg` 原厂屏幕尺寸与比例，自动接管新车型中控屏幕或在无屏幕车型自动挂载平板与默认空间音场。
- **中控 DIN 与通用前挡吸盘平板支架**：新增 `din_casel`／`din_caser` 悬浮中控支架与 `set_lglass` 前挡吸盘支架，修复支架破图与摆放角度，让无中控红点的小车与模组车也能稳固安装平板。
- **美卡多声道空间音响系统**：新增美卡长头大卧铺 12 声道环绕音场与美卡小车／皮卡 8 声道音场，并修复无 `cab_mark` 模组车转头看窗外时声音变闷的问题。
- **地图最大缩放提升与弯道导航线对齐**：将地图最大缩放等级提高至 `21.0`，并修正弯道导航蓝线贴合真实路面弧长与端点衔接；安装非地图 DLC／MOD 不再触发整张地图重制。
- **Apple Music 全面强化与游戏关闭后自动退出**：修复 Apple Music 队列起播、直播电台暂停、Apple Music Select 精选电台与无订阅 90 秒试听无声问题；伴生窗口「设置」新增「游戏关闭后自动退出」节省内存。

### [ja] 日本語
- **ETS2／ATS 純正センターディスプレイを大幅拡充（バックカメラ保護対応）**：
  - **ETS2**：**MAN TGX (2020)**・**Isuzu GIGA** の純正ナビ画面に対応しました。
  - **ATS トラック**：**Volvo VNL (2025 / 2018)**、**Volvo VNR Electric**、**Kenworth T680 (2022)**、**Freightliner Cascadia (2019 ICC5 / 2024 デジタル)**、**Western Star 57X / 49X**、**Mack Anthem / Pinnacle**、**Peterbilt 579** の純正画面にネイティブ対応しました。
  - **ATS Road Trip DLC 小型車**：**2023 Ford F-150**・**2024 Ford Bronco**・**2023 Dodge Challenger SRT**・**2025 Ram 1500（縦型画面）**の純正画面に対応（バックカメラ表示維持）。**Crown Victoria**・**Mustang**・**Charger**・**Viper GTS** は車内タブレットマウントで利用できます。
- **新規 DLC／Mod 車両の自動検出（Auto-Discovery）**：Mod 生成時に `def/vehicle/{truck,bus,car}/*` と `.pmd`／`.pmg` 画面比率を自動解析し、未登録車両の純正画面やタブレット・標準空間音響を自動適用します。
- **DIN ＆フロントガラス吸盤マウント**：`din_casel`／`din_caser` 用コンパクト浮遊マウントと `set_lglass` 吸盤マウントを追加し、位置調整と貫通クリップを解消しました。
- **ATS 多チャンネル空間音響システム**：北米スリーパーキャブ向け 12 スピーカーおよび小型車／ピックアップ向け 8 スピーカー空間音響を追加し、`cab_mark` のない Mod 車で首振り時に音がこもる不具合を修正しました。
- **地図の最大ズーム引き上げ＆カーブ経路線の整列**：最大ズーム上限を `21.0` に拡大し、カーブ区間のナビ経路線を路面形状に正確に沿うよう改善。非マップ DLC／Mod 追加時の不要な地図再生成も抑止しました。
- **Apple Music 再生・ラジオ・試聴の修正＆ゲーム終了後の自動終了**：Apple Music のキュー再生、ライブ放送の一時停止、Apple Music Select ラジオおよび 90 秒プレビュー無音を修正。コンパニオン設定に「ゲーム終了後に自動終了」を追加しました。

### [en] English
- **Expanded ETS2 & ATS Factory Infotainment Screens (with Parking Camera Preservation)**:
  - **ETS2**: Added native screen support for **MAN TGX (2020)** and **Isuzu GIGA**.
  - **ATS Trucks**: Added native screen takeover for **Volvo VNL (2025 / 2018)**, **Volvo VNR Electric**, **Kenworth T680 (2022)**, **Freightliner Cascadia (2019 ICC5 / 2024 digital dash)**, **Western Star 57X / 49X**, **Mack Anthem / Pinnacle**, and **Peterbilt 579**.
  - **ATS Road Trip DLC Cars**: Added native infotainment screen support (preserving parking cameras) for **2023 Ford F-150**, **2024 Ford Bronco**, **2023 Dodge Challenger SRT**, and **2025 Ram 1500 (portrait)**, plus tablet mounts for **Crown Victoria**, **Mustang**, **Charger**, and **Viper GTS**.
- **Auto-Discovery for New Game / DLC / Mod Vehicles**: Automatically scans `def/vehicle/{truck,bus,car}/*` and measures `.pmd`/`.pmg` screen dimensions and UV crops during mod build to support new factory screens, or automatically mounts the WestPlay tablet and default cabin speakers when no factory screen is present.
- **Center-Console DIN & Windshield Suction Tablet Mounts**: Added `din_casel`/`din_caser` floating mounts and `set_lglass` suction mounts with refined positioning and zero glass clipping.
- **ATS Multi-Channel Cabin Audio**: Added a 12-speaker American sleeper-cab spatial audio layout and an 8-speaker compact car/pickup layout, and fixed unmarked mod trucks muffling audio when turning the head away from the tablet.
- **Higher Map Max Zoom & Curved Route Line Alignment**: Raised map `maxZoom` to `21.0`, aligned curved road navigation lines with the actual road surface arc length, and stopped non-map DLCs/mods from triggering unnecessary full map rebuilds.
- **Apple Music Fixes & Auto-Exit After Game Closes**: Fixed Apple Music queue playback, live radio pausing, Apple Music Select curated stations, and silent 90-second previews; added optional "Auto-exit after game closes" in Companion Settings.

## 2.6.0-beta.7 (2026-12-19)
### [zh-TW] 繁體中文
- **Beta 測試版（地圖最大縮放提升與 Apple Music 試聽有聲修正）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者。
- **地圖最大比例尺上限調大**：將導航／地圖最大縮放等級由 `19.5` 提升至 `21.0`（跟隨偏移上限由 `+2` 提升至 `+3.5`），在市區路口、交流道與停車時可放大看清更多細節。
- **修正 Apple Music 無訂閱試聽沒有聲音**：偵測跨網域且未帶 CORS 的試聽串流時自動繞過 Web Audio 靜音限制，讓 90 秒試聽也能正常出聲，並補強電台網頁備援按鈕的 Shadow DOM 搜尋。
- **補齊 4 款美卡原廠螢幕支援**：為 Western Star 49X、Mack Anthem、Mack Pinnacle 與 Peterbilt 579 補上公版螢幕比例裁切與車機支援。

### [zh-CN] 简体中文
- **Beta 测试版（地图最大缩放提升与 Apple Music 试听有声修复）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户。
- **地图最大比例尺上限调大**：将导航／地图最大缩放等级由 `19.5` 提升至 `21.0`（跟随偏移上限由 `+2` 提升至 `+3.5`），在市区路口、立交桥与停车时可放大看清更多细节。
- **修复 Apple Music 无订阅试听没有声音**：检测跨域且未带 CORS 的试听流时自动绕过 Web Audio 静音限制，让 90 秒试听也能正常出声，并补强电台网页备用按钮的 Shadow DOM 查找。
- **补齐 4 款美卡原厂屏幕支持**：为 Western Star 49X、Mack Anthem、Mack Pinnacle 与 Peterbilt 579 补上公版屏幕比例裁切与车机支持。

### [ja] 日本語
- **Beta 先行版（地図の最大ズーム引き上げ・Apple Music 試聴無音の修正）**：本リリースは Beta 先行版です。「Beta 版アップデートを受け取る」をオンにしているユーザーのみに配信されます。
- **地図の最大拡大スケールを引き上げ**：最大ズームレベルを `19.5` から `21.0` へ（追従オフセット上限を `+2` から `+3.5` へ）拡大し、交差点や車庫入れ時の視認性を向上しました。
- **Apple Music 試聴再生で音が出ない不具合を修正**：CORS なしのクロスオリジン試聴ストリームを検知した場合に Web Audio のミュート制限を回避し、90 秒プレビューでも音声が再生されるようにしました。あわせてラジオ Web フォールバックの Shadow DOM ボタン検出も補強しました。
- **ATS 4 車種の純正ディスプレイを追加**：Western Star 49X、Mack Anthem、Mack Pinnacle、Peterbilt 579 の汎用ナビ画面クロップと車機対応を追加しました。

### [en] English
- **Beta Preview (Higher Map Max Zoom & Apple Music Preview Audio Fix)**: This is a Beta pre-release delivered only to users who opted in to "Receive Beta updates".
- **Increased Map Max Zoom Scale**: Raised the map `maxZoom` from `19.5` to `21.0` (and follow zoom offset cap from `+2` to `+3.5`) for closer detail at junctions and parking spots.
- **Fixed Silent Apple Music Previews**: Cross-origin media streams without CORS (such as 90-second previews) now bypass Web Audio capture so Chromium/WebView2 no longer mutes playback, and station web fallback now pierces Shadow DOM for play buttons.
- **Added 4 ATS Stock-Screen Trucks**: Added display aspect crops and MarkPlay support for Western Star 49X, Mack Anthem, Mack Pinnacle, and Peterbilt 579.

## 2.6.0-beta.6 (2026-12-18)
### [zh-TW] 繁體中文
- **Beta 測試版（ATS Dodge / Ram Road Trip DLC 車款支援）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者。
- **新增 Dodge / Ram Road Trip DLC 四款車型**：
  - **Dodge Challenger SRT (2023)** 與 **Ram 1500 (2025)**（直立式螢幕）：支援原廠中控螢幕顯示 MarkPlay（含倒車影像自動讓位）。
  - **Dodge Charger (1970)** 與 **Dodge Viper GTS (2002)**：支援透過車內平板掛點使用 MarkPlay。

### [zh-CN] 简体中文
- **Beta 测试版（ATS Dodge / Ram Road Trip DLC 车型支持）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户。
- **新增 Dodge / Ram Road Trip DLC 四款车型**：
  - **Dodge Challenger SRT (2023)** 与 **Ram 1500 (2025)**（竖屏）：支持原厂中控屏幕显示 MarkPlay（含倒车影像自动让位）。
  - **Dodge Charger (1970)** 与 **Dodge Viper GTS (2002)**：支持通过车内平板支架使用 MarkPlay。

### [ja] 日本語
- **Beta 先行版（ATS Dodge / Ram Road Trip DLC 車種対応）**：本リリースは Beta 先行版です。「Beta 版アップデートを受け取る」をオンにしているユーザーのみに配信されます。
- **Dodge / Ram Road Trip DLC の 4 車種を追加**：
  - **Dodge Challenger SRT (2023)**・**Ram 1500 (2025)**（縦型ディスプレイ）：純正センターディスプレイでの MarkPlay 表示に対応（バックカメラ自動切り替え維持）。
  - **Dodge Charger (1970)**・**Dodge Viper GTS (2002)**：車内タブレットマウントでの MarkPlay 利用に対応。

### [en] English
- **Beta Preview (ATS Dodge / Ram Road Trip DLC Support)**: This is a Beta pre-release delivered only to users who opted in to "Receive Beta updates".
- **Added 4 Dodge / Ram Road Trip DLC Vehicles**:
  - **Dodge Challenger SRT (2023)** & **Ram 1500 (2025)** (portrait display): Native in-cabin infotainment screen support with parking camera preservation.
  - **Dodge Charger (1970)** & **Dodge Viper GTS (2002)**: Supported via the in-cabin WestPlay tablet mount.

## 2.6.0-beta.5 (2026-12-18)
### [zh-TW] 繁體中文
- **Beta 測試版（Apple Music Select 精選／類型電台相容修正）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者。
- **修正 Apple Music Select 類型電台無法播放的問題**：當 MusicKit 直接起播電台被回傳訂閱錯誤時，改由隱藏 WebView 直接開啟該電台的官方網頁並觸發原生播放按鈕，讓 iCloud+ Apple Music Select 方案也能正常收聽各類型電台。

### [zh-CN] 简体中文
- **Beta 测试版（Apple Music Select 精选／类型电台兼容修复）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户。
- **修复 Apple Music Select 类型电台无法播放的问题**：当 MusicKit 直接起播电台被返回订阅错误时，改由隐藏 WebView 直接打开该电台的官方网页并触发原生播放按钮，让 iCloud+ Apple Music Select 方案也能正常收听各类型电台。

### [ja] 日本語
- **Beta 先行版（Apple Music Select ジャンル別ラジオ対応修正）**：本リリースは Beta 先行版です。「Beta 版アップデートを受け取る」をオンにしているユーザーのみに配信されます。
- **Apple Music Select で一部ラジオ局が再生できない不具合を修正**：MusicKit からの直接再生がサブスクリプションエラーで拒否された場合、隠し WebView 内で該当ステーションの公式ページを開きネイティブ再生ボタンから起動するようフォールバックを追加しました。

### [en] English
- **Beta Preview (Apple Music Select Curated/Genre Station Fix)**: This is a Beta pre-release delivered only to users who opted in to "Receive Beta updates".
- **Fixed Apple Music Select Genre/Curated Stations Failing to Play**: When direct MusicKit station playback rejects with `SUBSCRIPTION_ERROR`, the hidden WebView now automatically opens the station's official `music.apple.com` page and triggers its native Play button so iCloud+ Apple Music Select accounts can play curated and genre stations seamlessly.

## 2.6.0-beta.4 (2026-12-18)
### [zh-TW] 繁體中文
- **Beta 測試版（Apple Music 直播電台暫停修正）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者。
- **修正 Apple Music 直播電台無法暫停／停不下來的問題**：針對直播電台（Live Radio）於按暫停、遊戲暫停或熄火時自動改以 `stop()` 並停止音訊元素，再次按下播放時則自動重新連線原電台。

### [zh-CN] 简体中文
- **Beta 测试版（Apple Music 直播电台暂停修复）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户。
- **修复 Apple Music 直播电台无法暂停／停不下来的问题**：针对直播电台（Live Radio）在按暂停、游戏暂停或熄火时自动改用 `stop()` 并停止音频元素，再次按下播放时自动重新连接原电台。

### [ja] 日本語
- **Beta 先行版（Apple Music ライブラジオ停止修正）**：本リリースは Beta 先行版です。「Beta 版アップデートを受け取る」をオンにしているユーザーのみに配信されます。
- **Apple Music ライブラジオが一時停止できない不具合を修正**：ライブ放送の停止・一時停止・エンジン停止時に `stop()` と音声要素の停止を実行するようにし、再開時は元のステーションへ自動再接続するようにしました。

### [en] English
- **Beta Preview (Apple Music Live Radio Pause Fix)**: This is a Beta pre-release delivered only to users who opted in to "Receive Beta updates".
- **Fixed Apple Music Live Radio Unable to Pause/Stop**: Live radio streams now invoke `stop()` and pause active audio elements when paused (including game pause or engine off), and automatically reconnect the active station when resuming playback.

## 2.6.0-beta.3 (2026-12-17)
### [zh-TW] 繁體中文
- **Beta 測試版（Apple Music 電台與登入修正）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者。
- **Apple Music 電台播放修正（支援 Apple Music Select／直播電台）**：播放電台時不再附帶歌曲佇列專用的 `startWith` 與隨機模式設定，並在起播失敗時自動改以 `startPlaying: true` 重試，同時於日誌補齊安全狀態診斷標記。
- **Apple Music 登入視窗授權寫入緩衝**：偵測到登入完成後稍候 1.5 秒再關閉視窗，避免 Apple 網頁版尚未完成 Cookie 與訂閱／Apple Music Select 權限同步即被關閉。

### [zh-CN] 简体中文
- **Beta 测试版（Apple Music 电台与登录修复）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户。
- **Apple Music 电台播放修复（支持 Apple Music Select／直播电台）**：播放电台时不再附带歌曲队列专用的 `startWith` 与随机模式设置，并在起播失败时自动改以 `startPlaying: true` 重试，同时在日志补齐安全状态诊断标记。
- **Apple Music 登录窗口授权写入缓冲**：检测到登录完成后稍候 1.5 秒再关闭窗口，避免 Apple 网页版尚未完成 Cookie 与订阅／Apple Music Select 权限同步即被关闭。

### [ja] 日本語
- **Beta 先行版（Apple Music ラジオ＆サインイン修正）**：本リリースは Beta 先行版です。「Beta 版アップデートを受け取る」をオンにしているユーザーのみに配信されます。
- **Apple Music ラジオ再生の修正（Apple Music Select／ライブステーション対応）**：ステーション再生時に曲キュー用の `startWith` やシャッフル切替を送らないようにし、再生開始エラー時は `startPlaying: true` での再試行と安全な診断ログ出力を追加しました。
- **Apple Music サインイン完了時の待機処理**：サインイン検出後 1.5 秒待機してからウィンドウを閉じるようにし、Cookie およびサブスクリプション／Apple Music Select 権限の保存前に閉じられるのを防ぎます。

### [en] English
- **Beta Preview (Apple Music Radio & Sign-In Fixes)**: This is a Beta pre-release delivered only to users who opted in to "Receive Beta updates".
- **Apple Music Radio Station Playback Fix (Apple Music Select & Live Stations)**: Stopped passing song-queue `startWith` and toggling `shuffleMode` when playing radio stations, added `startPlaying: true` fallback retry on playback rejection, and added safe diagnostic state tags to playback logs.
- **Apple Music Sign-In Entitlement Settle Window**: Added a 1.5 s settle wait after MusicKit reports authorized so Apple's web player finishes persisting cookies and subscription / Apple Music Select entitlements before closing the sign-in window.

## 2.6.0-beta.2 (2026-12-17)
### [zh-TW] 繁體中文
- **Beta 測試版（原廠螢幕與支架修正）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者。
- **美卡（ATS）原廠中控大螢幕直出支援（含福特小車倒車顯影保留）**：新增直接接管 **Volvo VNL (2025)**、**Volvo VNL (2018)**、**Volvo VNR Electric**（同步升級為 1024×512 高解析）、**Kenworth T680 (2022)**、**Freightliner Cascadia (2019 ICC5 / 2024 數位儀表)**、**Western Star 57X**，以及 Road Trip DLC **2023 Ford F-150** 與 **2024 Ford Bronco** 的原廠中控大螢幕，並完整保留 F-150 雙視角與 Bronco 倒車顯影畫面。
- **歐卡（ETS2）Isuzu GIGA 原廠 2-DIN 中控螢幕支援**：直接接管 Isuzu GIGA（`isuzu.giga`）內裝 2-DIN 中控導航螢幕，並依真實 1.53:1 螢幕比例精準裁切排版，免再外掛平板即可直接顯示 MarkPlay。
- **平板支架破圖與位置修正**：於 DIN 中控支架與 `set_lglass` 前擋吸盤支架後方加入墊塊，徹底消除螢幕中央的銀色小三角破圖；右駕／左駕 DIN 懸浮支架往駕駛側與上方微調（改善 Fuso／GIGA 觀看角度）；`set_lglass` 前擋吸盤改為向上抬升並往座艙內側收進，解決平板下緣插進儀表台與碰觸 A 柱的問題。
- **Apple Music 播放穩定性與防重載修正**：將佇列建立與起播拆開處理並加入曲目清單備援重試與進度條推進保底，修正停在音樂頁時每 180 秒閒置強制重載循環，並於日誌補齊起播錯誤代碼以便排查。

### [zh-CN] 简体中文
- **Beta 测试版（原厂屏幕与支架修复）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户。
- **美卡（ATS）原厂中控大屏直出支持（含福特小车倒车影像保留）**：新增直接接管 **Volvo VNL (2025)**、**Volvo VNL (2018)**、**Volvo VNR Electric**（同步升级为 1024×512 高解析）、**Kenworth T680 (2022)**、**Freightliner Cascadia (2019 ICC5 / 2024 数字仪表)**、**Western Star 57X**，以及 Road Trip DLC **2023 Ford F-150** 与 **2024 Ford Bronco** 的原厂中控大屏，并完整保留 F-150 双视角与 Bronco 倒车影像画面。
- **欧卡（ETS2）Isuzu GIGA 原厂 2-DIN 中控屏幕支持**：直接接管 Isuzu GIGA（`isuzu.giga`）内饰 2-DIN 中控导航屏幕，并按真实 1.53:1 屏幕比例精准裁切排版，免再外挂平板即可直接显示 MarkPlay。
- **平板支架破图与位置修复**：在 DIN 中控支架与 `set_lglass` 前挡吸盘支架后方加入垫块，彻底消除屏幕中央的银色小三角破图；右舵／左舵 DIN 悬浮支架往驾驶侧与上方微调（改善 Fuso／GIGA 观看角度）；`set_lglass` 前挡吸盘改为向上抬升并往座舱内侧收进，解决平板下缘插进仪表台与碰触 A 柱的问题。
- **Apple Music 播放稳定性与防重载修复**：将队列建立与起播拆开处理并加入曲目清单备用重试与进度条推进保底，修复停在音乐页时每 180 秒闲置强制重载循环，并在日志补齐起播错误代码以便排查。

### [ja] 日本語
- **Beta 先行版（純正画面対応＆マウント修正）**：本リリースは Beta 先行版です。「Beta 版アップデートを受け取る」をオンにしているユーザーのみに配信されます。
- **ATS 純正センターディスプレイ対応（Ford 小型車のバックカメラ保護付き）**：**Volvo VNL (2025)**、**Volvo VNL (2018)**、**Volvo VNR Electric**（1024×512 高解像度化）、**Kenworth T680 (2022)**、**Freightliner Cascadia (2019 ICC5 / 2024 デジタル)**、**Western Star 57X**、さらに Road Trip DLC の **2023 Ford F-150**・**2024 Ford Bronco** の純正画面にネイティブ対応。F-150（2 視点）と Bronco のバックカメラ表示もそのまま維持されます。
- **ETS2 Isuzu GIGA 純正 2-DIN ナビ画面対応**：Isuzu GIGA（`isuzu.giga`）の純正 2-DIN ナビ画面を実寸 1.53:1 比率でそのまま MarkPlay 化できるようになりました。
- **タブレットマウント貫通・位置修正**：DIN／`set_lglass` マウント背面にジョイントブロックを追加し画面中央の三角クリップを完全解消。RHD／LHD の DIN マウントを運転席寄り・上方へ調整し、`set_lglass` 吸盤マウントも上方・車内側へオフセットしてダッシュボードや A ピラーへのめり込みを解消しました。
- **Apple Music 再生安定化＆再読み込みループ修正**：キュー作成と再生開始を分離しトラック一覧フォールバックと進行バー補正を追加。音楽ページ表示中に 180 秒ごとのアイドル終了→即再起動を繰り返す不具合を修正し、再生エラー診断ログも強化しました。

### [en] English
- **Beta Preview (Factory Screens & Mount Fixes)**: This is a Beta pre-release delivered only to users who opted in to "Receive Beta updates".
- **ATS Factory Infotainment Screens (with Ford Parking Camera Support)**: Added native screen takeover for **Volvo VNL (2025)**, **Volvo VNL (2018)**, **Volvo VNR Electric** (upgraded to 1024×512), **Kenworth T680 (2022)**, **Freightliner Cascadia (2019 ICC5 / 2024 digital dash)**, **Western Star 57X**, and the Road Trip DLC **2023 Ford F-150** & **2024 Ford Bronco** (preserving both F-150 camera views and Bronco's parking camera above MarkPlay).
- **ETS2 Isuzu GIGA Factory 2-DIN Screen**: Added direct screen takeover for the Isuzu GIGA (`isuzu.giga`) built-in 2-DIN navigation display, cropped precisely to its 1.53:1 glass aspect ratio.
- **Tablet Mount Clipping & Placement Fixes**: Added rear joint bosses behind the DIN and `set_lglass` mounts to eliminate the metallic triangle poking through the glass center; shifted the DIN floating mount upward and toward the driver (better RHD placement in Fuso/GIGA); lifted and shifted the `set_lglass` suction mount inward so the tablet clears the dashboard top and A-pillar cleanly.
- **Apple Music Playback Reliability & Idle-Reload Fix**: Separated queue setup from playback start with explicit song-list fallback and playback-progress fallback, stopped the 180 s idle-close reload loop while browsing the Music app, and added safe playback error codes to `app.log`.

## 2.6.0-beta.1 (2026-12-17)
### [zh-TW] 繁體中文
- **Beta 測試版（Phase 3 先行功能）**：本版為 Beta 測試版，僅推送給已開啟「接收 Beta 測試版更新」的使用者搶先體驗以下美卡與模組車功能。
- **中控 DIN 與通用前擋吸盤平板支架（支援美卡 Road Trip 小車與模組車）**：新增 `din_casel`／`din_caser` 85% 精巧無底座懸浮中控支架，並新增 `set_lglass` 前擋下緣吸盤＋微降短懸臂支架（平板自然落在中控區不擋視線）；同步擴充掃描美卡小車（`def/vehicle/car/`，含 Ford Road Trip DLC 車型）與無原廠螢幕／中控紅點的歐美卡模組車。
- **美卡大空間多聲道音響系統**：為美卡長頭大臥鋪建立 12 聲道空間音場（前場三音路 6 顆＋中置人聲補償＋B 柱／臥鋪延遲環繞 4 顆＋獨立臥鋪重低音），並為美卡小車／皮卡建立 8 聲道緊湊座艙音場；同步修復無 `cab_mark` 模組車轉頭看窗外時聲音誤判為車外變悶的問題。
- **輕量化自動收尾與非地圖 MOD／DLC 防重製**：伴生視窗「設定」頁新增「遊戲關閉後自動退出」（關閉／5／10／15／30 分鐘，僅在遊戲曾啟動並關閉後才倒數，前景操作／建圖／更新／引導中自動暫停）；安裝或移除塗裝、車頭、拖車、AI 車流等非地圖 DLC／MOD 與無地圖特徵鎖檔車包不再觸發整張地圖重製。

### [zh-CN] 简体中文
- **Beta 测试版（Phase 3 先行功能）**：本版为 Beta 测试版，仅推送给已开启「接收 Beta 测试版更新」的用户抢先体验以下美卡与模组车功能。
- **中控 DIN 与通用前挡吸盘平板支架（支持美卡 Road Trip 小车与模组车）**：新增 `din_casel`／`din_caser` 85% 精巧无底座悬浮中控支架，并新增 `set_lglass` 前挡下缘吸盘＋微降短悬臂支架（平板自然落在中控区不挡视线）；同步扩展扫描美卡小车（`def/vehicle/car/`，含 Ford Road Trip DLC 车型）与无原厂屏幕／中控红点的欧美卡模组车。
- **美卡大空间多声道音响系统**：为美卡长头大卧铺建立 12 声道空间音场（前场三音路 6 颗＋中置人声补偿＋B 柱／卧铺延迟环绕 4 颗＋独立卧铺重低音），并为美卡小车／皮卡建立 8 声道紧凑座舱音场；同步修复无 `cab_mark` 模组车转头看窗外时声音误判为车外变闷的问题。
- **轻量化自动收尾与非地图 MOD／DLC 防重制**：伴生窗口「设置」页新增「游戏关闭后自动退出」（关闭／5／10／15／30 分钟，仅在游戏曾启动并关闭后才倒计时，前台操作／构图／更新／引导中自动暂停）；安装或移除涂装、车头、拖车、AI 车流等非地图 DLC／MOD 与无地图特征锁档车包不再触发整张地图重制。

### [ja] 日本語
- **Beta 先行版（Phase 3 プレビュー）**：本リリースは Beta 先行版です。「Beta 版アップデートを受け取る」をオンにしているユーザーのみに配信されます。
- **センターコンソール DIN ＆汎用フロントガラス吸盤マウント（ATS Road Trip 小型車・Mod 車対応）**：`din_casel`／`din_caser` 用の 85% コンパクト浮遊型 DIN マウントと、視界を妨げずコンソール付近へ自然に収まる `set_lglass` 吸盤＋短アームマウントを追加。ATS 小型車（`def/vehicle/car/`、Ford Road Trip DLC 含む）および純正画面・ダッシュボードスロットのないトラック Mod に対応しました。
- **ATS ワイドキャビン多チャンネル音響＆Mod 車の車外誤判定修正**：北米スリーパーキャブ向け 12 スピーカー空間音響（フロント 3 ウェイ 6 基＋センター＋遅延付き B ピラー／スリーパーサラウンド 4 基＋独立サブウーファー）および小型車／ピックアップ向け 8 スピーカー音響を追加。さらに `cab_mark` のない Mod 車で首を振った際に車外判定されて音がこもる不具合を修正しました。
- **ゲーム終了後の自動終了＆非マップ Mod／DLC の地図再生成防止**：コンパニオン「設定」に「ゲーム終了後に自動終了」（オフ／5／10／15／30 分、ゲーム起動→終了後のみカウントダウンし操作中・地図生成中・更新中は自動停止）を追加。ペイント・車両・トレーラー・AI 交通などの非マップ DLC／Mod やロック済み車両パックによる不要な地図再生成を防ぎます。

### [en] English
- **Beta Preview (Phase 3 Early Access)**: This is a Beta pre-release delivered only to users who opted in to "Receive Beta updates".
- **Center-Console DIN & Universal Windshield Suction Mounts (ATS Road Trip Cars & Mod Trucks)**: Added 85% compact floating DIN mounts (`din_casel`/`din_caser`) and lower-windshield suction mounts (`set_lglass`) with a short downward cantilever arm that positions the tablet cleanly in the console zone without blocking forward sightlines; expanded vehicle scanning to ATS Road Trip cars (`def/vehicle/car/`, including the Ford DLC) and mod trucks lacking factory screens or dashboard red dots.
- **ATS Multi-Channel Cabin Audio & Head-Turn Fix**: Added a 12-speaker American sleeper-cab spatial audio layout (6-unit 3-way front stage + center fill + 4 delayed B-pillar/sleeper surrounds + dedicated under-bunk subwoofer) and an 8-speaker compact car/pickup layout; fixed unmarked mod trucks falsely muffling audio as "outside the cab" when turning the head away from the tablet.
- **Lightweight Auto-Exit & Smarter Map Rebuild Filtering**: Added "Auto-exit after game closes" (Off / 5 / 10 / 15 / 30 min) in Companion Settings (arms only after ETS2/ATS has run and closed, pausing while in foreground, building maps, updating, or onboarding); adding/removing non-map DLCs (paint, vehicle, trailer) or non-map/locked-vehicle mods no longer triggers unnecessary full map rebuilds.

## 2.5.7 (2026-12-16)
### [zh-TW] 繁體中文
- **右駕平板與日卡 Mod 相容性**：修正右駕（RHD）卡車平板模型朝向與 256×64 改裝商店縮圖，並支援自動辨識 Fuso 等日卡 Mod 掛點帶出平板紅點（實際是否顯示平板視該模組車輛本身是否具備相容掛載點而定）。
- **輸入鎖定、快捷鍵與焦點保護**：修正切出遊戲視窗誤觸 `4`／`5` 改亮度與 `Alt+Tab` 狀態殘留；修復快捷鍵漏接與 `1~5` 視角衝突；強化車機打字防漏鍵（`WM_CHAR`／`Esc`／`GetKeyboardState`）、中文輸入法相容與微溜坡防誤解鎖。
- **倒車地圖箭頭與伴生視窗介面**：修正 TruckersMP 與 Convoy 倒車時地圖箭頭掉頭問題，維持指向車頭；伴生視窗「螢幕頁」雙遊戲改為分行完整顯示，「帳號頁」IMAP 區塊支援點擊展開／收合（已設定預設收合）。

### [zh-CN] 简体中文
- **右舵平板与日卡 Mod 兼容性**：修复右舵（RHD）卡车平板模型朝向与 256×64 改装商店缩略图，并支持自动识别 Fuso 等日卡 Mod 挂点带出平板红点（实际是否显示平板视该模组车辆本身是否具备兼容挂载点而定）。
- **输入锁定、快捷键与焦点保护**：修复切出游戏窗口误触 `4`／`5` 改亮度与 `Alt+Tab` 状态残留；修复快捷键漏接与 `1~5` 视角冲突；强化车机打字防漏键（`WM_CHAR`／`Esc`／`GetKeyboardState`）、中文输入法兼容与微溜坡防误解锁。
- **倒车地图箭头与伴生窗口界面**：修复 TruckersMP 与 Convoy 倒车时地图箭头掉头问题，保持指向车头；伴生窗口「屏幕页」双游戏改为分行完整显示，「账号页」IMAP 区块支持点击展开／收起（已配置默认收起）。

### [ja] 日本語
- **右ハンドル車タブレット＆日本トラック Mod 対応**：右ハンドル（RHD）車のタブレット向きと 256×64 ショップアイコンを修正し、Fuso などの日本車 Mod ロケータを自動検出してタブレット用スロットに対応（表示可否は該当 Mod 車両側に対応ロケータ／マウントが存在するかに依存します）。
- **入力ロック・ショートカット・フォーカス保護**：ゲーム外での `4`／`5` 誤操作による輝度変更や `Alt+Tab` 残留を修正；ショートカット取りこぼしと `1~5` カメラ切替の競合を解消；文字入力時のキー漏れ（`WM_CHAR`／`Esc`／`GetKeyboardState`）、IME 入力、微速ずり下がり誤解除対策を強化。
- **後退時の地図矢印＆コンパニオン UI 改善**：TruckersMP／Convoy で後退時に地図矢印が反転しないよう修正；コンパニオン「画面」ページの 2 タイトル同時表示を改行表示にし、「アカウント」ページの IMAP 設定を折りたたみ可能（設定済み時は既定で折りたたみ）にしました。

### [en] English
- **RHD Tablet & Japanese Truck Mod Support**: Fixed right-hand-drive (RHD) tablet orientation and 256×64 shop preview icons, and added automatic locator detection so Japanese truck mods such as Fuso expose the tablet accessory slot (availability depends on whether the mod truck provides a compatible interior mount locator).
- **Input Focus, Hotkey & Typing Protection**: Fixed out-of-focus `4`/`5` brightness triggers and `Alt+Tab` state leaks; eliminated missed hotkeys and `1–5` camera-view conflicts; hardened in-cab typing isolation (`WM_CHAR`/`Esc`/`GetKeyboardState`), IME handling, and low-speed creep debounce.
- **Reverse Map Arrow & Companion UI**: Fixed TruckersMP and Convoy map arrows flipping backwards while reversing; split ETS2/ATS status onto separate lines on the Screen page, and made the IMAP mailbox section collapsible on Accounts (collapsed by default once configured).

## 2.5.6 (2026-12-13)
### [zh-TW] 繁體中文
- **真實信箱多語編碼與亂碼修正**：新增 Windows 原生字元集轉碼（Big5、GBK、Shift_JIS、EUC-KR、Windows-1252 等）與純位元組 MIME 分段切割，徹底解決台灣銀行通知信（如中國信託）與各類舊式郵件內文亂碼問題；同步完整解碼 HTML 實體並清除 `&zwnj;` 等隱形填充字元與截斷尾碼。
- **信件內嵌圖片顯示**：自動擷取信件 HTML 外連圖與 `cid:` 內嵌圖片（智慧過濾 1×1 追蹤像素）並擴大內文讀取上限至 64 KiB，在訊息閱讀區直接瀏覽圖片，點擊還可全螢幕放大檢視。

### [zh-CN] 简体中文
- **真实邮箱多语编码与乱码修复**：新增 Windows 原生字符集转码（Big5、GBK、Shift_JIS、EUC-KR、Windows-1252 等）与纯字节 MIME 分段切割，彻底解决银行通知邮件与传统编码邮件正文乱码问题；同步完整解码 HTML 实体并清理 `&zwnj;` 等隐形填充字符与截断尾码。
- **邮件图片显示**：自动提取邮件 HTML 图片与 `cid:` 内嵌图（智能过滤 1×1 追踪像素）并将正文抓取上限提升至 64 KiB，在信息阅读区直接浏览图片并支持点击全屏放大。

### [ja] 日本語
- **リアルメールの文字化け修正（多言語エンコード対応）**：Windows ネイティブ変換による Shift_JIS / ISO-2022-JP / Big5 / GBK / EUC-KR 等のデコードとバイト単位の MIME 分割に対応し、銀行通知などの文字化けを解消。`&zwnj;` 等の不可視文字や数値 HTML エンティティ、途切れた Quoted-Printable 末尾もクリーン化しました。
- **メール内画像の表示対応**：HTML 画像や `cid:` 埋め込み画像を自動抽出（1×1 トラッキング画像を除外）して本文下に表示し、タップで拡大プレビューに対応しました。

### [en] English
- **Real Inbox Encoding & Garbled Text Fix**: Added native Windows charset decoding (Big5, GBK, Shift_JIS, EUC-KR, Windows-1252, UTF-16) and byte-safe multipart parsing to eliminate mojibake in legacy/banking emails, plus full HTML entity decoding, `&zwnj;` preheader cleanup, and truncated Quoted-Printable tail protection.
- **Email Image Viewer**: Extracts and renders email HTML images and inline `cid:` attachments (automatically filtering out 1×1 tracking pixels, with expanded 64 KiB body fetch) right inside Messages, with tap-to-zoom full preview.

## 2.5.5 (2026-12-13)
### [zh-TW] 繁體中文
- **2.5.4 fix（聯運水滴圖示放大高對比＋真實玩家名稱讀取）**：修正淺色／深色地圖水滴圖示反差過低問題（淺色改為深墨黑＋白外框、深色改為純白＋深外框），放大圖示約 1.5 倍並上移名稱標籤；同步於 Convoy 聯運讀取隊友真實玩家名稱（讀不到才回退 `Convoy #N`）。

### [zh-CN] 简体中文
- **2.5.4 fix（联运水滴图标放大高对比＋真实玩家名称读取）**：修复浅色／深色地图水滴图标反差过低问题（浅色改为深墨黑＋白外框、深色改为纯白＋深外框），放大图标约 1.5 倍并上移名称标签；同步在 Convoy 联运读取队友真实玩家名称（读不到才回退 `Convoy #N`）。

### [ja] 日本語
- **2.5.4 fix（マルチプレイ水滴アイコンの拡大・高コントラスト化＆プレイヤー名表示）**：ライト／ダーク地図での視認性を改善（ライト時は濃色＋白縁取り、ダーク時は白＋濃色縁取り）して約 1.5 倍に拡大；Convoy 仲間の実プレイヤー名読み取りにも対応。

### [en] English
- **2.5.4 fix (High-Contrast Larger Peer Teardrops & Real Convoy Names)**: Flipped and enlarged the hollow teardrop peer markers (~1.5× bigger, dark-charcoal with white halo on light maps and white with dark halo on dark maps), and added safe memory reading of teammates' real Convoy display names (falling back to `Convoy #N`).

## 2.5.4 (2026-12-13)
### [zh-TW] 繁體中文
- **2.5.3 fix（Convoy 聯運隊友讀取修正）**：修正 Convoy 隊友在 `unit_ptr` 為空或座標落於子單位指標時被過濾導致地圖未顯示隊友圖示的問題，並新增執行期一次性診斷紀錄（更新後請依提示重新覆蓋遊戲外掛）。

### [zh-CN] 简体中文
- **2.5.3 fix（Convoy 联运队友读取修复）**：修复 Convoy 队友在 `unit_ptr` 为空或坐标位于子单位指针时被过滤导致地图未显示队友图标的问题，并新增运行期一次性诊断日志（更新后请按提示重新覆盖游戏插件）。

### [ja] 日本語
- **2.5.3 fix（Convoy マルチプレイ読み取り修正）**：Convoy の他プレイヤーが `unit_ptr` 空やサブユニット座標のため除外されていた不具合を修正し、1回限りの実行時診断ログを追加（更新後は案内どおりプラグインを再導入してください）。

### [en] English
- **2.5.3 fix (Convoy Peer Reader Fix)**: Fixed Convoy teammates being filtered out when `unit_ptr` is null or coordinates live on the validated spawned unit, and added one-shot runtime diagnostics in `plugin.log` (reinstall the updated plugin when prompted).

## 2.5.3 (2026-12-13)
### [zh-TW] 繁體中文
- **2.5.2 fix（訊息小卡摘要開關修正）**：關閉「訊息：主旨與內文摘要」時一併隱藏主旨與內文，在 `S` 等小尺寸卡片上也能即時生效。
- **螢幕四角卡片貼合與淺色對比修正**：位於螢幕四角的卡片自動貼合螢幕大圓角並留出安全內距，避免未讀徽章或圖示貼邊被切；同步調深淺色模式「車輛狀態」磨損徽章字色以提升辨識度。

### [zh-CN] 简体中文
- **2.5.2 fix（消息小卡摘要开关修复）**：关闭「信息：主题与正文摘要」时同步隐藏主题与正文，在 `S` 等小尺寸卡片上也能即时生效。
- **屏幕四角卡片贴合与浅色对比度修复**：位于屏幕四角的卡片自动贴合屏幕大圆角并预留安全内距，避免未读徽章或图标贴边被裁；同步加深浅色模式「车辆状态」磨损徽章字色以提升清晰度。

### [ja] 日本語
- **2.5.2 fix（メッセージカード要約切替の修正）**：「メッセージ：件名と本文プレビュー」をオフにした際、件名と本文の両方を非表示にし、`S` サイズカードでも確実に反映。
- **画面四隅の角丸フィット＆ライトモード視認性改善**：画面四隅に配置されたカードの外角をディスプレイ角丸へ自然に合わせ、バッジやアイコンの切れを防止；ライトモードの車両摩耗バッジ配色も高コントラスト化。

### [en] English
- **2.5.2 fix (Messages Preview Toggle)**: Turning off "Messages: Subject & Preview" now hides both subject and preview across all card sizes including `1×1` (`S`).
- **Bezel Corner Fit & Light-Mode Badge Contrast**: Cards touching the outer screen corners now concentrically match the bezel radius with extra safe inset, and Vehicle Status wear badges use deeper high-contrast colors in Light Mode.

## 2.5.2 (2026-12-13)
### [zh-TW] 繁體中文
- **首頁小卡直覺編輯**：改為跟 App 圖示一樣在首頁**長按任一張小卡**即可拖曳換位、現場直接點選 `S / M / L / XL` 調整大小、隱藏／加回小卡與切換地圖比例，並將設定頁面精簡。
- **小卡圓角與信箱解析修正**：修正 `1×1` 小卡圓角過大導致天氣地名、月亮圖示與訊息未讀徽章被切到的問題；修正 Gmail IMAP 區段順序與巢狀 MIME／Base64 解碼亂碼，並修復遊戲信箱範本載入與內建多語範本（不再顯示 `ovs upd routes` 等原始代號或空白內文）。
- **地圖過橋道路與智慧放大修正**：修正模組地圖（如日本地圖）過橋時因縮放切換或 3D 橋體深度遮擋導致橋面道路／路線消失的問題；智慧放大改為相對放大比例尺並支援一般導航轉彎，拉近更明顯流暢。

### [zh-CN] 简体中文
- **首页小卡直觉编辑**：支持像 App 图标一样在首页**长按任意小卡**直接拖动换位、现场点击 `S / M / L / XL` 调整尺寸、隐藏／恢复小卡与切换地图比例，并精简设置页面。
- **小卡圆角与邮箱解析修复**：修复 `1×1` 小卡圆角过大导致天气地名、月亮图标与消息未读徽章被裁切的问题；修复 Gmail IMAP 区段顺序与嵌套 MIME／Base64 解码乱码，并修复游戏信箱模板加载与内置多语模板（不再显示 `ovs upd routes` 等原始代号或空白正文）。
- **地图过桥道路与智慧放大修复**：修复模组地图（如日本地图）过桥时因缩放切换或 3D 桥体深度遮挡导致桥面道路／路线消失的问题；智慧放大改为相对放大比例尺并支持普通导航转弯，拉近更明显流畅。

### [ja] 日本語
- **ホームウィジェット直感編集**：アプリアイコンと同様にホーム上で**ウィジェットを長押し**してドラッグ移動・その場で `S / M / L / XL` サイズ切替・非表示／再表示・マップ比率変更に対応し、設定画面を簡素化。
- **小カード角丸とメール解析修正**：`1×1` カードで地名・アイコン・未読バッジが角丸に切れる不具合、Gmail IMAP のレスポンス順／入れ子 MIME による文字化け、およびゲーム内メールのテンプレート未読込（生キー表示・本文空白）を修正。
- **橋の道路消失＆スマートズーム改善**：日本マップ等の MOD マップで橋を渡る際に道路やルートが消える WebGL 描画不具合を修正し、一般右左折にも対応した分かりやすい相対ズーム拡大へ調整。

### [en] English
- **Direct Dashboard Widget Editing**: Long-press any widget right on the Dashboard (just like Home app icons) to drag/reorder, resize `S / M / L / XL` live on the card, hide/restore widgets, and adjust map size without digging through Settings.
- **Small Card Corners & Mail Parsing Fix**: Fixed oversized corner radius clipping on `1×1` cards, fixed Gmail IMAP reversed header/body order and nested MIME/Base64 decoding, and fixed in-game mail template loading with localized fallbacks so raw keys like `ovs upd routes` and blank bodies no longer appear.
- **Bridge Road Visibility & Smart Zoom**: Fixed disappearing bridge roads/routes on mod maps (e.g. Project Japan) caused by low-zoom flat-surface hiding and 3D bridge-mesh depth occlusion; upgraded smart zoom with relative scale boost and standard turn support.

## 2.5.1 (2026-12-13)
### [zh-TW] 繁體中文
- **2.5.0 fix（伴生視窗信箱說明按鈕修正）**：修正「帳號 → 真實信箱」設定教學中「開啟 Google 應用程式密碼頁面」按鈕文字過長導致撐破高度與右側裁切的問題，並將網址獨立顯示於按鈕下方。

### [zh-CN] 简体中文
- **2.5.0 fix（伴生窗口邮箱说明按钮修复）**：修复「账号 → 真实邮箱」配置指南中「打开 Google 应用专用密码页面」按钮文字过长导致撑破高度与右侧裁切的问题，并将网址独立显示于按钮下方。

### [ja] 日本語
- **2.5.0 fix（コンパニオン画面メール手順ボタンの修正）**：「アカウント → リアルメール」ガイド内の「Google アプリパスワードを開く」ボタンが長文で縦横にはみ出していた問題を修正し、URL をボタン下部に分離表示。

### [en] English
- **2.5.0 fix (Companion Mail Guide Button Layout)**: Fixed the "Open Google App Passwords" button in the Accounts → Real Inbox setup guide overflowing vertically and clipping horizontally; the URL is now displayed cleanly beneath the button.

## 2.5.0 (2026-12-13)
### [zh-TW] 繁體中文
- **Twitch 全螢幕播放修正**：修正 Twitch 網頁容器改版導致的畫面縮小與右下方裁切問題，恢復滿版顯示與正常自動畫質。
- **Beta 更新通道開關**：於伴生視窗「設定」與「關於」新增「接收 Beta 測試版更新」開關（預設關閉，僅推送正式版；開啟後才會收到 Beta 測試版通知）。
- **2.5.0 正式版整合**：正式推出 Convoy 原生聯運顯示、真實車道線與智慧放大、30 / 60 FPS 幀率切換、6×4 自由桌面網格、去背導航疊層與訊息 App（遊戲信箱＋唯讀 IMAP）。

### [zh-CN] 简体中文
- **Twitch 全屏播放修复**：修复 Twitch 网页容器改版导致的画面缩小与右下方裁切问题，恢复满屏显示与正常自动画质。
- **Beta 更新通道开关**：在伴生窗口「设置」与「关于」新增「接收 Beta 测试版更新」开关（默认关闭，仅推送正式版；开启后才会收到 Beta 测试版通知）。
- **2.5.0 正式版整合**：正式推出 Convoy 原生联运显示、真实车道线与智慧放大、30 / 60 FPS 帧率切换、6×4 自由桌面网格、去背导航叠层与信息 App（游戏信箱＋只读 IMAP）。

### [ja] 日本語
- **Twitch 全画面再生の修正**：Twitch のページ仕様変更による映像縮小・右下切れを修正し、全画面表示と適切な自動画質を復元。
- **Beta アップデート受信切替**：コンパニオン画面の「セットアップ」「情報」に「Beta 版アップデートを受け取る」スイッチを追加（既定オフ：正式版のみ通知、オン時のみ Beta 先行版を通知）。
- **2.5.0 正式リリース**：Convoy マルチプレイ表示、リアル車線ライン・スマート自動ズーム、30 / 60 FPS 上限切替、6×4 自由グリッド、透過ナビ案内、メッセージ App（ゲーム内メール＋読み取り専用 IMAP）を正式版として統合。

### [en] English
- **Twitch Fullscreen Playback Fix**: Fixed shrunk and cropped Twitch streams caused by Twitch's `.persistent-player` transform/overflow change, restoring true edge-to-edge playback and proper Auto quality.
- **Beta Update Channel Toggle**: Added a "Receive Beta updates" switch in the companion window's Settings and About pages (off by default for stable-only updates; enable to opt in to Beta preview notifications).
- **2.5.0 Stable Release**: Graduates Convoy peer display, true lane lines & smart zoom, 30 / 60 FPS cap, 6×4 free dashboard grid, transparent turn-by-turn overlay, and Messages app (game mail + read-only IMAP) to stable.

## 2.5.0-beta.2 (2026-12-13)
### [zh-TW] 繁體中文
- **Beta 搶先版（6×4 自由桌面網格）**：首頁改為全畫面 6×4 響應式網格，地圖與小卡皆可自由調整尺寸（地圖 `4×4`/`3×4`/`6×3`/`6×4` 與靠左／靠右／上／下；小卡 `S`/`M`/`L`/`XL`、排序與細項開關），並支援一鍵還原預設版面。
- **導航轉彎提示去背疊層**：轉彎提示移至地圖右上角去背浮動顯示，深淺色地圖皆清晰易讀且不再額外佔用桌面格位。
- **訊息 App（遊戲信箱＋真實信箱 IMAP 唯讀）**：支援閱讀 ETS2 / ATS 遊戲內信件與可選的真實信箱（伴生視窗「帳號」內建 Gmail／Outlook 一鍵填入與 16 碼應用程式密碼步驟教學，採 Windows DPAPI 本機加密與純唯讀 `EXAMINE INBOX`，不改動原信箱已讀狀態）；新增首頁「訊息」小卡與新信件頂部通知橫幅。

### [zh-CN] 简体中文
- **Beta 抢先版（6×4 自由桌面网格）**：首页升级为全画面 6×4 响应式网格，地图与小卡均可自由调节尺寸（地图 `4×4`/`3×4`/`6×3`/`6×4` 与左／右／上／下；小卡 `S`/`M`/`L`/`XL`、排序与细项开关），并支持一键还原默认版面。
- **导航转向提示去背叠层**：转向提示浮动显示于地图右上角，深浅色地图皆清晰可读，不再额外占用桌面格位。
- **信息 App（游戏信箱＋真实邮箱 IMAP 只读）**：支持阅读 ETS2 / ATS 游戏内邮件与可选真实邮箱（伴生窗口「账号」内置 Gmail／Outlook 一键填入与 16 位应用专用密码步骤说明，采用 Windows DPAPI 本地加密与纯只读 `EXAMINE INBOX`，不改动原邮箱已读状态）；新增首页「信息」小卡与新邮件顶部通知横幅。

### [ja] 日本語
- **Beta 先行版（6×4 自由デスクトップグリッド）**：ホーム画面を 6×4 グリッドに刷新し、マップ（`4×4`/`3×4`/`6×3`/`6×4`・配置選択）とカード（`S`/`M`/`L`/`XL`・並び替え・表示項目設定）を自由にカスタマイズ可能（ワンクリック初期レイアウト復元対応）。
- **ナビ案内をマップ右上へ透過オーバーレイ表示**：背景枠を外し、ライト／ダークマップ両対応で見やすく配置。
- **メッセージ App（ゲーム内メール＋リアルメール IMAP 読み取り専用）**：ETS2 / ATS のゲーム内メールに加え、任意のリアルメール受信トレイを同期可能（コンパニオン画面「アカウント」に Gmail／Outlook かんたん入力と 16 桁アプリパスワード手順ガイド内蔵・Windows DPAPI 暗号化・既読状態を変えない読み取り専用 `EXAMINE INBOX`）。ホーム用メッセージカードと新着通知バナーも追加。

### [en] English
- **Beta Preview (6×4 Free Dashboard Grid)**: Full-screen 6×4 responsive grid where both the Map (`4×4`/`3×4`/`6×3`/`6×4`, left/right/top/bottom) and widget cards (`S`/`M`/`L`/`XL`, ordering, and per-card detail toggles) can be customized freely, with one-click Reset Default Layout.
- **Transparent Top-Right Turn-by-Turn Overlay**: Navigation guidance floats cleanly in the map widget's own top-right corner with light/dark adaptive contrast and no extra grid slot taken.
- **Messages App (Game Mail + Read-Only IMAP Inbox)**: Read ETS2 / ATS in-game emails alongside an optional real inbox configured in the companion window's Accounts page (Gmail / Outlook quick-fill, built-in 16-digit App Password guide, local Windows DPAPI encryption, strictly read-only `EXAMINE INBOX` that never alters read flags), plus a Messages dashboard widget and top notification banner.

## 2.5.0-beta.1 (2026-12-13)
### [zh-TW] 繁體中文
- **Beta 搶先版（Convoy 聯運顯示）**：ETS2 / ATS 原生 Convoy 聯運免隊友安裝即可在地圖即時顯示隊友位置，並於伴生視窗自動進行版本特徵碼相容健檢與安全降級保護。
- **鏤空水滴聯運圖示**：成員圖示改為隨行進方向旋轉的鏤空水滴造型，支援淺色／深色自動對比並相容原版與 ProMods 等第三方地圖。
- **真實車道線與智慧自動放大**：高倍率下清晰呈現同向虛線與對向實線（請於伴生視窗「地圖 → 重新製作地圖」以啟用真實車道線與交流道熱區）；支援同向成員逼近與複雜交流道智慧自動放大。
- **效能 30 / 60 FPS 上限切換**：設定頁新增 30 / 60 FPS 幀率上限切換（預設 60 FPS），畫面擷取與地圖渲染即時連動生效。

### [zh-CN] 简体中文
- **Beta 抢先版（Convoy 联运显示）**：ETS2 / ATS 原生 Convoy 联运无需队友安装即可在地图实时显示队友位置，并在伴生窗口自动执行版本特征码兼容体检与安全降级保护。
- **镂空水滴联运图标**：成员图标升级为指向行进方向的镂空水滴造型，支持浅色／深色自适应对比并兼容原版及 ProMods 等第三方地图。
- **真实车道线与智慧自动放大**：高缩放下呈现同向虚线与对向实线（请在伴生窗口「地图 → 重新制作地图」以启用真实车道线与立交热区）；支持同向成员逼近与复杂立交智慧自动放大。
- **性能 30 / 60 FPS 上限切换**：设置页新增 30 / 60 FPS 帧率上限切换（默认 60 FPS），画面采集与地图渲染实时同步生效。

### [ja] 日本語
- **Beta 先行版（Convoy マルチプレイ表示）**：ETS2 / ATS 標準 Convoy で仲間の導入不要のまま現在位置をマップ表示し、コンパニオン画面で実行ファイルの互換性チェックと安全フォールバックを行います。
- **中抜きティアドロップアイコン**：進行方向を指すシンプルな中抜きドロップ型マーカーを採用し、ライト／ダーク表示と各種マップ MOD に自動対応。
- **リアル車線ライン＆スマート自動ズーム**：高倍率で同一方向破線・対向実線を表示（有効化にはマップの再作成が必要です）。並走接近や大型ジャンクション付近での自動ズームに対応。
- **30 / 60 FPS フレーム上限設定**：設定から 30 / 60 FPS の即時切り替えに対応（既定 60 FPS）。

### [en] English
- **Beta Preview (Convoy Peer Display)**: Shows ETS2 / ATS Convoy teammates on the map without requiring them to install anything, with automatic executable signature healthcheck and safe degradation in the companion window.
- **Hollow Teardrop Peer Markers**: Single hollow teardrop icons rotated to each driver's heading, with light/dark adaptive contrast across base and mod maps (e.g., ProMods).
- **True Lane Markings & Smart Auto-Zoom**: Renders dashed same-direction and solid opposing lane dividers up close (rebuild maps in the companion window to enable lane lines and interchange hotspots), plus smooth close-up zoom for approaching same-direction peers and complex interchanges.
- **30 / 60 FPS Cap Setting**: Live-switchable 30 / 60 FPS capture and map render cap in Settings (60 FPS default).

## 2.4.10 (2026-12-12)
### [zh-TW] 繁體中文
- **Twitch 全球語系支援**：支援 30 種直播語言，自動依介面語系優先顯示在地頻道。

### [zh-CN] 简体中文
- **Twitch 全球语言支持**：支持 30 种直播语言，自动按界面语言优先显示本地频道。

### [ja] 日本語
- **Twitch 30 言語対応**：UI 言語に合わせて該当地域のライブ配信を自動表示。

### [en] English
- **Twitch 30-Language Support**: automatically matches live streams to your UI language.

## 2.4.9 (2026-12-12)
### [zh-TW] 繁體中文
- **手動檢查更新**：於「設定」與「關於」頁新增「檢查更新」按鈕。

### [zh-CN] 简体中文
- **手动检查更新**：在「设置」与「关于」页新增「检查更新」按钮。

### [ja] 日本語
- **手動アップデート確認**：「セットアップ」「情報」画面に「アップデートを確認」を追加。

### [en] English
- **Manual Check for Updates**: added a "Check for Updates" button in Settings and About.

## 2.4.8 (2026-12-12)
### [zh-TW] 繁體中文
- **介面文字更新**：將「支持我」更名為「支持 WestPlay 創作者」。

### [zh-CN] 简体中文
- **界面文字更新**：将「支持我」更名为「支持 WestPlay 创作者」。

### [ja] 日本語
- **表記変更**：「応援する」を「WestPlay 開発者を支援」に変更。

### [en] English
- **UI Label Update**: renamed "Support me" to "Support WestPlay Creator".

## 2.4.7 (2026-12-12)
### [zh-TW] 繁體中文
- **動態桌布**：支援 MP4／WebM／GIF／WebP 動態桌布（附 16:9 建議比例提示）。
- **主畫面自訂**：長按編輯模式可隱藏不需要的 App 並隨時還原。

### [zh-CN] 简体中文
- **动态壁纸**：支持 MP4／WebM／GIF／WebP 动态壁纸（附 16:9 推荐比例提示）。
- **主屏自定义**：长按编辑模式可隐藏不需要的应用并随时恢复。

### [ja] 日本語
- **ライブ壁紙**：MP4／WebM／GIF／WebP ライブ壁紙に対応（16:9 推奨表示付き）。
- **ホーム画面編集**：長押し編集で不要なアプリの非表示・復元に対応。

### [en] English
- **Live Wallpapers**: added MP4 / WebM / GIF / WebP animated wallpaper support (with 16:9 guide).
- **Hide & Restore Home Apps**: hide unused apps from Home in edit mode and restore anytime.

## 2.4.6 (2026-12-12)
### [zh-TW] 繁體中文
- **通用 3D 空間音效**：模組卡車（如 Fuso、Hino）與美卡全面支援車內 3D 空間音場。
- **效能與記憶體節省**：畫面鎖定最高 60 FPS；背景閒置影音自動釋放記憶體。

### [zh-CN] 简体中文
- **通用 3D 空间音效**：模组卡车（如 Fuso、Hino）与美卡全面支持车内 3D 空间声场。
- **性能与内存优化**：画面最高锁定 60 FPS；后台闲置影音自动释放内存。

### [ja] 日本語
- **汎用 3D 空間オーディオ**：MOD トラック（Fuso 等）・ATS 全車種で車内 3D 音響に対応。
- **軽量化**：最大 60 FPS 制限とアイドル中バックグラウンド再生のメモリ自動解放。

### [en] English
- **Generic 3D Cab Audio**: spatial cab audio for mod trucks (Fuso, Hino, etc.) and ATS trucks.
- **Performance**: 60 FPS cap and automatic memory release for idle background media.

## 2.4.5 (2026-12-12)
### [zh-TW] 繁體中文
- **幣別自動偵測**：工作資訊自動識別遊戲與模組幣別、符號與匯率。

### [zh-CN] 简体中文
- **币种自动识别**：工作信息自动识别游戏与模组币种、符号与汇率。

### [ja] 日本語
- **通貨自動検出**：ゲームや MOD（Project Japan 等）の通貨記号とレートを自動取得。

### [en] English
- **Auto Currency Detection**: automatically reads active game and mod currencies and exchange rates.

## 2.4.3 (2026-12-12)
### [zh-TW] 繁體中文
- **無邊框毛玻璃視窗**：移除原生標題列，改為一體化極簡縮小／關閉控制列。
- **介面與數據修復**：修正 Twitch 聊天室對齊與 WoT 外部合約交貨時間顯示。

### [zh-CN] 简体中文
- **无边框毛玻璃窗口**：移除原生标题栏，改为一体化极简最小化／关闭栏。
- **界面与数据修复**：修复 Twitch 聊天室对齐与 WoT 外部合约交货时间显示。

### [ja] 日本語
- **フレームレス UI**：標準タイトルバーを撤去し一体型すりガラスウィンドウへ刷新。
- **表示修正**：Twitch チャット位置ズレと WoT 外部契約の残り時間表示を修正。

### [en] English
- **Frameless Glass Window**: unified borderless companion window with minimal Minimize / Close buttons.
- **UI & Telemetry Fixes**: fixed Twitch chat alignment and WoT External Contract delivery timers.

## 2.4.2 (2026-12-12)
### [zh-TW] 繁體中文
- **Twitch 與 Spotify 修復**：修復 Twitch 暫停、追蹤清單與空間音效；支援 Spotify Podcast／有聲書播放。
- **介面調整**：修正首頁小卡排版並新增工作幣別切換。

### [zh-CN] 简体中文
- **Twitch 与 Spotify 修复**：修复 Twitch 暂停、关注列表与空间音效；支持 Spotify 播客／有声书播放。
- **界面调整**：修正首页卡片排版并新增工作币种切换。

### [ja] 日本語
- **Twitch・Spotify 修正**：Twitch の一時停止・フォロー・空間音響と Spotify ポッドキャスト再生を修正。
- **UI 調整**：ホームカードの余白修正と通貨切替を追加。

### [en] English
- **Twitch & Spotify Fixes**: fixed Twitch pause/following/spatial audio and restored Spotify Podcasts & Audiobooks.
- **UI Polish**: fixed dashboard widget spacing and added Job currency selection.

## 2.4.1 (2026-11-17)
- Liquid Glass, as on iOS 26: the sidebar, the Dashboard's widgets, Apple Music's bar, buttons, mini player and
  menus, the map's buttons and search, the keyboard and the volume pill are glass again, made the way Apple's is.
  Clearer, so what's behind them shows through, softened; at their edge the glass bends what's behind it like a lens,
  and the edge's shine is the light of what's behind it (bright over a bright wallpaper, all but gone over a dark
  one), never a white line. Glass appears and goes by its frost and bend coming in, rather than fading; pressed, it
  lights up under the cursor and gives a little. The sidebar and the widgets stay readable over any wallpaper, in
  either look. In Apple Music, a page blurs softly as it scrolls under the bar and the mini player.
- Reduce Transparency (Settings › Appearance), as on the iPhone: the sidebar and every glass panel turn flat and
  solid, nothing behind them showing through or blurred.
- The music apps fit every screen: Now Playing's cover takes at most about a third of the screen in Apple Music,
  Spotify, YouTube Music and Player, so the song and its controls have room (on the MAN Lion's Coach's screen the
  artist was cut and repeat went off the screen). YouTube Music's Up next, Lyrics and Related open beside the
  controls instead of over them. On the Scania 7", Apple Music's, Spotify's and YouTube Music's bars, headers and
  tiles no longer run over each other.
- In a bus, the WestPlay tablet now shows WestPlay instead of the bus's own screen: fit the tablet in a coach of the
  Coaches DLC or in a bus mod with a WestPlay screen and, once the tablet comes into view, WestPlay moves onto it and
  the bus's screen shows the game's navigation and parking camera again, until you change vehicles. Without a tablet,
  WestPlay stays on the bus's screen. The bus mods with their own WestPlay screen now get the tablet too.
- Oyuncuyusbis' coaches now show WestPlay on their GPS part, as the Setra S 516 HD/2 already did: the Travego 16 SHD's
  tablet, the Setra S 531 DT's GPS and, in the MAN Lion's Coach, the game's portable navigator, each laid out in its
  own screen's shape. Their own dashboard screens show the game's navigation again, and WestPlay no longer copies
  anything of these bus mods.
- The WestPlay tablet now shows WestPlay in the Mercedes-Benz Travego 16 SHD, on TruckersMP too.
- A small game update (a hotfix, as 1.62.3.2 to 1.62.3.3) no longer prepares every map again: only a new release of
  the game (as 1.63) does. Maps already prepared for 1.62 stay as they are.
- A map with PL Rebuilding no longer stops at 98–99% for ever ("stuck at 99%"): it stretches a few of ProMods'
  village houses 130,000 times as long, and looking for bridges over a house 1,744 km long never ended. Only where
  there are bridges is looked at now; every other map comes out the same as before.
- Fixed the maps not being prepared after installing or updating WestPlay: WestPlay could start before the one the
  installer closed was fully gone, and stopped. It now waits for it.
- Fixed the Coaches DLC's coaches showing the game's navigation instead of WestPlay when the DLC was installed after
  WestPlay: WestPlay now sets its mod up again by itself, with the game closed, when a DLC with a WestPlay screen is
  installed or a game update changes one of the screens.
- Fixed WestPlay listing profiles the game doesn't have, with more than one Steam account on the PC: it read every
  account's Steam Cloud profiles, and now reads only the account signed in, as the game does. A map prepared for
  another account's profile is no longer kept.
- Fixed the game crashing on TruckersMP when a car or truck mod installed for single player has a dashboard at the
  same place as one of TruckersMP's own vehicles (a Škoda Superb mod and TruckersMP's Škoda Superb): WestPlay no
  longer copies any mod's dashboard into its mod, only the game's own.
- Fixed YouTube Music turning repeat back off: one press of repeat could go round all three modes to off.
- Fixed an app (Music on the MAN Lion's Coach's screen) pushing the whole screen up as it opened, a blank band below.

## 2.4.0 (2026-11-13)
- The Coaches DLC: WestPlay on the screens of the Scania Touring and the MAN Lion's Coach, shaped to each and drawn
  sharp. The game's parking camera shows over WestPlay, as on the game's own screen, and WestPlay under it takes no
  clicks while it shows. The Volvo 9700 keeps the game's navigation (its real one has no CarPlay); the WestPlay tablet
  in its dashboard shows WestPlay.
- The coaches play through their own speakers, from the moment you get in: the MAN Lion's Coach and the Scania
  Touring (both lengths each) and the Volvo 9700. The driver's pair, or every speaker over the passengers' seats,
  heard from the driver's seat: a choice in the companion (Truck Screen › Coach speakers), greyed out in a truck. In a
  coach it says how many speakers that coach's passengers' set plays at once, which a weak processor can feel.
- The screen's brightness on keys: Alt+4 darker, Alt+5 brighter (with WestPlay's key), shown at the top of the screen
  as the volume is. Both can be changed in the companion's Controls; a key you had already put another keybind on
  stays yours.
- Holding Volume up or Volume down changes the song after one second (it took two).
- The sidebar laid out as CarPlay's: its apps in the very middle of it on every screen, the clock at the top, the truck
  and Home/Dashboard buttons together at the bottom (a gap of most of a button stood between the two). Its buttons are
  larger, about half an app icon as on CarPlay (the tablet's stay as they were). The Scania 7" shows three apps (it
  had two).
- The map's speed limit sign keeps its figures inside its red ring at every Text Size, three-digit limits too (they
  grew with the Text Size and ran through the ring).
- Swiping the Home screen's pages no longer sticks when the mouse is let go at the screen's edge.
- Maps (and the Dashboard's map) move smoothly at 60 frames a second on every display: on displays faster than 60 Hz
  the game was handed as few as 45 new map frames a second (36 at 144 Hz), the map holding still up to 40 ms at a
  time, "moving like steps" whatever the graphics card. The map is now drawn evenly, so each of the 60 frames a second
  the game takes is a new one.
- Through every toll plaza and border crossing the route runs through the booth or gate the game's route drives
  through, wherever it stands: on many it ran straight through between the booths (south of Innsbruck), and where
  a booth or gate stood off the plaza's middle, beside it. On ETS2's map the line now passes through the booth on
  all 449 ways through toll plazas (252 before) and the gate on all 181 through border crossings (95 before).
- The game no longer crashes a while after it starts when the Steam overlay's code is in it (even switched off in Steam)
  and something makes another swap chain, as Trucky's app does as it connects: where the overlay had hooked the
  game's picture before WestPlay, the two called each other round until the game's stack ran out. WestPlay now leaves
  the overlay nothing to hook again.
- WestPlay starts its cab's browser again if it doesn't start the first time (up to three tries), instead of stopping
  with "WestPlay engine stopped: … the timeout period expired". When it does stop, app.log now says why.
- Every map is prepared again once with this update.
- A map with a map mod made of older models (Oyuncuyusbis map) no longer fails to prepare: an older model's parts
  were read as the game's current ones, and the build asked for 13 GB at once. Models in the game's three older
  formats are now read as they are, so their buildings, stations and roads are on the map too (on the Oyuncuyusbis
  map, 702 of its 4,523 models).
- Map mods whose definitions are written scrambled, encrypted or binary (as the game reads them) are read: their
  roads' looks, junctions and water were left out without a word. Whatever still can't be read is named in app.log.
- A map mod with damaged map files is left out and named, instead of the whole map failing to prepare or the
  preparation sitting still (a zip cut short, damaged sectors, junctions or models, a road of impossible length,
  ground placed nowhere; where a mod's sector doesn't fit the game's own, that mod is left out). A damaged or
  protected archive can no longer make a preparation ask for gigabytes at once ("memory allocation of … bytes
  failed").
- A map whose parts lie far apart (map mods across the world's oceans, or a DLC far from the rest: one player's
  spans 1,561 x 1,389 km) no longer needs tens of gigabytes of memory, or hundreds of thousands of files of open
  sea on disk, and its sea comes out right. Small lakes and islands far from the map's middle are drawn the right
  way (a lake could come out as land, an island as a hole).
- Prepare Maps Faster no longer runs out of memory on PCs where other programs use a good part of it (a laptop of
  16 GB failed with "memory allocation ... failed"): it now counts everything the PC uses. Preparing a map also
  takes less memory and less time on its own.
- Starting the game while a map is being prepared stops the preparation, and the companion says so: it went on
  under the game, taking the PC's memory and processor from it. It starts again from the beginning once the game
  is closed.
- The map bar moves the whole way through, at the pace the work really goes ("stuck at 92%" for minutes), and gives
  each map an equal share however many profiles play it.
- A map that fails ends with what went wrong, and the next profile's map is prepared: it could sit still at a
  percentage for ever. A failed map says the fault itself, not "a scoped thread panicked", and one that couldn't
  get the memory it needed says how much it asked for.
- A preparation that's stopped or fails no longer leaves gigabytes of unfinished files behind.
- Maps prepared by an older WestPlay are prepared again when the map builder changes: a map prepared by 2.2.0 that
  left no mod out was taken as up to date, so ATS's start at San Francisco (2.2.1) never reached it.

## 2.3.0 (2026-11-11)
- Safari: the web in the cab, in iPad Safari's look (iPadOS 26). Tabs in a tab bar of their own, or Compact, in the
  toolbar (Settings › Safari › Tabs); the bars take the colour of the page's top as it changes; the tab overview,
  History, the Start Page with your most visited sites, and the page menu's text size. What you type is a website or
  a search with the search engine you pick (Google, Yahoo, Bing, DuckDuckGo or Ecosia). Every website opens as its
  mobile site, laid out at Safari's width, and follows WestPlay's light and dark appearance. Sites keep you signed in
  (Google as YouTube and YouTube Music are), your open tabs and history are there next time, and Clear History clears
  the last hour, today, today and yesterday or all of it. Drag a page to scroll it as a finger does; a website's
  drop-down list opens in Safari's own menu; the cab's keyboard and your own type into a site's fields. A page's
  sound plays through the truck's speakers and pauses with the game, as the music apps do. Cloudflare's and other
  sites' "are you human" checks pass. No downloads, and nothing a page asks for (camera, location, notifications).
- Brightness, in Settings › Appearance: a slider between a small and a large sun, as iOS's. It turns down the light
  the screen gives off, the whole screen together (a video playing and the cursor too), not a dark layer over it.
- Through a toll plaza the route runs where the game sends a truck: through the trucks' booth, often off to the
  right, not straight through the cars' booths. Each plaza says which booths trucks may use, per direction, so some
  routes still go straight through. A weigh station's scale is passed by where there's another way (the plazas at
  Edirne and Istanbul): it calls a truck in only now and then, and you then drive off the route into it.
- Home has two rows of apps at most, as CarPlay's, the rest on the next page (the Scania Smart Dash had three). Its
  pages always move on to the page a drag settles on, from wherever it's let go: let go part of the way, they jumped.
- The sidebar's Dashboard button is CarPlay's: one rounded square, as large as the Home button's app grid. The
  sidebar's fourth app (on screens with room for it) is Calendar, Weather, Settings or Safari, whichever you used
  last.
- The tablet: no truck button (it's no truck's screen, so there was no way back), its sidebar's app icons a quarter
  larger and its Home button twice the size (they were smaller than a finger), and its screen less bright by day
  (it was far too bright).
- The cursor goes dark over anything light and light over anything dark, from what's on the screen under it: a web
  page, a video, a picture, the truck's own screen (it went by what the app said, and was often wrong).
- The keyboard's corners follow the screen's, and it rises over what's on the screen and slides away smoothly:
  nothing moves or changes size for it (a field low on the page scrolls up into sight). Typing on your own keyboard
  no longer pops each letter up over its key.
- A video playing on the Dashboard goes with its card as the map grows over the widgets (its picture stayed over
  the map), and shows again once the card is back.
- A map that fails to prepare says why: the companion showed only Rust's "note: run with `RUST_BACKTRACE=1`…" line,
  never the reason above it.
- WestPlay works with OptiScaler, Snowy Moon's TAA/DLSS and lighting mods, RivaTuner, the Steam overlay and other
  tools that wrap or hook the game's picture: the game crashed on its first frame with OptiScaler, and with Snowy
  Moon's mods or RivaTuner the truck's screen stayed black. WestPlay finds what to hook with a small program of its
  own outside the game (westplay-probe.exe, beside the plugin), hooks in front of those tools without changing any of
  their code, and hooks again should another tool write over its hook (RivaTuner's overlay still shows).
- An American Truck Simulator folder with ETS2's program copied into it is taken for ATS: setup didn't show it, and
  chosen by hand it was set up as ETS2.
- When WestPlay's engine starts again (the cab moved to another graphics card), what the one before ran stops with
  it: the same map was prepared twice at once, and the game's weather and route read twice.
- When the game crashes, plugin.log says which error ended it and the calls that led to it, and whose code each of
  WestPlay's hooks went into: a crash with an upscaler or another tool in the game can now be found from the log.

## 2.2.2 (2026-11-06)
- Prepare Maps Faster, for strong PCs: a switch on the companion's Map page, and a step of its own before WestPlay
  is installed, off unless you turn it on (and tick that you've read what it does). It prepares the maps with every
  thread of the processor and up to four fifths of the memory, in a map builder of its own with a faster way of
  taking memory: ETS2's map in about two minutes on a 16-core PC, where it took over five.
- Each map is prepared in a process of its own: a map that fails to prepare no longer takes WestPlay down with it.
- No map stops preparing for the memory it takes any more: a very large map mod (or several) stopped at three
  fifths of the PC's memory (19.2 GB with 32 GB) and was left out.
- Prepare Maps Again asks which maps to prepare: all of them, or the ones you pick.
- Preparing a map is faster on every PC, and takes less memory at the most: the buildings are placed on every
  thread, and a junction shaped the same as one already worked out isn't worked out again.
- Tablet: the music is no longer muffled when you look away from the tablet in the newer American trucks'
  interiors (the Volvo VNL 2025's, the Kenworth T680 2022's, the Freightliner Cascadia 2024's), nor when a mod
  changing a truck's dashboard is installed but active in none of your profiles.
- The Dashboard's map grows and shrinks smoothly: it moved at a stutter, the map drawn again at a new size each
  step of the way.
- When WestPlay or the game's plugin crashes, its log says what happened and where, and app.log keeps the run
  before as app.old.log and starts with WestPlay's version; setting WestPlay up writes each of its steps there:
  a crash on a player's PC can now be found from their logs.

## 2.2.1 (2026-11-05)
- Preparing a map takes less than half the memory it did, the same map coming out (ETS2's about 5.5 GB at the most
  where it was 12, ATS's under 3 where it was over 7): the roads' and junctions' shapes were kept three times over
  while it was drawn, the parts in the air copied once more for each piece of the map, and the densest pieces (the
  cities) all drawn at once. It takes a little longer.
- With no truck to follow (the companion's screen, the cab before you drive), ATS's map starts at San Francisco: it
  started in the middle of the states you own, which can be empty desert, and the companion's screen showed nothing.
  Every map is prepared again once after the update.
- Adding an icon set or wallpapers in the companion reads only the files it takes, and none past its size limit: a
  folder or a .zip with other big files in it (a video, a zip that unpacks to gigabytes) made WestPlay read them all
  into memory first (reported by kocaemre).

## 2.2.0 (2026-11-04)
- WestPlay comes to American Truck Simulator, next to Euro Truck Simulator 2: one WestPlay for both. The companion
  finds both games and sets WestPlay up in each in one go; its setup, map and update steps show each game. In ATS,
  WestPlay is on the tablet in every truck; the trucks whose real counterparts have CarPlay get WestPlay on their own
  screens later. ATS's map has only the states you own, its landmarks (the Strip's casinos, the Golden Gate, St
  Louis's arch, the downtowns), and zoomed out it goes on into the game's own picture of North America. Go, Add
  Stop and alternative routes work on ATS 1.62, and WestPlay finds the game's GPS in the game's own code, so an
  update that moves it doesn't break them.
- New on Home: Player, for the songs you put in the game's own music folder (Documents › Euro Truck Simulator 2 ›
  music, or American Truck Simulator's): all of them in one list, Play and Shuffle, Now Playing with shuffle,
  repeat and a volume bar, played through the truck's speakers as the other music apps are. A song without tags
  shows its file's name, and songs added to the folder show up as you add them. Player takes the sidebar's music
  place when you use it, shows on the Dashboard's Now Playing, and pauses with the game and when another app plays.
- WestPlay speaks your language on the truck's screen: the cab is in all 43 of the game's languages, not only
  English and Turkish, each saying things the way its players do, with the game's own words for the truck and its
  places. YouTube and YouTube Music answer in it too, and Apple Music names its Library's sorts in it. You can
  choose WestPlay's language in the companion (Setup › Language), over the game's own; place names on the map stay
  in the game's language. The companion's translations are written anew in every language.
- The on-screen keyboard has each language's own letters, laid out as on the iPhone: German's QWERTZ, French's
  AZERTY, the Nordic, Baltic and Central European letters, Greek, Cyrillic and Georgian. Korean's letters join into
  syllables as you type, and Japanese is typed in romaji that turns into kana. The globe key switches to English and
  back. Chinese and Vietnamese type Latin letters for now.
- Speeds and distances follow your profile's units (Options › Regional settings): with miles, the speed, the speed
  limit, the trip, turn-by-turn and search show mph, miles and feet.
- CarPlay's screen has its black rounded corners, as in a real car, round the sidebar at the same gap all the way, on
  every truck's screen. The Dashboard's widgets and map, the apps' windows and the keyboard round their corners as
  the sidebar does, the margin round CarPlay is smaller and the same on every screen, and the apps keep their buttons
  clear of the corners. The cursor goes under the corners, never over them.
- WestPlay fits each truck's screen as it really is, laid out to its shape instead of stretched onto it: it was drawn
  8% too narrow on the Scania Smart Dash, and a little out of shape on the Smart Dash Advanced, Volvo FH, Iveco S-Way
  and the tablet. Nothing is cut off at the screen's edges any more on the DAF, Iveco, Renault T and Volvo FH, and
  the bottom of the screen is no longer smeared. The coaches' screens are shown in their exact shape too.
- The sidebar works as CarPlay's: one app of each kind, the one you used last: Maps, then your music app, then
  Phone or Messages, and the Calendar where the screen has room.
- New on Home: Calendar, in Apple's look, its icon showing the day; and Phone and Messages, which aren't ready yet
  and say so.
- Driving at 30 km/h or more without touching the screen for 30 seconds, the Dashboard's map grows to fill it, the
  widgets sliding away; touch the screen or slow down and they come back. It can be turned off in Settings ›
  Dashboard.
- Hold Volume up for two seconds to skip to the next song, Volume down to go back. A short press still changes the
  volume.
- WestPlay's keys (Alt+1, Alt+2, Alt+3 or your own) are kept from the game from the moment you press them until you
  let go, also where the game reads the keyboard through DirectInput: there, Alt+1 and Alt+2 also switched the
  game's camera out of the cab.
- A new map, drawn from the game's own roads and junctions: intersections and bridges stand at their real heights,
  flyovers and interchange ramps rising over the roads under them and bridges over the sea and wide rivers as high
  as they are in the game, the route, your truck and the destination flag going up with them. The 3D buildings have
  their real shapes (pitched roofs, towers, domes, a stadium's bowl), from the game's own models. The companion's
  Map page has switches for the 3D roads and the 3D buildings; with the buildings off they lie flat in their shapes.
  The map is prepared again once, and takes more room.
- The map keeps its roads and yards as you zoom out, the streets the game leaves off its own map included, with a
  no-entry sign at their entrance. A filling station shows its road and forecourt, a tunnel stays a tunnel through
  its junctions, and the grass round junctions no longer shows as road.
- The route line runs on your side of the road: on any road without a wide central reservation it ran down the
  middle, and took your truck's mark there with it.
- Maps' search opens without the keyboard, its panel reaching down the map; the keyboard comes up when you press the
  search field, and the panel stops just above it on every screen. Find nearby's labels keep long words whole on
  small screens.
- On TruckersMP, WestPlay finds the server you're really on: it took most players to be on Simulation 1, its other
  players and traffic with it. On TruckersMP's ProMods servers the map is ProMods', kept beside the other servers'
  map. The TruckersMP map is no longer prepared again every time you quit the game.
- WestPlay shows on Oyuncuyusbis' coaches' screens again: their new versions scramble their files, which WestPlay
  couldn't read.
- The game could crash as it started, while WestPlay set itself up in it: WestPlay read a graphics object it had
  just let go of.
- Preparing a map takes half of your processor, never all of it, and the companion holds still behind the game on
  every PC, taking no processor time from it.
- The setup's last screen has its third step again: hitting the road, after starting the game and getting in the
  truck.
- The companion's YouTube and Discord buttons have Patreon beside them.

## 2.1.4 (2026-10-28)
- The cursor on WestPlay's screen stays where you left it when you let go of the interaction key, and fades away
  five seconds after you last moved it, as it does when you stop moving it: it went the moment you let go.
- The tablet stays blank in a truck whose own screen shows WestPlay (a Scania S with the tablet fitted): with both
  showing, WestPlay was laid out for one screen and then the other on every frame, and slowed down until it froze.
- YouTube Music plays songs YouTube shows a warning before ("this video may contain disturbing images"), as
  YouTube already does: the song stood still at its start behind the warning, which had no one to press continue.
- YouTube Music gets past YouTube's "Before you continue" cookie page in the EU, the UK and Switzerland: it could
  stay on it, nothing loading. WestPlay answers it as Reject all does, in YouTube too.
- Over a light album cover, Now Playing's words go dark, in Apple Music and in the Dashboard's widget, the
  sidebar's too: they stayed white on the light colours.
- The cab's sidebar is almost a pill again, its corners round, with more room at its top and bottom so the clock
  stays clear of its round ends: 2.1.3 left it nearly square.
- Music keeps playing while the game shows, with another window in front of it or not: with Lossless Scaling
  (its window is in front of the game it scales) YouTube, YouTube Music, Spotify and Apple Music paused as if
  you had tabbed out. It pauses as the game is minimised, and with the game's menu, as before. WestPlay's
  keybinds (volume, play/pause) work there too: they went dead with another window in front.
- With the camera outside the truck, music no longer plays for a moment as if you were in the cab while you
  go between the game's menus: WestPlay took the cab, drawn again behind a menu, for the menu gone and the
  camera back inside. The music now waits for the game to run again.
- With the game run as administrator, WestPlay says so: the companion's Truck Screen page, and Maps when you
  start a route ("The game didn't answer" before). WestPlay can't see the game's route, guidance or weather then;
  start the game normally, not as administrator.

## 2.1.3 (2026-10-27)
- The WestPlay tablet has a new look: a slim aluminium tablet with a black glass front, at a real tablet's size
  (24.8 x 17.9 cm), WestPlay laid out in the shape of its screen. The tablet's model is Art_bor's (Sketchfab,
  CC BY 4.0).
- Hanging, the tablet is held by a clamp over its top edge, on a short, sturdy arm: the long thin bar it hung
  from is gone.
- On the tablet, WestPlay uses more of the screen: the margin round it is smaller, as the tablet shows all of
  WestPlay's picture.
- Every panel's corners are rounded the same, as the Dashboard's widgets are: the sidebar, the map, the apps'
  windows and the keyboard each had their own.
- The truck's screen no longer freezes on its last picture after the game runs again from its menu: in some
  players' games, WestPlay stopped seeing the screen being drawn and left it as it was until the next pause.
- YouTube's videos fill the player: a video could play small in its top left corner, most often the next one
  after the first.
- Maps takes less of your graphics card and processor, most of all in towns with their 3D buildings: it was
  drawn as often as your monitor refreshes (144 times a second or more on some), though the game shows at most 60
  of WestPlay's frames. It's drawn at most 60 times a second now.
- In a truck with the tablet, the companion says WestPlay is on the truck's screen: it kept saying it was waiting
  for the cab, and its switch for WestPlay's screen stayed greyed out.
- The companion's window holds still while it isn't in front: its floating screen kept drawing behind the game,
  taking up to two processor threads the game could use. It goes on the moment you click it.
- The cursor on WestPlay's screen follows the mouse at once: it was drawn by the screen itself and showed three or
  four frames late, more at a low frame rate. WestPlay now draws it straight into the frame the game shows, the
  same dot as before, in a few milliseconds.
- WestPlay's log says more when its screen is slow: every 10 seconds instead of every minute, the screen's own
  frame rate beside the frames Windows delivers, the companion window's share of the processor, and the game's
  window (fullscreen, borderless or a window, and when it's in the background).
- The companion says when YMN One, another CarPlay mod, is installed in the game: it takes over the truck's GPS
  screen, so WestPlay can't show there, and the screen turns pink while YMN One isn't running. It says which file
  to delete.
- YouTube videos no longer stop playing altogether with "This content isn't available, try again later": the way
  WestPlay asks for a video without the ad's wait sometimes got that answer, and was kept for every video after it.
  That way is now dropped for the video asked again YouTube's own way, so it plays.
- YouTube and YouTube Music work in the EU, the UK and Switzerland: YouTube's "Before you continue to YouTube"
  cookie page stood in for them, with no one to answer it. WestPlay answers it for you as Reject all does.
- YouTube plays videos it shows a warning before ("this video may contain disturbing images"), such as some songs'
  videos: WestPlay's player stayed on the warning, which had no one to press continue.
- Spotify shows all your Liked Songs, and every song of a long playlist or album: the list stopped at the first
  50 (Liked Songs and albums) or 100 (playlists). The rest now load as you scroll down, as in Spotify.

## 2.1.2 (2026-10-26)
- On TruckersMP, your own truck no longer shows on the map as another player's dot following you.

## 2.1.1 (2026-10-26)
- Setup no longer says WebView2 isn't working on PCs where it is: 2.1.0's check looked in the wrong place in the
  registry, so it stopped every install and update.

## 2.1.0 (2026-10-26)
- WestPlay's plugin loads in the game on PCs without Microsoft's Visual C++ Redistributable: the game said
  "unable to load" (0000007E) in its game.log, and there was no WestPlay on the truck's screen while the app ran.
- Spotify pauses with the game and plays on as you come back, fading in, every time: leaving the game and
  coming back quickly could leave the music stopped, and a song could start late.
- Pausing with an outside camera no longer plays the music clear for a moment, as if from inside the cab: it
  stays muffled as it fades out.
- Text Size has two smaller steps, and Home's app names and Settings' titles follow it; the sidebar keeps its
  size, as in CarPlay.
- When a YouTube video doesn't start within 20 seconds, the log says why, as YouTube's page tells it: whether YouTube
  lets it play, its error, and what the video player has received. For players whose videos never start.
- The companion says when your truck isn't one WestPlay shows in ("This truck isn't supported"), instead of
  waiting for the cab, and that fitting the WestPlay tablet brings WestPlay into any truck.
- Setup checks that Microsoft Edge WebView2 Runtime works on your PC before installing: without it WestPlay
  couldn't start at all (it closed at once, showing nothing). Setup now says so, offers Microsoft's page to
  install it from, and stops.
- WestPlay in any truck: the WestPlay tablet, which you fit in the truck shop (Accessories: Hanging Items, or as
  a dashboard set), shows WestPlay in trucks with no screen of its own, the truck's own screen keeping the game's
  navigation. Hanging, it's on a short bar from the top of the dashboard, upright and level in every truck; on a
  dashboard set, it faces you. It also stands on the toy spots of a dashboard set you've fitted, such as a table's. As with the trucks' own screens, the music sounds from outside the cab as it would through its
  walls. It's in every truck with hanging items, mod trucks too: a truck mod you install later gets it the
  next time you start the game. The tablet's model is Kedi739's, used with his permission.
- Maps are prepared again for players with certain mods: a small packed file in a mod could stop WestPlay from
  preparing any map at all, leaving the setup's map step waiting for ever and Prepare Maps Again gone. A map
  that can't be made now fails on its own, with a reason, and the other profiles' maps are still made.
- YouTube Music starts at the volume you last set, instead of at full volume every time.
- Spotify no longer plays in silence once its volume is down to nothing: the volume bar disappeared at 0 (and
  with it the button to unmute), and the volume you last set was never given back, so a song seemed to play
  with no sound. The bar now stays, at 0, and Spotify is set back to your volume when it starts.
- More map mods show on the map: ones made with an older map editor (such as Sud de France and Bourges
  Updated), and ones protected in a way WestPlay couldn't read (such as Crni Kal). WestPlay had left them out
  of your map; a map that left a mod out is prepared again by itself, others are kept as they are.
- WestPlay's log (app.log) is always kept now. Where Windows' ransomware protection (Controlled folder access)
  or an antivirus keeps WestPlay out of Documents, there was no log at all; it's now kept in WestPlay's own
  folder, saying why, and About shows where it is. Starting WestPlay again while it was running also emptied
  the log; it no longer does.
- WestPlay on the screens of Oyuncuyusbis' coaches: the Mercedes-Benz Travego 16 SHD, the MAN Lion's Coach and the
  Setra S 531 DT on each one's own dashboard screen, and the Setra S 516 HD/2 on its tablet (its "Gps" part, fitted
  in the truck shop), each shaped to its screen and drawn sharp. Install the coach's mod and WestPlay sets its
  screen up by itself.
- Music plays from the speakers of JuseeTV's Scania PGR, as fitted in the truck shop: its door speakers, the
  A-pillars' tweeters, the top console's centre speaker (or Dark Diamond's pair), and the rear walls with
  speakers (JS Customs, V8 Power, Dark Diamond, Lights + speakers). A rear wall's biggest units play the bass;
  its smaller ones, where it has them, a quiet fill a moment after the front, so the music stays in front of
  you and the cab sounds bigger. Parts you change count once the game saves.
- The Renault T's speakers as each interior has them: the two speakers on the back wall over the bed in every
  T, the A-pillars' tweeters, and the door speakers only in the 2024 interiors. In the older interiors the music
  comes from the back wall, as in the truck. The low sleeper's speakers are now where its cab has them, no longer
  a high sleeper's, and right-hand-drive Ts have them mirrored. A truck you've just bought or changed counts once
  the game saves.
- The MAN TGX (2020)'s speakers: a woofer low in each door, a smaller unit above it for the voices, and a tweeter
  on each A-pillar, in every cab (GM, GN, GX), right-hand drive too.
- WestPlay on the screens of the DAF XF Electric and XD (the XF's screen, with its DAF strip) and the Scania S
  BEV (the S's 7" screen, drawn sharp as the S's is).
- The DAF XD's speakers: the XF and XG's, where its cab has them. The XF Electric has the XF's, and the Scania S
  BEV the S's, and the Renault E-Tech T the T 2024's.
- The Mercedes-Benz Actros (2014)'s speakers: a woofer low in each door, a unit high over each door for the voices,
  and a tweeter on each A-pillar, in every cab. The Actros (2009)'s: a woofer low in each door and a unit at each
  front corner of the overhead shelf. The Scania R (2009) and Streamline's: a woofer in each door, a tweeter in
  each A-pillar. The Volvo FH16 (2012) has the FH's, and the FH16 (2009) a speaker in each door. The DAF XF (105)'s
  as each cab has them: A-pillar tweeters, and two pairs on the overhead shelf in the Super Space Cab or one
  overhead speaker in the Space Cab and Space Cab Plus. The DAF XF Euro 6's: door woofers and A-pillar tweeters, with
  two pairs on the overhead shelf in the Super Space Cab or one overhead speaker in the other cabs. The MAN TGX's:
  door woofers, and in the XXL two small speakers high in each side wall. The MAN TGX Euro 6's: door woofers, and in
  the XL a small speaker in each roof corner. The Renault Magnum's: a speaker in each roof corner, and tweeters under
  the overhead console. The Renault Premium's: a speaker high in each side of the roof, as each roof has it.
  The Iveco Stralis's: a speaker in each end of the overhead console, and in the high roofs a small one high on the
  passenger's side; the Iveco Hi-Way's: the console's two, and one high on each side.

## 2.0.3 (2026-10-23)
- Spotify plays on when you come back to the game: leaving it and coming back could leave Spotify playing in
  silence, or quieter each time, its volume stuck part way through the fade.

## 2.0.2 (2026-10-23)
- WestPlay works on older versions of the game too, such as 1.58: 2.0.1 found what it needs in every version
  but there, where the game is built a little differently.
- The Companion's Map page shows its maps and its Prepare Maps Again button while WestPlay removes an old map
  no profile plays any more: removing a big one takes minutes, and until it was done the page had nothing to
  show and the button was gone.

## 2.0.1 (2026-10-23)
- WestPlay works on other versions of the game, not only the current Steam one: it now finds what it needs in
  the game itself, whatever its version. The VR version and older versions such as 1.60 included, and it should
  keep working through game updates.

## 2.0.0 (2026-10-22)
- TruckersMP: WestPlay works there, its screens brought into the game by its plugin as in single player.
  Maps uses TruckersMP's own map (its HQ and event cities), prepared as soon as TruckersMP is found.
- TruckersMP: the other players show on the map, live around you and further out every few seconds, and
  traffic on your route shows on the blue line in yellow and red where trucks are bunched up, as you choose
  a route and as you drive.
- Maps at night in Apple Maps' own dark colours: slate-blue ground, lighter buildings, deep blue water, teal
  parks, and roads as light lines further out and dark bands closer in.
- Maps by day in Apple Maps' own light colours: cream ground, white streets, grey motorways, sky-blue water;
  the 3D buildings in the colour of the flat ones, their walls softly shaded rather than near black.
- Maps shows the buildings in 3D as you drive, in their own shapes and heights from the game's models (a
  tower's pod, a roof over the pumps) and in the colour of the flat ones, as Apple Maps does. A filling
  station's or a border crossing's roof is left out while you're under it. Every map is prepared again once.
- Filling stations, garages, services, hotels, recruitment agencies and company depots stand in 3D too, their
  own buildings from the game's models, rather than lying flat.
- Warehouses and malls the game builds from walls stand as whole buildings, and the details on their roofs no
  longer stand in rows on the ground.
- Filling stations on Maps: no more white blobs where a station stands beside the road, and the roads through
  stations on the road join on at their own width instead of stopping short.
- One-way service roads in the Balkans join their forks and stations smoothly on Maps, without a step at each join.
- Tunnels on Maps: roads through tunnels are drawn as a faint band, as Apple Maps draws them.
- Text Size in Settings › Appearance, as on iPhone: seven steps from smaller to larger, for the text in every
  app and the names on the map, the icons and artwork as they are.
- An equalizer in Settings › Sound, as on iPhone: Recommended or Custom, Low, Mid and High dragged up or down
  (up to 6 dB each way) for every player and every truck, with the song playing and its waveform moving under
  the curve as you set it.
- The Volvo FH's own speakers: music plays from the woofers low in its doors, with the bass from the panels on
  its back wall.
- With head tracking, the truck's speakers no longer crackle as the tracker's small wobbles turn the sound:
  it follows your head only as it really moves.
- A truck mod is no longer taken for a map mod, so it doesn't get a map of its own prepared for nothing.
- The Companion's Map page shows one progress number in its bar and its sidebar, never running ahead of the
  map being prepared.
- WestPlay removes the maps no profile plays any more (a profile deleted, its map mods changed), freeing their
  space.
- Handing a route to the game's GPS: WestPlay's hidden waypoints go only on real road pieces, never on a
  junction or a border crossing's lanes, and at border crossings and toll plazas the game picks the lane trucks
  use. Before, the screen could flash several times and the game end up on its own way.
- Maps offers routes again where it found none, such as on a toll plaza's approach.
- Routes never go along roads no vehicle may drive.
- With the game's Time zones option on (Only time or Full info), the clock shows the time where you are, as
  the game's clock does: it was an hour early in Finland, the Baltics, Romania, Bulgaria, Greece and Turkey,
  and an hour late in the UK and Portugal. With it off, the clock stays the game's time. Every map is prepared
  again once.
- Pausing the game (its menu, its map) gives the mouse back to the game, also with "Press once instead of
  holding" on: the menu couldn't be used. Back in the game, press WestPlay's key again to use the screen.
- A stop you add goes where it fits along the way, as the game's own map puts one: from A to F, adding D and
  then B gives A, B, D, F. Without a job, a stop no longer becomes the end of the route.
- With stops on the route, the arrival pill shows the time to the next stop beside the time to the end
  ("30 min | 3 h 5 min"); once you reach it, the time to the one after.
- Closing the game's menu, the music comes back as the game's picture does, not 1.5 seconds later when the
  truck moves on.
- "Press once instead of holding" works: once on, pressing WestPlay's key again didn't turn it off.
- Apple Music's lyrics no longer pile up: each song's words stayed on the screen under the next song's. Spotify's
  home no longer risks showing a shelf twice or leaving one out when several share a title.
- Apple Music's synced lyrics follow every song: on songs whose times Apple writes in seconds, the last line had
  always shown as the one sung.
- Back in the game, the music fades in as it starts playing again, instead of staying silent for two seconds
  first (Spotify, Apple Music and YouTube Music).
- Apple Music's lyrics follow the song again, and a song from your Library no longer shows "couldn't load" over
  its own lyrics part way through.
- In Maps, pressing Go no longer makes the search panel jump from side to side while the game takes the route.
- Desktop icons can be clicked again while WestPlay runs: an invisible window of its truck screen covered the top
  left of the main screen and took the clicks there.
- WestPlay in the Volvo FH (2021 and 2024, their DLCs): the real FH has CarPlay with its INFOHIGH package.
- On the Scania S and R's 7" screen, WestPlay shows whole and sharp: its bottom was cut off, everything was
  drawn too tall, and the game drew the screen at a quarter of its resolution. Its sidebar shows two recent
  apps; the Dashboard's arrival time goes to the top of its map, clear of the speed and zoom buttons, and its
  next turn fits its column; Spotify's shortcuts show two across, with their names whole.
- A search box's hint too long for it shows its start, not its end. In Spotify, nothing shows under the player
  bar at the foot.
- The Dashboard's map has zoom buttons, as Maps does. They fade away after 15 seconds without using the map,
  and come back as you point at it.
- Keybinds: the music's volume up and down (5% a press) and play/pause, from the game. By default, hold
  WestPlay's key and press 1 (volume down), 2 (play/pause) or 3 (volume up); any of them can be any key, alone or with WestPlay's key, in the
  Companion's Controls. The volume shows at the top of the screen as it changes, as CarPlay shows it. A key
  bound to WestPlay no longer does anything in the game while it's WestPlay's.
- WestPlay's key can be any key now, not only the four offered, and it can be pressed once to use the screen
  and again to stop, instead of held (Controls, "Press once instead of holding").
- Leaving the game (its pause menu, the map, another window), the music fades out over half a second instead
  of cutting off, and fades back in as you return. Pausing it yourself still stops it at once.
- Spotify starts at the volume you last set, instead of its own every time (YouTube, YouTube Music and Apple
  Music already did).
- After switching from a truck WestPlay supports to one it doesn't, holding WestPlay's key no longer takes
  the mouse from the game.
- Maps shows the rest areas made without a rest area's own building block, where the game offers sleep by the
  road: over a thousand more on the base map, about 1,800 more with ProMods, as the game's own map shows them.
  Every map is prepared again once.
- WestPlay finds your game's folder when the game is started with `-homedir` in its Steam launch options, so
  it reads your own profiles and their mods (ProMods and others) instead of an old folder in Documents.
- In Light mode, the other routes Go offers are drawn pale, as Apple's are, instead of staying dark.
- Maps has a compass right over its zoom buttons, as CarPlay's Maps does: its red mark and N turn with the
  map, always pointing north. Tap it and the map turns north up, seen from above, still following your
  truck; the arrow then brings the view from behind the truck back.
- At toll plazas, the route on the map goes through a booth trucks may use, as the game's GPS sends you (often
  the right-hand ones), instead of straight through a booth for cars only.
- One player at a time, as on a phone: starting music or a video in Apple Music, Spotify, YouTube Music or
  YouTube pauses whichever of them was playing, instead of both playing over each other.
- When WestPlay offers an update, each change in its notes shows whole, instead of being cut off after its
  first line.
- A wallpaper of your own that's a single picture works in Light and Dark mode alike. It had kept the screen
  (and its icons) in one look, dark or light by the picture's brightness, with no way to switch.
- A map mod WestPlay can't read no longer stops a profile's map: the map is made without it, and the Map page
  names it on the profile. Mods whose archives give wrong sizes for their files (a trick of protected mods,
  which the game reads anyway) are read in full.
- On a route, Maps' search and Find nearby offer only places along the rest of the route, nearest along it
  first, with how far along the route each is and what stopping there adds ("+5 min"): no more stops
  behind you. Adding one says what it added, in the game's own distance and time.
- Go offers the routes to a place first, as Apple Maps does: the fastest, the shortest, one on small roads or
  another way, each with its time and distance, drawn on the map. The one you pick is handed to the game's
  GPS, which follows it, held to it by as few waypoints as it needs (up to nine, in the middle of roads); if
  it won't follow, it takes its own way, with none of them left behind. Every map is prepared again once, for
  its routes. The routes show whole, beside the card; a route can be picked on the map too, by tapping it; Go
  sits in the picked route's row. After Go, the map is back on the truck at the zoom it had before. Another
  way no longer leaves a motorway at an interchange only to come straight back onto it.
- WestPlay's truck screens no longer need turning on in Mod Manager, for each profile: WestPlay's plugin
  brings them into the game itself, in every profile and in Convoy, and they're not in your mod list at all.
  The old WestPlay mod is taken out of the game's mod folder and out of your profiles when WestPlay updates
  (with the game closed); uninstalling WestPlay still takes everything out.
- On the Scania Smart Dash Advanced (12.9"), WestPlay is laid out for its own screen: everything is smaller
  than on the 10.1", so it no longer looks too large, with text a little larger than the 10.1"'s so Maps'
  small print stays easy to read. WestPlay's
  screens mod now carries its own copies of those interiors' definitions to tell the two apart. Its taller
  sidebar shows five recent apps.
- Apple Music, Spotify and YouTube Music open smoothly the first time after the screen comes on: their window
  grows out of the icon showing a saved copy of how the app first looks (its own loading screens, signed
  in), and the app takes its place once open, its content loading as usual.
- Closing the game (or the game crashing) stops the music: Apple Music, Spotify, YouTube Music and YouTube
  are closed with it, instead of playing on, unseen, through the truck's speakers with no game. The screen
  starts afresh with the next game.
- When WestPlay's app and its game plugin are of different versions (one updated, the other not yet), they
  no longer try to work together: they had misread each other, and typing could take the truck's driving
  keys.

## 1.2.0 (2026-10-19)
- With map mods (ProMods, Türkiye maps and others), the route follows the mod's own junctions and the
  Maps app gives its turns there, instead of only where the mod left the game's roads as they were.
- WestPlay's screen is drawn on the same graphics card as the game, not on whichever card Windows lists
  first (the slow built-in one on many laptops). If it picks the wrong one, choose another under Truck
  Screen › Graphics Card. About shows WestPlay's card and the game's.
- ProMods maps show all their junctions: about 16,000 were missing, leaving roads cut short (most visible
  with ProMods Maghreb). ProMods players' maps are prepared again once, after the update.
- Maps with ProMods' Middle East add-on can be prepared: one of its roads was taken for a road 116 km away,
  and preparing the map ran out of memory.
- Preparing a map takes about half the memory (ProMods: 4 GB down to 2.2 GB) and runs faster on PCs with
  more cores. A map that would need more memory than the PC can spare is stopped, and the Map page says why.
- A filling station two fuel companies stand by is always named after the nearer one.
- Map mods are layered on the map as the game layers them: the one higher in the Mod Manager wins where two
  change the same thing (WestPlay had them the other way round). Every map is prepared again once.
- The Maps app shows the map of the profile you've loaded, as soon as you load it. It had followed the profile
  with the newest save, so a profile not saved for a while showed another profile's map (and garages).
- After Prepare Maps Again, the Map page's progress bar is all the maps being prepared, each profile an equal
  share (ten profiles: 10% each), instead of saying it's done once yours is. Each profile's row shows its own.

## 1.1.3 (2026-10-18)
- In a convoy, WestPlay's clock, day and night, weather times and arrival times follow the convoy's time,
  as the cab's own clock does, instead of your own game's.
- Preparing a map shows how far it is all the way through, not only at a few points.

## 1.1.2 (2026-10-18)
- ProMods 2.84's map can now be prepared: its older parts, which 1.1.1 still couldn't read, are read too
  (checked against ProMods' own map, all 1,247 of its parts).
- If the screen mod can't be installed, the message says which step failed and where.

## 1.1.1 (2026-10-18)
- Maps from map mods made with an older version of the game's editor, ProMods 2.84 among them, can be
  prepared. Water painted by those mods may be missing for now.
- WestPlay finds the game's folder when it's in OneDrive but Windows' Documents points elsewhere (or the
  other way round), so the screen mod installs and your profiles and maps are found.

## 1.1.0 (2026-10-18)
- WestPlay now appears only in the trucks it's made for: the DAF XF and XG 2021, the Scania S and R, the
  Iveco S-Way and the Renault T 2024. Other trucks (the Mercedes-Benz Actros MP4, say) keep their own screen,
  and holding the key no longer takes their mouse. More trucks come with the tablet.
- WestPlay prepares a map for every profile, one after another, starting with the one you play. A profile
  whose map can't be prepared no longer leaves your other profiles without one, and the Map page shows each
  profile's map: ready, being prepared, or why it couldn't be.
- The Map page has a Prepare Maps Again button: every profile's map is made anew, one by one, failed ones
  included. The cab keeps showing your map until the new one is ready.
- Maps by HVT are recognised whatever they're called, so WestPlay says they aren't allowed instead of failing
  to prepare the map.

## 1.0.4 (2026-10-18)
- Setup no longer counts the Feldbinder and Krone trailer packs as map DLCs.
- The tutorial at the end of setup reads better: rewritten in Turkish, and clearer in English and every
  other language.

## 1.0.3 (2026-10-18)
- Spotify no longer goes silent after a pause, or by itself between songs, when it plays through the truck's
  speakers.
- Uninstalling removes everything you asked it to, your maps and sign-ins included, and no window flashes up.
- Signing out of a service finishes properly, without the button spinning on.
- A truck from a mod (Jasper's DAF 2021, say) counts as installed even when no profile uses the mod yet.

## 1.0.2 (2026-10-17)
- You can join a friend's convoy, or have them join yours, when only one of you has WestPlay: its mod is
  marked as optional in convoys.

## 1.0.1 (2026-10-17)
- A new version of WestPlay is offered as soon as you open it, whichever page it opens on.
- If WestPlay can't check for updates (no internet, say), it tries again in half an hour instead of six hours.

## 1.0.0 (2026-10-17)
- First release.
