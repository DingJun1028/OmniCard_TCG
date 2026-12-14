# 維度信使小說全集（OmniCard_TCG 入庫目錄）

> 2026-12-14 DingJun 指示加入：維度信使小說全集納入 OmniCard_TCG；其餘今日「繼續」項目各自歸入對應設計，見 `docs/TODAY-CONTINUE-2026-12-14.md`。
> 原檔不刪。本目錄為彙整索引：正傳本文已入庫；聖典／融合版為二進位文件（.docx），保留於本機與 Drive 譜系，不以文字快照上傳，待 DingJun 核准後再決定公開方式。

## 一、正傳本文（已入庫）
| 卷 | 文件 | 說明 |
|---|---|---|
| 正傳總綱 | `docs/MAIN-STORY.md` | 世界觀（送達 vs 封緘、荷米斯四形態＋姿態三段）、27 陣營／9 Theme_Style、124 卡結構、戰場雙軌、機制辭典、ShuffleKit 管線、路線 M1–M5 |
| 章節本文 | `docs/MAIN-STORY-CHAPTERS.md` | 序章「維度之間的第一封信」＋八章（標準特派、零度潛行、鐵壁特快、日珥信標、耀金神官、冥河引渡、三神協同、封緘的真相），附章節與遊戲對應表 |
| 預組牌表 | `docs/DC01-DECKS.md` | DC01 31 張 MVP、4 套預組（主 30／覺醒 4／備牌 6，旗艦平均 2.67 費） |

## 二、萬能聖典系列（核心全集，譜系索引）
| 卷 | 文件 | 說明 |
|---|---|---|
| 元祖版 | wan-neng-sheng-dian-yuan-zu-ban.docx | 280 頁 |
| 定版 | wan-neng-sheng-dian.docx | 102 頁 |
| 2026-12-12 版 | wan-neng-sheng-dian-2026-12-12.docx | 107 頁，已歸檔 OmniCard main |

## 三、融合貫通版（譜系索引）
| 卷 | 文件 | 說明 |
|---|---|---|
| 繼續融合 | ji-xu-rong-he-guan-tong-ban.docx | 48 文件融合，21 頁 |
| 是融合 | shi-rong-he-guan-tong-ban.docx | 13 文件融合，26 頁 |

## 四、世界觀與設定源（各自歸入設計）
- 維度信使 124 卡：`sets/dimension-courier-124/cards.json`，ShuffleKit CLI/API 管理（`docs/SHUFFLEKIT.md`、`tools/shufflekit/`）。
- OmniCard 68 卡：`sets/omnicard-68/cards.json`（正典軌，主堡 30／陷阱 ≤2／六式奧義獨立牌組）。
- 卡面佈局與渲染規格：`docs/REFERENCE-INVENTORY.md`、`docs/SHUFFLEKIT.md`（750×1050、出血 36px、安全區 678×978、9 Theme_Style、空值隱藏、雙卡背）。
- 戰場與結算：`docs/BATTLEFIELD.md`、`src/engine/`（雙軌規則參數、FSM 六步、封緘遞減、PB 預算）。
- 收藏與奧義：`docs/COLLECTION.md`（分母 53、18 獎勵、掉落、稱號）、`docs/SECRET-ARTS.md`（六式奧義、奧義自選）。
- 荷米斯角色設定：萬能代理・荷米斯動作輯（角色檔案／肖像集／全身兩相／STYLE LOCK），正傳主角形態來源。

## 五、Drive 逐檔對照（2026-12-14，唯讀）
- 「聖典」24 檔：JunAiKey 聖典 v8.0×2、聖典 v4.9×2、將此編入聖典之中×2、萬能開發光耀聖典系列（v4.1/v4.5/終極整合 PDF/創元實錄）、萬能矩陣終極/永恆聖典、共鳴聖典、光之聖典等；多為 2025-07~11 源稿，為本機聖典三版之來源譜系。
- 「萬能」50 檔（上限）：製作萬能矩陣 TCG×3、萬能智庫卡牌矩陣、繼續編織 [萬能卡牌] 等，與 TCG/世界觀相關。
- 「維度信使」1 檔：維度信使設計最佳實踐（2026-12-14）。
- 「小說」「荷米斯」「融合貫通」：Drive 檔名 0 命中（本機融合版為彙整產物，Drive 無同名原件）。

## 正典用字
JunAiKey、主堡 Core Bastion、奉獻 Devotion；萬用元鑰核心 OMNI-CORE-01（loyalty 3、費用 4）為母牌。

## 待補／待裁決
- 聖典後續發展（12/13–14）尚未入典；Drive 重複聖典（v8.0/v4.9 各 2）去重需逐組核准。
- 聖典／融合版 .docx 是否公開入庫，待 DingJun 裁決（目前僅譜系索引）。
- 封緘英文名（Seal vs Embargo）未定，本文只用中文「封緘」。
