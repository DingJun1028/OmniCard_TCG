# 首局單一路徑 First-Run Single Path

專家審查 P0-2／10：新手首局過載（192 圖鑑＋多模式＋170 節點同時出現）→ 首登單一路徑。

## 流程
0. **單一彈窗佇列**（`window.OmniModalQueue`，arena/spirit.js）：萬能精靈教學（300ms）先行、首局歡迎卡（500ms）排隊，關閉後依序開啟，任一時刻只顯示一個彈窗，不同時遮手牌／起手調度列；教學局開始時排隊中的精靈教學延後（下次載入／手動重播）。驗收 `tests/test-modal-queue.mjs`。
1. **歡迎卡**（僅新玩家）：單一主 CTA「開始教學局」＋「我是老玩家，跳過引導」。
2. **練習局**：自動切 CC01 低稀有度 24 張池＋OmniCard 正典模式＋隨機組牌，新手護盾 +3（log 明示）；手牌金框高亮（點按後消失）；串接萬能精靈教學。
3. **解鎖**：首局結算後全模式解鎖，結算卡導向關卡（星級獎勵）或留在戰場。

## 逐步解鎖
- 未完成首局前，底部導覽僅「戰場／設定」可用，其餘 🔒 停用（title 說明解鎖條件）。
- 老玩家偵測：已有精靈進度（`omnicard.spirit.v1` 教學完成或對局 >0）→ 靜默標記完成，不打擾。
- 狀態存 `omnicard.firstRun.v1`（stage/done/skipped）；`window.OmniFirstRun` 提供 state/skip/reset（reset 供 QA 重播）。
- 中英雙語；`prefers-reduced-motion` 關閉高亮動畫；引導層 only，不改規則數值（新手護盾為明示的引導加成）。
- 埋點：練習局開始記 `play_start{firstRun:true}`，與漏斗（page_view→tutorial_complete→match_complete）對齊。

## 驗證指標（專家建議）
首局完成率 ≥80%、首次出牌 <60 秒、教學每步流失 <10%（待埋點彙總後量測）。
