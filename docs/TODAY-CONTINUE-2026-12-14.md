# 今日「繼續」文件整合（2026-12-14）

> DingJun 2026-12-14 指示：加入今日「繼續」文件；維度信使小說全集加入 OmniCard_TCG（見 `docs/NOVEL-COMPLETE-COLLECTION.md`），其餘部分各自項目加入設計。本表為分流索引，不重複各設計文件本文。

## 一、今日已合併項目 → 設計歸屬
| 項目 | PR | 設計歸屬 | 狀態 |
|---|---|---|---|
| TCG 初始骨架與遷移計畫 | #1 | `README.md`、`docs/MIGRATION-PLAN.md`、`src/cards/` | 已合併 |
| 維度信使 124 卡池與引擎骨架 | #2 | `sets/dimension-courier-124/`、`src/engine/`（雙軌規則、FSM、封緘遞減、PB） | 已合併，124 卡驗證 0 錯誤 |
| ShuffleKit 管理 CLI/API | #3 | `tools/shufflekit/`、`docs/SHUFFLEKIT.md` | 已合併；124/124 缺 Artwork 欄待補 |
| 卡牌戰場與競技場 | #4 | `docs/BATTLEFIELD.md`、`arena/index.html` | 已合併 |
| 68 卡池遷移 | #5 | `sets/omnicard-68/`、競技場卡池切換 | 已合併，68 張驗證全過 |
| 收藏冊移植 | #6 | `src/collection/`、`docs/COLLECTION.md` | 已合併（18 獎勵、掉落、匯出匯入） |
| 六式奧義移植 | #7 | `src/secret-arts/`、`docs/SECRET-ARTS.md` | 已合併（獨立牌組、奧義自選） |
| 競技場 Pages 上線 | — | https://dingjun1028.github.io/OmniCard_TCG/arena/ | 已啟用並驗證可玩 |
| TCG 正傳總綱 | #8 | `docs/MAIN-STORY.md` | 已合併 |
| DC01 31 張 MVP 預組 | #9 | `src/decks/`、`docs/DC01-DECKS.md` | 已合併（4 套預組） |
| 正傳章節本文 | #10 | `docs/MAIN-STORY-CHAPTERS.md` | 已合併（序章＋八章） |
| 小說全集目錄（本 PR） | 待核准 | `docs/NOVEL-COMPLETE-COLLECTION.md` | 待 DingJun 核准合併 |

## 二、其餘部分 → 各自項目設計（待裁決歸屬）
| 待辦 | 歸屬設計 | 說明 |
|---|---|---|
| 封緘 = Seal（2026-12-15 定版） | `docs/MAIN-STORY.md`、`docs/SECRET-ARTS.md` | 已定版，全域寫回 |
| PB 與既有 balance 對齊 | `src/engine/`、`docs/BATTLEFIELD.md` | PB 公式 vs ceil(power/2) |
| 插畫 51% vs 48% | `docs/SHUFFLEKIT.md` | ✅ 2026-12-15 定版 48%（正典 12/48/28/12） |
| 紙材 310–330gsm vs 350gsm | `docs/SHUFFLEKIT.md` | ✅ 2026-12-15 定版 350gsm 黑芯；破框限傳說以上同日定版 |
| 低階稀有度曲線 | `sets/dimension-courier-124/` | UR35/SSR31/SR26/SEC17/R14/C1，補 C/U |
| Artwork 欄缺失 | ShuffleKit 管線 | 124/124 缺圖檔綁定 |
| 陷阱完整觸發條件 | `docs/BATTLEFIELD.md`、`arena/` | 現簡化為第一張 2 傷 |
| 覺醒打出／姿態切換結算 | `src/awakening/`、`arena/` | ✅ 2026-12-14 已接（`docs/AWAKENING.md`）；保留生命算法待裁決 |
| 備牌換入（BO3） | `docs/DC01-DECKS.md` | 備牌 6 張 |
| DC01 與 68 軌 ID 碰撞 | `src/collection/` | 同名卡號收藏 ID |
| 母牌 [+1] 檢索奧義 | `docs/SECRET-ARTS.md` | 奧義開局即揭示，尚未接 |
| OMNI-CORE-01 圖檔、母牌異圖／卡背／背景素材 | 收藏冊美術 | 僅解鎖與裝備記錄 |
| legacy 31 張草稿轉正、DC14–DC20 | `sets/omnicard-68/` | 試玩限定 15 張正式入典待裁決 |
| 非單位卡 effectId 完整結算 | `src/engine/`、`arena/` | 法術／陷阱／環境 |
| M4 試玩回饋 30 | 招募與回饋追蹤 | LINE 先行，Threads/Facebook 待核准 |
| 英文卡面／itch.io | 路線 M5 | `docs/MAIN-STORY.md` 路線 |

## 三、原則
- 雙軌不併池：OmniCard 68（主堡 30／陷阱 ≤2／六式奧義 1）與維度信使 124（主堡 25／陷阱 ≤3／覺醒 4／備牌 6）共用卡面參數與引擎，以規則參數區分。
- 正典用字：JunAiKey、主堡、奉獻；圖片只等比例縮放與裁切，不變形。
- 合併、刪除、寄送、登入逐項核准；本表僅索引，不代替各設計文件裁決。
