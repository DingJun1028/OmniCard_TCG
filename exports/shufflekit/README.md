# ShuffleKit 192 卡匯入檔

- `omnicard-192-shufflekit-import.csv`：UTF-8 BOM，首列欄名，192 列（維度信使 124＋OmniCard 68），ShuffleKit File → Import 直接匯入。
- `omnicard-192-shufflekit-import.json`：同內容 JSON 陣列。
- 欄位：Unique_ID, Pool, Card_ID, Card_Name, Card_Type, Subtype, Faction, Mana_Cost, Attack, Health, Rarity, Theme_Style, Keywords, Rules_Text, Flavor_Text, Artwork, Quantity
- `Unique_ID` 為跨池唯一鍵（兩池 Card_ID 有 24 個重複編號，如 DC01-001）；匯入比對請用 Unique_ID 或 Card_Name，勿只用 Card_ID。
- `Artwork` 對應 192 卡面圖檔名（192/192 配對成功），與 omnicard-192-cards.zip 內檔名一致。
- OmniCard 68 稀有度映射 C/U/R/SR/L/SSR、Theme_Style 依元素映射至 9 主題；母牌已正典為「萬能元鑰核心」。
- Quantity=1；需要展開份數時改此欄。
- 另附分池檔 `courier124-shufflekit-import.csv`（124）與 `omnicard68-shufflekit-import.csv`（68），可分開匯入避免跨池同編號混淆。
- 本地 CLI validate 為 124 池 schema（稀有度僅 C/R/SR/SSR/UR/SEC、Card_ID 唯一），合併檔會報跨池重複編號與 U/L 稀有度；ShuffleKit 本身欄位自訂不受限，比對鍵用 Unique_ID。
