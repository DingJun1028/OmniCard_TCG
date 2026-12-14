# 參考素材盤點（2026-12-14 上傳三檔）

## 1. dimension_courier_shufflekit_master_124.csv（42KB）
《維度信使》ShuffleKit 主表 **124 張**（DC01-001…OM01-012），欄位 Card_ID/Name/Type/Subtype/Faction/Mana_Cost/Attack/Health/Rarity/Theme_Style/Keywords/Rules/Flavor。
- 類型：隨從38、符文陷阱15、覺醒隨從10、專屬武器10、戰術法術10、戰場環境10、寶具8、雙神合體6、聖物4、指令5、其他8。
- 陣營 27 種（光輝16、瓦爾哈拉11、高天原幕府11、冥界9、星辰古國9…）。
- 稀有度嚴重高偏：UR35/SSR31/SR26/SEC17/R14/C1——正式卡池需補 C/U 曲線。
- 費用 1–10。含【封緘】等關鍵字；部分文字用「主將」須正典化為「主堡」。

## 2. Gemini 卡面排版 txt（779 行）＋ 3. 維度信使設計最佳實踐 PDF（38 頁，4 頁圖片未讀：11/14/34-35）
- 數值預算 PB=(ATK×1.0)+(HP×0.9)+Keywords+Skills，1費≈2.2–2.5PB；遞減效應防封緘死鎖；FSM 結算（驗證→陷阱→先攻→交火→位移→墓地）。
- 排版：扇形掃描（左上費用）、破框（UR/SEC）、安全區、關鍵字首行、一段一效果、最小字級6.5–7pt、3mm出血/4mm安全、ShuffleKit 750×1050px、插畫約52%。
- AI 沙盒 5000 場、先後手勝率 ±1.5%、6–7 回合；PvE 解謎原型。

## 與 OmniCard 正典的關係/衝突（待裁決）
- 維度信使為獨立系統：124 卡不直接併入 68 卡池；建議本倉雙軌——`sets/omnicard-68`（規則v2.2.0）與 `sets/dimension-courier-124`（試玩/原型），共用卡面參數與排版規範。
- 插畫 52%（維度信使）vs 48%（OmniCard v2）：維持 48% 正典，52% 列異畫版式待裁決。
- 主將→主堡、封緘 Seal vs Embargo、稀有度曲線補低階、PB 公式與既有 balance（ceil(power/2)）對齊方式，皆待 DingJun 裁決後寫入。
