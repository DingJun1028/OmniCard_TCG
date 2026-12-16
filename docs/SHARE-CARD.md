# 結算分享卡 P1（2026-12-16）

專家審查 P1「分享迴圈」：對局結算後一鍵產分享卡圖，帶 `?ref=share` 渠道標記回流（接 #71 埋點）。

## 功能
- 結算（勝／敗）後戰場出現「📸 分享結算卡」鈕；新對局自動清除。
- Canvas 產 1080×1350 PNG：勝負、回合、雙方主堡血量（＋護盾）、自訂牌組碼（勾用且合法 30 張時，`OMNI-DECK-1.`）、`?ref=share` 連結；午夜靛藍＋金邊＋青紫能量（同 RWD 設計代幣），文字不遮擋、等比例不變形。
- 分享順序：Web Share 附圖（`navigator.canShare({files})`）→ 下載 PNG → 複製文字；使用者取消分享不觸發下載。
- 埋點：點擊記既有 `share_click`（本機匿名、不上傳）；不改規則、數值與存檔格式。

## 程式
- 純邏輯 `src/share/share-card.mjs`：`buildSharePayload/shareUrl/shareFileName`，arena 內嵌同步繪製（同既有模式）。
- 測試 `tests/test-share-card.mjs`。

## 挑戰連結（專家建議 #9，2026-12-16）
- 分享連結進化為 `?ref=share&challenge=<replaySeed>&deck=<OMNI-DECK-1.…>`（無自訂牌組時省略 `deck`）；分享文字與卡圖同步顯示挑戰種子與牌組碼。
- 落地頁顯示「收到挑戰」：接受挑戰以同種子 `newGame(seed)` 開局（同洗牌種子；卡池／預組仍為接收者目前設定）；附牌組碼時可一鍵預覽匯入（走構築器既有合法性預覽，未確認不覆寫）。
- 自願 analytics 匯出漏斗：設定頁摘要顯示 page_view → play_start → match_start → match_complete → share_click 各段計數與轉換率；匯出 JSON 含 `voluntary:true`、summary、funnel、events，仍只存本機、玩家自願匯出、絕不自動上傳。

## 未做（後續）
卡圖嵌卡面美術／QR code、結算卡嵌回放連結、每日挑戰分享卡。（回放定點連結＋逐步解說已於 2026-12-17 完成，見 docs/REPLAY-SHARE.md）
