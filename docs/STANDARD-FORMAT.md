# Standard 格式定版 v1（2026-12-15）

專家審查 P0-3：合法格式未定版、雙軌 ID 碰撞、legacy 未正式化。本文件定版如下，程式見 `src/formats/standard.mjs`。

## 格式分級（唯一競技池）
| 格式 | 卡池 | 張數 | 用途 |
|---|---|---|---|
| **Standard** | 維度信使 124 ＋ OmniCard 68 | 192 | 唯一競技合法池、構築/預組/平衡基準 |
| Trial | CC01 低稀有度 | 24 | 教學/首局練習 |
| Legacy | DC01 MVP | 31 | 經典保留，不入 Standard |
| Campaign | 關卡專屬池 | 76 | 戰役逐關換池 |

雙軌池不合併為一池（正典不變）；Standard 是「合法性聯集」，卡牌歸屬仍分軌。

## 全域 ID
- 格式 `<ns>:<舊ID>`：`courier:`／`omni:`／`cc01:`／`dc01:`／`stage:`，解雙軌 24 個同號碰撞。
- 舊 ID 保留 alias 可查；新資料一律寫全域 ID。

## 構築規則
主牌組 30、同名上限 3、傳說（L）上限 1、六式奧義獨立牌組 1、覺醒 4、備牌 6。`validateDeck()` 驗證合法池與上限。

## 後續（不在本 PR）
arena 構築 UI 接 `validateDeck`、卡牌唯一正典 JSON＋schema codegen、CSV round-trip 驗證。
