# 萬能卡牌・維度信使 — OmniCard_TCG 正傳

正傳總綱：[`docs/MAIN-STORY.md`](docs/MAIN-STORY.md)（世界觀／124卡／戰場／ShuffleKit 管線／路線）。
小說全集：[`docs/NOVEL-COMPLETE-COLLECTION.md`](docs/NOVEL-COMPLETE-COLLECTION.md)（正傳本文／聖典譜系／Drive 對照）；今日「繼續」整合：[`docs/TODAY-CONTINUE-2026-12-14.md`](docs/TODAY-CONTINUE-2026-12-14.md)。

新的萬能卡牌 TCG 專屬倉庫（2026-12-14 建立）。與既有 `DingJun1028/OmniCard`（@junaikey/soul-archive + 競技場 v2.2.0、68 卡池、收藏冊）的關係：本倉為 TCG 產品正典，OmniCard 保留 Soul Archive 與既有 Pages 競技場；卡面 v2 參數、規則 v2.2.0、68 卡池逐步遷移至此，遷移完成前以 OmniCard 線上版為準。

## 正典
- 卡牌類型 JunAiKey（不用鵬洛客/Planeswalker）；主堡 Core Bastion；奉獻 Devotion。
- 規則 v2.2.0：主堡 30 生命、起始手牌 5、空抽即敗、JunAiKey 不可被攻擊指定、六式奧義獨立牌組（每副 1、30 張主牌組外）、陷阱區 ≤2、環境全場共用 1 張（新卡取代舊卡進持有者墓地）。
- 卡面 v2：13 類型、7 稀有度（U=uncommon、L=legendary）、12 元素、63×88mm 版式（上12/中48/下中28/底12）。

## 結構
- `src/cards/` 卡面參數與型別
- `sets/omnicard-68/` OmniCard 68 卡池（v2.2.0 遷移）
- `sets/dimension-courier-124/` 維度信使 124 卡池（雙軌）
- `arena/` 競技場（https://dingjun1028.github.io/OmniCard_TCG/arena/ ；卡池可切換：OmniCard 68／維度信使 26 試玩／DC01 31 張 MVP／關卡專屬池／維度信使 124 全池／CC01 低稀有度 24 張；含收藏冊、六式奧義、DC01 三神預組、124 全池預組 4 套與 192 張卡面縮圖，見 `docs/DC01-DECKS.md`、`docs/COURIER124-DECKS.md`）
- `gallery/` 卡面圖鑑 192 張（https://dingjun1028.github.io/OmniCard_TCG/gallery/ ；搜尋／群組篩選／點卡放大）
- `src/secret-arts/` 六式奧義定義與施放條件（獨立牌組、奧義自選，見 `docs/SECRET-ARTS.md`）
- `src/decks/` DC01 31 張 MVP 與三神預組＋124 全池預組 4 套（主30/覺醒4/備牌6，平均 2.63–3.17 費）
- `src/awakening/` 覺醒打出／姿態切換結算（本體在場＋付費、保留已受傷害（2026-12-15 定版），見 `docs/AWAKENING.md`）
- `src/i18n/` 英文卡面與雙語介面（`CARD_EN` 240 筆：68＋DC01 31＋試玩 26＋專屬池 76＋124 全池＋六式奧義；戰鬥 log／34 關標題／收藏獎勵牆／alert 雙語，見 `docs/ENGLISH-CARD-FACES.md`）
- `src/equipment/` 裝備結算（武器／聖物／寶具／防具四槽、修正值／更換（卸裝 HP 至少 1，2026-12-15 定版）／陣亡回收／攻擊觸發，見 `docs/EQUIPMENT.md`）
- `src/pools/` 維度信使 124 全池競技場資料（`courier124`，英文來源池對照）
- `src/campaign/` 正傳小說遊戲關卡（序章＋八章＋繼續 25 篇＝34 關，依序解鎖，含 3★評分與星級獎勵（碎片／卡包／稱號）；DC02–DC05／NS01／EG01／TK01 關卡專屬卡池 76 張逐關換池，見 `docs/CAMPAIGN.md`、`sets/stage-pools/`）
- `assets/card-design/` 卡面範本＋雙卡背（信使紋主牌庫／覺醒月白）＋24 陣營信物 SVG，見 `docs/CARD-FACE-BACK-DESIGN.md`
- 全域卡面設計規範（一體成型框／圓角修邊／陣營信物／精髓風味／角色比例一致／動作輯風格，192 張全套用）：`docs/CARD-DESIGN-SYSTEM.md`

