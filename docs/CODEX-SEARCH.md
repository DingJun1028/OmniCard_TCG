# 卡牌圖鑑搜尋篩選深化（Codex Search）

關鍵字／費用／稀有度／機制篩選與劇情融合。只讀圖鑑（分母 53，
試玩限定不計）與收藏狀態，不改規則／數值／存檔、不發獎勵。

## 模組

- 純邏輯：`src/collection/codex-search.mjs`（`filterCodex`、
  `normalizeCodexCard`、`CODEX_MECHANISMS` 14 機制，同步
  `src/decks/deck-curve.mjs`）
- 競技場懶載：`arena/codex-search.js`（經 collection-deep.js 鏈載入，
  不進首屏 eager；渲染於收藏圖鑑深化之後，`renderCollection` 後重算）
- 測試：`tests/test-codex-search.mjs`

## 篩選

- **關鍵字**：空白分詞 AND、大小寫不敏感，比對編號／名稱／類型／
  陣營／稀有度／關鍵字／標籤／敘述／機制中英名。
- **費用**：精確值、`N+` 下限或 `{min,max}` 區間；費用缺失不命中
  費用篩選、不捏造。
- **稀有度**：精確比對（common→cosmic）。
- **機制**：14 機制以 id／中文／英文指定（速攻…治療，含封緘 Seal、
  奉獻 Devotion），由關鍵字／類型／敘述／標籤判讀。
- **狀態**（輔助）：owned／seen／unseen；未知卡 ID 不計入。
- 非法篩選值忽略並於 `invalidFilters` 與劇情句明示；無命中不放寬
  條件、不捏造卡牌。排序＝費用升冪 → 稀有度高優先 → ID。
- `facets` 回傳費用／稀有度／機制／狀態計數（以全圖鑑計）。
- 競技場未見卡僅以編號／費用／稀有度檢索，名稱與敘述不揭露；
  結果顯示前 24 張，清除篩選一鍵重置。
- **劇情融合**：機制句（圖鑑總數、啟用篩選、命中數）＋劇情句，
  中英雙語；正典用字 JunAiKey／Core Bastion／封緘 Seal／
  奉獻 Devotion。回傳 `valuesChanged:false`、`reward:null`。
