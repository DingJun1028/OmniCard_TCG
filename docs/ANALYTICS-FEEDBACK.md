# 埋點回饋閉環（2026-12-15）

專家審查 P0-1／11 落地：最小事件集＋渠道來源標記＋遊戲內回饋入口統一導向
`DingJun1028/OmniCard_TCG` Issues（取代舊 OmniCard 模板）。

## 隱私邊界（先講清楚）

- 事件只存玩家本機 `localStorage`（`omnicard.analytics.v1`，上限 500 筆），**不上傳任何伺服器**。
- 匿名本機 ID 只在本機匯出檔內；回饋 Issue 預填**不含**匿名 ID、不含手牌／牌組內容。
- 因此目前能算的是「單一裝置漏斗」；跨玩家彙總需玩家自願匯出 JSON 附在回饋，
  或日後另行核准後端端點（未建、未假裝有）。

## 事件集（9）

| 事件 | 觸發 |
|---|---|
| `page_view` | 競技場載入 |
| `return_visit` | 非首次造訪（visits > 1） |
| `play_start` | 本次造訪首次 pointer／鍵盤互動 |
| `tutorial_complete` | 萬能精靈教學關閉且 `tutorialDone`（含 `skipped` 標記） |
| `match_start` | 新對局（含載入時首局 `initial:true`） |
| `match_complete` | 結算（`win`、回合、關卡） |
| `mode_enter` | 底部分頁切換（`panel`） |
| `feedback_click` | 點回饋鈕 |
| `share_click` | 點分享回放 |

每筆附：時間、`ref`、卡池、模式／關卡、語言、回合。

## 渠道標記

招募連結一律帶 `?ref=`，值限 `[a-z0-9_-]{1,32}`，其餘歸 `direct`：

- LINE：`?ref=line`
- Threads：`?ref=threads`
- Facebook 中文／英文：`?ref=facebook-zh`／`?ref=facebook-en`
- itch.io：`?ref=itch`
- GitHub Pages：`?ref=github`

首次與最近渠道分別記 `refFirst`／`refLast`，漏斗可依渠道拆點擊→開局→首局完成。

## 回饋閉環

- 頂欄常駐「💬 回饋」＋設定頁埋點區回饋鈕，開啟 OmniCard_TCG Issues 新建頁，
  預填分類（bug／平衡／介面／教學／其他）、嚴重度（P0／P1／P2）、重現步驟，
  與版本／模式／卡池／語言／渠道／回合／回放步數。
- 設定頁可匯出埋點 JSON、複製摘要、清除本機埋點。
- 處理節奏（人工）：分類＋嚴重度標籤 → 首次回覆 → 修復後回覆原回報者；
  目標仍為 M4 有效回饋 30 則。

## 驗證

`tests/test-analytics-feedback.mjs` 靜態斷言事件集、渠道清洗、回饋預填、
不上傳（無 fetch／sendBeacon）、匯出／清除入口。真機截圖 QA 待合併後於 itch.io 複驗。
