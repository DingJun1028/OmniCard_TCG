# 聯盟後端本機版（2026-12-16）

「聯盟後端」先以本機版落地：不建伺服器、不自動上傳、不蒐個資。
跨玩家數字只來自玩家**自願匯出**的 JSON，由營運者在本機彙總。

## 三件事

1. **?ref 歸因**：`?ref=` 值限 `[a-z0-9_-]{1,32}`，其餘歸 `direct`；
   `refFirst`／`refLast` 保留首次與最近渠道，逐渠道拆
   page_view → play_start → match_start → match_complete → share_click 與各段轉換率。
2. **分享挑戰轉換**：挑戰連結落地記 `challenge_view`，接受挑戰記
   `challenge_accept`（舊版 `share_click{kind:'challenge_accept'}` 相容計入）；
   結算卡分享記 `result_card`。轉換率 = accept / view。
3. **自願匯出彙總**：設定頁可多選匯入自願匯出 JSON，本機彙總後可再匯出彙總檔。
   只接受 `voluntary:true` 且含 events 的檔案，其餘計 `rejected`，不猜、不補。

## 隱私邊界

- 事件白名單清洗：只留事件名、清洗後 `ref`、`kind`、`win`；
  anonId／email／name／ip／牌組／手牌等一律丟棄（`sanitizeEvent`）。
- 無匿名 ID 可去重：同一玩家重複匯出會重複計數，彙總檔明示此警告。
- 全程本機：無 fetch／sendBeacon／XMLHttpRequest；匯入檔案不離開裝置。
- 真正的伺服器後端（自動歸因、去重、聯盟分潤）需另行核准才建，未假裝有。

## 實作

- 純邏輯：`src/affiliate/affiliate-local.mjs`
  （`cleanRef`／`sanitizeEvent(s)`／`affiliateSummary`／
  `aggregateVoluntaryExports`／`voluntaryAffiliateExport`）
- arena 鏡像：`arena/affiliate-local.js`（`window.OmniAffiliate`），
  設定頁埋點區顯示聯盟歸因摘要＋匯入彙總＋匯出彙總。
- 驗證：`tests/test-affiliate-local.mjs`。
