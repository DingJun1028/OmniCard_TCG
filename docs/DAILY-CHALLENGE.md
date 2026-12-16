# 每日挑戰 P1（2026-12-16）

專家審查 P1「回流理由」：每日一場固定挑戰，給玩家每天回來的理由。

## 功能
- 入口：「關卡」分頁頂部 📅 每日挑戰卡（日期、挑戰名、敵主堡、連續天數、最佳勝場回合）。
- 固定內容：以 Asia/Taipei 日期為種子（FNV-1a + mulberry32），8 套固定預組輪替
  （DC01 三神/鐵壁/日珥/冥河＋124 奧林匹斯/瓦爾哈拉/赫利奧波利斯/高天原），敵主堡 26–32。
- 公平性：開局洗牌、雙方起手、AI 調度、奧義抽選與玩家調度重抽皆由當日種子決定，
  同日所有玩家開局一致；對局中 AI 隨機與玩家決策不固定（非完整回放種子）。
- 計分：每日首次結算計分——勝 +30 碎片／敗 +10 碎片；連續完成每 7 天卡包 +1。
  同日重打為練習（只記 attempts，不改結果、不重複發獎，防刷）。
- 連續天數：以完成（勝或敗）計，今日未打時自昨日起算，斷一天歸零。
- 存檔：`omnicard.daily.v1`（結果/嘗試/最佳勝場回合），納入存檔匯出入白名單；
  損壞或非法日期資料讀取時清洗。
- 埋點：開始記既有 `mode_enter{panel:'daily'}`，開局/完成沿用 match_start/match_complete（本機匿名、不上傳）。
- 不改規則、卡牌數值與既有存檔格式；獎勵有界（每日上限 30 碎片＋每 7 天 1 包）。

## 深化（週目標／連勝劇情機制融合）
- 週目標（週一為週始，台北日曆）：完成 3 天「三日郵路」／勝 2 場「雙捷信標」／
  完成 3 種預組「三域巡郵」／完成 5 天「五日鐵壁」／勝 4 場「四神週冠」。
  只給稱號與劇情回饋（`reward:null`），**不發碎片/卡包、不改經濟數值**；
  既有每日勝 +30／敗 +10、連續 7 天卡包 +1 維持原樣。跨週自動歸零重計。
- 連勝里程碑：3「三日連郵」／7「七日封緘」／14「雙週冥河」／30「月郵主堡」，
  顯示已達稱號＋劇情句與下一里程碑還差幾天；勝敗皆計連續（同既有規則）。
- 機制劇情融合：8 套挑戰各有「機制：…・劇情：…」中英雙語，與預組打法/卡面功能相應
  （封緘控費、奉獻換牌、信標標記、星輝兌換等，正典用字 JunAiKey/Core Bastion/Seal/Devotion）。
- 呈現：每日挑戰卡下方週目標進度（✅/⬜ x/goal）＋下一個目標＋連勝里程碑；
  邏輯懶載 `arena/daily-deep.js` 不進首屏（eager 預算守門）。

## 程式
- 純邏輯 `src/daily/daily-challenge.mjs`：`taipeiDateKey/dailySeed/mulberry32/dailyConfig/recordDailyResult/streakOf/sanitizeDaily`，arena 內嵌同步（同既有模式）。
- 深化純邏輯同檔：`WEEKLY_GOALS/STREAK_MILESTONES/DAILY_STORY/weekStartOf/weeklyProgress/streakMilestone/dailyStoryOf`；`recordDailyResult` 回傳附加 `weekly/milestone`（獎勵欄位不變）。arena 同步副本 `arena/daily-deep.js`（懶載）。
- 測試 `tests/test-daily-challenge.mjs`、`tests/test-daily-deep.mjs`。

## 未做（後續）
每日挑戰專屬分享卡、排行榜（需後端驗證）、挑戰連結直達（`?daily=`）。
