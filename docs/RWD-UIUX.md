# 競技場 RWD / UIUX / 美術一致性（2026-12-15）

呈現層 only：不改規則、數值、卡池、存檔格式。所有樣式集中在 `arena/index.html` 首個 `<style>` 末尾的設計系統層（後蓋前），舊樣式保留為 fallback。

## 設計代幣（單一視覺語言）
- 色票：午夜靛藍場域（`--bg0/1/2`）、金邊（`--gold/--gold-hi`）、青／紫能量（`--cyan/--violet`）、玉綠（`--teal`）；戰場、面板、卡牌、AVG 對話框、卡牌詳情、toast 共用同一組代幣。
- 圓角三級（8/12/16px）＋ pill；陰影與金色光暈統一；字體堆疊含 Noto Sans TC／PingFang TC／微軟正黑體，行高 1.5。
- 按鈕一種語言：藍色漸層＋青邊、hover 提亮、active 下壓；結束回合／AVG 繼續／詳情關閉為金色主行動；停用灰階沿用 QA3。
- 卡牌一體成型圓角框＋青邊，選取金框光暈；陷阱紫框、已擁有金框；手牌與詳情圖 `object-fit:contain` 完整呈現、單位圖等比例裁切（`cover`＋top），**永不拉伸變形**。
- 頂欄 sticky＋毛玻璃，標題金→青漸層字；環境列金色光帶；單位區靛藍光暈＋三格虛線。

## 對話框細節
- AVG 劇情：底部對話框金邊圓角、說話者金色名牌 pill、台詞 15px／行高 1.65／最小高度防跳動、選項全寬列 hover 金邊、「繼續」金色主鈕、立繪金框圓角等比例。
- 卡牌詳情：毛玻璃遮罩、金邊圓角盒、`max-height` 以 `100dvh`＋safe-area 計算、內部捲動不穿透（`overscroll-behavior:contain`）、關閉鈕全寬金色；`aria-label`、開啟自動聚焦關閉鈕、Tab 焦點陷阱、關閉還原焦點、Esc／點遮罩關閉（既有）。
- Toast：金邊 pill、safe-area 頂距、非阻擋（既有行為不變）。
- 面板：靛藍漸層＋功能區卡片化（邊框／圓角／陰影），標題金色；底部導覽選取金色光帶＋上緣金線。

## RWD 斷點
| 範圍 | 版面 |
|---|---|
| ≤360px 小手機 | 單位卡 64px、手牌 84px、導覽 11px（英文 10px）、主堡圓 34px |
| 361–480px 直立手機（主場景） | 480px 上限、戰場優先、底部導覽 7 項 |
| ≥481px 大手機／小平板 | 上限 560px、單位卡 84px、手牌 104px |
| ≥768px 平板／桌面 | 上限 760px、收藏格 132px、單位卡 96px、手牌 116px、hover 上浮 |
| 橫向且高 ≤500px | 單位圖縮高、AVG 立繪 96px、戰場不強制撐高 |
| 全域 | `viewport-fit=cover`＋safe-area（瀏海／Home indicator）、觸控目標 ≥44px、導覽 ≥56px、`prefers-reduced-motion`、`forced-colors`（既有） |

## 驗證
- `tests/test-rwd-uiux.mjs`：代幣／斷點／safe-area／對話框／焦點陷阱／不變形斷言。
- 既有 `test-en-nav`、`test-drag-arrow` 回歸；arena inline JS `node --check`。
- 未做：真機截圖 QA（各斷點寬度、AVG 對話框、詳情聚焦）待 DingJun 真機確認。
