# 平台最佳實踐審核（2026-12-15）

範圍：競技場與圖鑑的效能、無障礙、安全、UX、測試。規則、卡池、存檔格式不變。

## 已實作
- 安全：CSP（`object-src 'none'`、`base-uri/form-action 'self'`）、referrer policy；回放分享連結與本機回放先經 `sanitizeReplay` 型別/長度正規化，畸形資料不再使渲染崩潰。內嵌腳本仍需 `'unsafe-inline'`，屬已知限制。
- 無障礙：跳到戰場連結、可見焦點、44px 觸控目標、底欄 `aria-current`、面板 `aria-hidden` 同步、狀態 live region；可點卡片/收藏卡/地圖格可鍵盤聚焦並以 Enter/Space 觸發；Esc 關閉卡面詳情與圖鑑放大；forced-colors 與 reduced-motion 全域支援。
- UX：圖鑑搜尋/群組有標籤、結果數 live region、放大檢視 dialog 語意。
- 效能：卡圖 `decoding="async"`、`fetchpriority="low"`，維持 lazy loading 與 5/7 等比例不變形。
- 測試：`tests/test-best-practice-platform.mjs` 鎖定上述基線。

## 後續建議（未在本 PR）
- 將內嵌事件逐步改為 addEventListener 後移除 CSP `'unsafe-inline'`。
- 以真機螢幕閱讀器與 Lighthouse 做發布前驗收；本 PR 未宣稱已完成真機 QA。
