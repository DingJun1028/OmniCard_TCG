# 卡牌卡面／卡背設計稿（2026-12-14）

設計稿為向量 SVG（文字檔、可版控、任意尺寸等比例縮放不變形），與 ShuffleKit 管線（`docs/SHUFFLEKIT.md`）及收藏獎勵（`docs/COLLECTION.md`）對齊。

## 檔案

| 檔案 | 用途 |
|---|---|
| `assets/card-design/card-face-template.svg` | 卡面範本（欄位綁定 `{{Mana_Cost}}` 等同 ShuffleKit） |
| `assets/card-design/card-back-main.svg` | 主牌庫卡背「信使紋」（深靛藍黑 `#0F172A`） |
| `assets/card-design/card-back-awakening.svg` | 覺醒額外區卡背「信使紋・月白」（珍珠月白 `#F8FAFC`＋光環） |
| `src/card-design/card-design.mjs` | 設計常數、卡背指派、cover 裁切函式 |
| `tests/test-card-design.mjs` | 比例／版式／指派斷言 |

## 卡面版式（正典 12/48/28/12）

畫布 750×1050px @300DPI（63×88mm）、出血四周 36px/3mm、安全區 678×978px、圓角 42px。

- **標題區 12%（126px）**：左上費用圓（扇形掃視起點）、卡名、右上稀有度；費用修正顯示原值→現值＋▲▼◆（沿用 OmniCard 佈局增補）。
- **插畫區 48%（504px，框 638×464）**：`{{Artwork}}` 以 `preserveAspectRatio="xMidYMid slice"`（cover）等比例裁切填滿，**永不拉伸變形**；破框僅限 legendary/mythic/cosmic（待裁決範圍）。
- **類型＋規則區 28%（294px）**：類型・陣營一行；關鍵字 chips 第一行、一效果一段、數字非僅以顏色區分、風味文以金線分隔；最小字級 6.5–7pt。
- **底部區 12%（126px）**：左攻擊、中央卡號、右生命；空值隱藏（法術／陷阱／環境無攻防），JunAiKey 以忠誠取代攻防、不可被攻擊指定。

> 衝突待裁決：ShuffleKit 規格區塊為 9/51/6/26/8（插畫 51%），正典卡面 v2 為 12/48/28/12（插畫 48%）。本設計稿採正典 48%；若 DingJun 裁決改 51%，只需調整 `FACE_ZONES` 與範本 y 座標。

## 卡背雙版本（信使紋）

共同紋樣：中央萬能元鑰（金鑰匙＋青菱形鑲嵌）、左右對稱羽翼（荷米斯）、月桂環、維度之間同心環（虛線軌道）、雙層邊框（金＋青）、底部「萬能卡牌／維度信使／OMNICARD · DIMENSION COURIER」。

- **主牌庫**：深靛藍黑 `#0F172A`→`#1E293B` 放射漸層，金 `#D4AF37`＋青 `#0ABAB5` 紋樣，月白字。
- **覺醒**：珍珠月白 `#F8FAFC`→`#ECFEFF`，深金 `#B8860B`＋深青 `#0E7490` 紋樣，深靛字，外加覺醒光環雙環；與主牌庫一眼可分（覺醒區 4 張不進主牌組，見 `docs/AWAKENING.md`）。
- **指派規則**：`Card_Type` 為覺醒隨從／雙神合體／覺醒首領 → 覺醒月白卡背，其餘 → 主牌庫信使紋（`cardBackFor()`，與 ShuffleKit spec 一致）。收藏二階獎勵「信使紋卡背」即主牌庫版。

## 框體系統

- 收藏獎勵框（外觀、不影響數值）：晨曦／稜鏡／宇宙（一至滿冊階）＋真見／信約／終始（收藏分 50/100/200）。
- 9 Theme_Style 條件邊框：Platinum_Teal、Silver_Mono、Auric_Gold、Urban_Green、Aegis_Indigo、Solar_Amber、Styx_Obsidian、Ares_Crimson、Ocean_Abyssal（色票以 ShuffleKit `spec` 為準）。
- 正典用字：JunAiKey／主堡 Core Bastion／奉獻 Devotion；封緘英文名 Seal（暫用）vs Embargo 待裁決。

## 圖片不變形鐵律

- 所有 SVG `viewBox="0 0 750 1050"`＋`preserveAspectRatio="xMidYMid meet"`；插畫 `slice`（cover 裁切）。
- 程式面 `fitArtwork()` 單一 scale 等比例縮放＋置中裁切，測試斷言寬高比不變。
- 匯出送印：Include 3mm Bleed + Crop Marks；紙材 350gsm 黑芯（正典）vs 310–330gsm（維度信使規格）待裁決。

## 待 DingJun 裁決

1. 插畫占比 48%（正典，現行）vs 51%（ShuffleKit）。
2. 破框適用稀有度範圍（暫定 legendary/mythic/cosmic）。
3. 紙材 350gsm vs 310–330gsm；封緘 Seal vs Embargo。
4. 母牌異圖／背景「維度之間」美術素材遷移（收藏獎勵現僅解鎖記錄）。
