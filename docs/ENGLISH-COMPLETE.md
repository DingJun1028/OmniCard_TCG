# 英文完整化（2026-12-17）

此前英文化覆蓋：卡面 240 筆（`src/i18n/en.mjs` CARD_EN，含維度信使 124 經
`courier124En` 映射）、關卡標題/目標 34、導覽與戰鬥 log。本輪補齊檢查出的缺口：

| 項目 | 覆蓋 | 來源 | arena 呈現 |
|---|---|---|---|
| 史詩劇情提要/機制融合/信物/出處 | 34/34 關 | `src/campaign/story.mjs` | 關卡面板 `renderCampStory` |
| 戰前/戰後勝/戰後敗對話 | 34/34 關，逐句對齊中文句數與 cardId | 同上 | AVG `buildDialogue`（含選項英文化） |
| OmniCard 68 逐卡史詩敘事/機制融合 | 68/68 | `src/cards/omni68-narrative.mjs` | 卡牌詳情敘事區 |
| Legacy DC01 四預組劇情 | 4/4 | `src/formats/legacy.mjs` LEGACY_STORY | 設定頁 Legacy 區 |
| 賽制說明 Standard/Trial/Legacy/Campaign | 4/4 | `docs/STANDARD-FORMAT.md`、`docs/LEGACY-DC01.md` | Legacy 區說明（其餘供文件/後續 UI） |
| 英雄覺醒敘事 | 6/6 | `arena/hero-awakening.js` | 英雄覺醒區 |
| 關卡框 motif | 7/7 | `src/campaign/stage-frame.mjs` ARC_FRAMES | 關卡面板框頭 |

實作：`src/i18n/en-complete.mjs`（正典）＋`arena/en-complete.js`（同步副本
`window.OmniEnComplete`），`LANG==='en'` 時呈現英文，中文路徑不變。
呈現層 only：不改規則、數值、存檔格式。

Canon 用字：JunAiKey、Core Bastion、Seal（封緘）、Devotion（奉獻）、
Omni Finale、Secret Art、Dimension Courier、Starlight。英文內容不得殘留
中文字；`tests/test-english-complete.mjs` 守覆蓋數、對話對齊、無 CJK、
canon、arena 副本同步與接線字串，CI gate 自動收錄。
