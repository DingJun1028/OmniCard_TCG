# ShuffleKit 卡牌管理 CLI / API

ShuffleKit 無現成連接器/技能；本工具依 `shufflekit.pdf` 規格自建，零相依（Node ≥ 18）。
卡池正典預設 `sets/dimension-courier-124/cards.json`，亦可 `--file` 指向 CSV/JSON。

## 規格摘要（shufflekit.pdf）

- 畫布 750×1050px @300DPI（63×88mm），出血四周 36px/3mm，安全區 678×978px（距邊 ≥4mm）
- 垂直區塊（2026-12-15 定版，正典 12/48/28/12）：標題 12% / 插畫 48% / 類型姿態 6% / 技能風味 22% / 數值卡號 12%
  （註：原 shufflekit.pdf 規格 9/51/6/26/8 之插畫 51% 不再採用；破框限傳說以上 legendary/mythic/cosmic（2026-12-15 定版））
- 欄位綁定：`{{Mana_Cost}} {{Card_Name}} {{Rarity}}` / `{{Artwork}}` /
  `{{Card_Type}} {{Faction}} {{Subtype}}` / `{{Keywords}} {{Rules_Text}} {{Flavor_Text}}` /
  `{{Attack}} {{Card_ID}} {{Health}}`
- 9 Theme_Style 條件邊框：Platinum_Teal、Silver_Mono、Auric_Gold、Urban_Green、Aegis_Indigo、
  Solar_Amber、Styx_Obsidian、Ares_Crimson、Ocean_Abyssal（色票見 `spec` 指令）
- 空值隱藏：`Attack != ""`、`Health != ""`、Keywords 為 `—` 時隱藏
- 卡背雙版本：主牌庫深靛藍黑 #0F172A；覺醒額外區珍珠月白 #F8FAFC
  （Card_Type 為覺醒隨從/雙神合體/覺醒首領時自動指派）
- 匯出：Include 3mm Bleed + Crop Marks；紙材 **350gsm 黑芯**（2026-12-15 定版，310–330gsm 不再採用）；CSV 維持 UTF-8 with BOM

⚠ 現行 124 卡 CSV 無 `Artwork` 欄，ShuffleKit `{{Artwork}}` 綁定將為空；
`export --with-artwork` 可補空欄，`validate` 會警告缺圖張數。

## CLI

```bash
node tools/shufflekit/shufflekit.mjs list [--type 隨從] [--rarity SSR] [--theme Platinum_Teal] [--search 荷米斯] [--json]
node tools/shufflekit/shufflekit.mjs get DC01-001
node tools/shufflekit/shufflekit.mjs add --json '{"Card_ID":"DC01-125",...}'
node tools/shufflekit/shufflekit.mjs update DC01-001 --set Mana_Cost=4
node tools/shufflekit/shufflekit.mjs remove DC01-125 --yes
node tools/shufflekit/shufflekit.mjs import dimension_courier_shufflekit_master_124.csv   # 預設 upsert，--replace 全換
node tools/shufflekit/shufflekit.mjs export --out shufflekit.csv [--with-artwork]
node tools/shufflekit/shufflekit.mjs validate    # 重複 ID/稀有度/主題/數值/長文字/缺圖
node tools/shufflekit/shufflekit.mjs checklist   # 渲染與送印檢查清單（依卡池實算）
node tools/shufflekit/shufflekit.mjs spec        # 完整規格 JSON
```

## HTTP API

```bash
node tools/shufflekit/shufflekit.mjs serve --port 8787   # 僅綁 127.0.0.1，變更即落盤
```

| 路由 | 說明 |
|---|---|
| `GET /health` `/spec` `/validate` `/checklist` | 狀態/規格/驗證/檢查清單 |
| `GET /cards?type=&rarity=&theme=&faction=&search=` | 篩選列表 |
| `GET /cards/:id` | 單卡 |
| `POST /cards` | 新增（重複 ID 回 409） |
| `PUT\|PATCH /cards/:id` | 更新 |
| `DELETE /cards/:id` | 刪除 |
| `POST /import?mode=upsert\|replace` | JSON 陣列或 `text/csv` 匯入 |
| `GET /export.csv?artwork=1` | UTF-8 BOM CSV 匯出 |

## 測試

```bash
node tests/test-shufflekit.mjs
```
