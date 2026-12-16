# 生涯戰績頁（2026-12-17）

總勝率／賽制分佈／連勝紀錄／常用牌組與劇情融合，只彙總本機對局記錄，不改規則、數值或存檔。

- 純邏輯 `src/engine/career.mjs`：`analyzeCareer/streaks/formatSplit/favoriteDecks/careerTitle/CAREER_TITLES`。
- 資料來源：既有 `omnicard.deckrecords.v1`（上限 200 場）；非法記錄剔除、賽制未記錄歸 unknown，不猜測、不捏造。
- 總計：場次／勝敗／總勝率、近 10 場勝率與前 10 場差（pp）、平均回合。
- 連勝紀錄：目前連勝／連敗、最佳連勝、最長連敗。
- 賽制分佈：Standard／Legacy DC01／未記錄的場次佔比與勝率，主戰賽制判讀。
- 常用牌組：依牌組 ID（隨機牌組以名稱）聚合前 5，場次佔比與勝率。
- 稱號：初行信使→郵路熟手→封緘行者→奉獻守望者→JunAiKey 信使→郵路傳奇，顯示下一稱號距離；樣本 <10 場明示不足、不下結論。
- arena 懶載副本 `arena/career.js`，經 `arena/match-result.js` 動態載入（不進首屏 eager 預算）；渲染於牌組 ID 區下方，結算後延遲重算（待記錄寫入）。
- 中英劇情融合：機制句＋信使郵路、JunAiKey、Core Bastion、封緘 Seal／奉獻 Devotion。
- 測試 `tests/test-career.mjs`。
