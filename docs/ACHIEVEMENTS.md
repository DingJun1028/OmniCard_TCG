# 成就系統（2026-12-17）

對局／連勝／牌組／劇情四類共 18 枚成就與稱號劇情融合，只讀既有本機記錄，不改規則、數值、存檔，不發獎勵（`reward: null`，不動經濟）。

- 純邏輯 `src/engine/achievements.mjs`：`analyzeAchievements/achievementMetrics/achievementTitle/ACHIEVEMENTS/ACHIEVEMENT_TITLES`。
- 資料來源：`omnicard.deckrecords.v1`（上限 200 場）、`omnicard.campaign.v1` 星級（每關夾 0–3、通關上限 34、總星上限 102）、`omnicard.deckslots.v2`（8 槽）；非法記錄剔除，不猜測、不捏造。
- 對局：第一封信／郵路首勝／十勝／五十勝郵戳／百局信使。
- 連勝：三連封緘／五連郵路／十連奉獻（最佳連勝）。
- 牌組：三套／五套郵袋（不同牌組）、雙賽制信使（Standard＋Legacy DC01 皆勝）、本命牌組（單套 20 場）、八槽滿載。
- 劇情：正傳啟程／十關郵路／正傳全通（34 關）、五十星／滿星傳奇（102 星）。
- 每枚顯示進度 value/target、剩餘與解鎖狀態；最接近成就（進度比最高）提示。
- 稱號：郵路新芽→封緘學徒→奉獻行者→JunAiKey 守望者→郵路傳奇候補，顯示下一稱號距離。
- arena 懶載副本 `arena/achievements.js`，經 `arena/career.js` 動態載入（不進首屏 eager 預算）；渲染於生涯戰績下方，結算後延遲重算。
- 中英劇情融合：機制句＋郵戳、Core Bastion、封緘 Seal／奉獻 Devotion、JunAiKey。
- 測試 `tests/test-achievements.mjs`。
