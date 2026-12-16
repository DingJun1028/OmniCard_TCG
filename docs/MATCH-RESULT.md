# 對局結算深化（2026-12-17）

勝負原因判讀／關鍵回合／牌組表現與劇情融合，只判讀不改規則、數值或存檔。

- 純邏輯 `src/engine/match-result.mjs`：`analyzeMatchResult/reasonOf/keyTurns/deckPerformance/RESULT_REASONS`。
- 勝因：擊破主堡／主堡被擊破／對手空抽／我方空抽；資料不足或不一致時 `unknown`，不猜測。
- 關鍵回合：自回放步驟判讀首傷、最大主堡差擺盪、最大落後／領先、落後 ≥8 逆轉、斬殺步；無回放明示無法判讀。
- 牌組表現：打出張數／佔比、不同卡數、平均費用、類型與機制（封緘 Seal／奉獻 Devotion／護盾／抽牌等）計數；未知卡計入 unknown 不捏造。
- 節奏：≤6 回合快攻、7–10 中速、>10 長局；主堡差 ≤5 標接近局並建議勿大改牌組。
- arena 懶載副本 `arena/match-result.js`，經 `arena/deck-curve.js` 動態載入（不進首屏 eager 預算）；包裝 `settle` 於結算後在分享區下方渲染判讀，新對局清空。
- 中英劇情融合：機制句＋信使郵路、JunAiKey、Core Bastion、封緘／奉獻。
- 測試 `tests/test-match-result.mjs`。