- `src/collection/` 收藏冊核心邏輯（分母 53、門檻 10/25/40/53、加權滿分 261，見 `docs/COLLECTION.md`）
- `src/spirit/`＋`arena/spirit.js` 萬能精靈嚮導 AI（初次教學／出牌提示／關鍵詞提示／智慧階級隨進度成長／RPG 養成選陣營信物風格／裝備能力影響戰局，見 `docs/OMNI-SPIRIT.md`）
- `src/elements/`＋`arena/elements.js` 精靈陣營技能樹・奧義銘文（通用 20＋每陣營 30＝170 節點、每陣營相應核心／互補短板分化、技能點隨精靈等級／羈絆／勝場、奧義共鳴，見 `docs/OMNI-ELEMENTS.md`）
- 競技場英文導覽標籤：底部導覽 7 項（Battle/Stages/Arts·Awaken/Collection/Courier/Log/Settings）隨語言切換，見 `docs/EN-NAV.md`
- 競技場攻擊拖曳箭頭：拖曳我方單位到敵方單位／主堡放開即攻擊（SVG 箭頭＋目標高亮），點選攻擊保留，見 `docs/DRAG-ARROW.md`
- 埋點回饋閉環：匿名本機事件（不上傳）＋`?ref=` 渠道標記＋回饋鈕導向 OmniCard_TCG Issues 預填，見 `docs/ANALYTICS-FEEDBACK.md`
- M4 冷啟動：回饋分類／去重／進度彙總（目標 30）＋#136 四渠道招募文案登記（備妥未發送，逐篇核准），見 `docs/M4-COLD-START.md`
- 首局單一路徑：新玩家教學→CC01 練習局（新手護盾+3）→解鎖全模式，老玩家自動略過，見 `docs/FIRST-RUN.md`
- 首局腳本：3 分鐘腳本教學局（固定起手、8 步高亮把關、保證擊破結算、教學中隱藏其他模式），見 `docs/FIRST-SCRIPT.md`
- Standard 格式定版 v1：唯一競技合法池 192（124＋68），Trial/Legacy/Campaign 分級、ID 命名空間化，見 `docs/STANDARD-FORMAT.md`
- CI 門檻＋存檔遷移＋打包自動化：`gate` 必選 check（全測試/syntax/smoke）、存檔信封雙槽遷移與匯出匯入、itch.io zip CI 產物附 manifest/sha256，見 `docs/CI-SAVE-PACK.md`
- 起手調度 Mulligan：雙方各一次選擇性調度（任意張換回重抽、不減手牌），AI 自動調度，後手抽 1 補償經 20,000 局模擬驗證不疊加護盾／星輝，見 `docs/MULLIGAN-BALANCE.md`
- 獨立分頁 View：7 分頁各自獨立畫面（戰場隱藏、獨立捲動保留位置、hash 深連結/返回、tab 無障礙語意），見 `docs/INDEPENDENT-VIEWS.md`
- 牌組構建工具 P1：Standard 192 構築（搜尋/卡池/費用篩選、費用曲線、合法性即時驗證、牌組槽存檔、牌組碼匯出入、自訂牌組出戰），見 `docs/DECK-BUILDER.md`
- 結算分享卡 P1：結算後 Canvas 產 PNG（勝負/回合/主堡血量/牌組碼/`?ref=share`），Web Share 附圖→下載→複製文字，見 `docs/SHARE-CARD.md`
- 每日挑戰 P1：台北日期固定種子＋固定預組（開局全玩家一致）、每日首次結算計分（勝+30/敗+10 碎片、連續 7 天卡包+1）、重打練習不計分，見 `docs/DAILY-CHALLENGE.md`
- 英文入門卡 P1：CC01 24 張英文入門卡＋固定 30 張 English Starter 預組（鏡像局）＋`?lang=en&deck=english-starter` 深連結，見 `docs/ENGLISH-STARTER.md`
- 底部選單／手牌重疊修復：手機戰場一屏高度（扣除頂欄／選單／safe-area）、單位區與手牌隨 dvh 收斂、攻擊列單列橫捲，見 `docs/NAV-HAND-OVERLAP.md`
- 敵方回合演出 P0：出牌/覺醒/奧義/星輝/移動/攻擊逐項演出＋敵方上回合摘要，可加速/跳過，reduced-motion 直接完成，見 `docs/ENEMY-PRESENTATION.md`
- LoR 化戰場介面：全屏場景、單位站場大圖＋攻/血徽章、手牌扇形、CPU 水晶、右側圓形結束回合、攻擊指示物與回合橫幅（呈現層），見 `docs/LOR-UI.md`
- 競技場 RWD/UIUX 與美術一致性：設計代幣（午夜靛藍／金邊／青紫能量）統一戰場、面板、卡牌、AVG 對話框、卡牌詳情與 toast；≤360／481／768px 與橫向矮屏斷點、safe-area、對話框焦點陷阱，見 `docs/RWD-UIUX.md`
- `src/engine/pb-balance.mjs` PB 平衡對齊（PB = ATK + HP×0.9 + 關鍵字/技能權重，1 費 ≈ 2.2–2.5 PB；全池 292 張掃描與修正建議見 `docs/PB-BALANCE.md`）
- `docs/` 規則、遷移計畫、卡池、正傳與小說全集（`MAIN-STORY.md`、`MAIN-STORY-CHAPTERS.md`、`NOVEL-COMPLETE-COLLECTION.md`）
- `tests/` 斷言測試

## 路線
M1 骨架與正典文件 → M2 68 卡池遷移＋平衡掃描 → M3 競技場移植＋Pages → M4 試玩回饋（目標 30，進行中）→ M5 英文卡面（已完成）/itch.io（未做）。192 張 Artwork 與卡面圖鑑已上線（2026-12-14）。

平台最佳實踐審核：[`docs/BEST-PRACTICE-PLATFORM.md`](docs/BEST-PRACTICE-PLATFORM.md)。真機 QA3 修復（手牌不重疊／面板全屏／嚮導避讓／停用灰階）：[`docs/QA3-FIXES.md`](docs/QA3-FIXES.md)。
