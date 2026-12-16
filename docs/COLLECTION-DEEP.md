# 收藏圖鑑深化（Collection Deep Dive）

完成度／缺卡清單／陣營收集與劇情融合。只讀既有本機收藏記錄
（`omnicard.collection.v1` 的 owned/seen），不改規則／數值／存檔、不發獎勵。

## 模組

- 純邏輯：`src/collection/collection-deep.mjs`（`analyzeCollectionDeep`）
- 競技場懶載：`arena/collection-deep.js`（經 achievements.js 鏈載入，
  不進首屏 eager；渲染於收藏冊 `collinfo` 之後，`renderCollection` 後重算）
- 測試：`tests/test-collection-deep.mjs`

## 判讀

- **完成度**：擁有／分母（現行 53，試玩限定 15 只記見過不計分母）、
  百分比、見過／未見、缺卡數、總張數與重複卡種數／多餘張數。
- **缺卡清單**：未擁有卡全列，排序＝見過優先 → 稀有度高優先 → ID；
  競技場顯示前 12 張。未知卡 ID 不計入分母。
- **陣營收集**：依陣營分組擁有／總數／百分比／缺卡，標示全收集陣營數
  與最接近全收集的陣營（缺最少者）。競技場陣營對照表同步
  `sets/omnicard-68/cards.json` 分母 53；未標示者歸「未標示」，不捏造。
- **稀有度／卡池分組**：同分組邏輯，供後續篩選與判讀。
- **劇情融合**：機制句＋劇情句，中英雙語；正典用字 JunAiKey／
  Core Bastion／封緘 Seal／奉獻 Devotion。空收藏／空分母明示不捏造進度。
- 回傳 `valuesChanged:false`、`reward:null`：純判讀，獎勵仍由
  收藏冊既有 18 獎勵軌（`src/collection/collection.mjs`）決定。
