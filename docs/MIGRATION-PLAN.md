# 遷移計畫（OmniCard → OmniCard_TCG）

來源正典：OmniCard main ee56d9a（arena v2.2.0、68 卡、收藏冊、93 斷言）。

| 項目 | 來源 | 目標 | 狀態 |
|---|---|---|---|
| 卡面 v2 型別 | src/cards/omni-card-face.ts | src/cards/ | 本 PR 骨架 |
| 規則 v2.2.0 | docs/GAME-RULES.md | docs/RULES.md | 摘要先行 |
| 68 卡池 | arena 內嵌＋sets/ | src/cards/sets/ | M2 |
| 競技場 | index.html v2.2.0 | arena/ + Pages | M3 |
| 收藏/獎勵 | COLLECTION-REWARDS | docs/ | M3 |
| 英文術語 | GLOSSARY-EN v1.1 | docs/ | M5 |

原則：遷移不改規則數值；每步回讀驗證卡數與斷言；舊倉保留譜系、不刪除。
待裁決：封緘 Seal vs Embargo、5 張試玩卡正式入典、DC14–DC20、破框範圍。
