# English Card Faces（英文版卡面）

2026-12-14。競技場雙語切換（繁體中文／English，選擇存於瀏覽器 `omnicard.lang`），英文卡名與規則文字同步於 `src/i18n/en.mjs` 與 `arena/index.html` 內嵌版。

## 覆蓋範圍

| 卡池 | 張數 | 說明 |
| --- | --- | --- |
| OmniCard 68（`omnicard68`） | 68 | 全池英文卡名＋規則 |
| DC01 31 張 MVP（`dc01`） | 31 | 全池英文卡名＋規則 |
| 維度信使 26 張試玩（`courier`） | 26 | 11 張與 DC01 同卡共用譯文，15 張獨有另譯 |
| DC02–DC05 專屬池（`dc02`–`dc05`） | 28 | 9＋7＋6＋6，含 8 張與試玩池同卡共用譯文 |
| NS01／EG01／TK01 專屬池（`ns01`／`eg01`／`tk01`） | 48 | 各 16 張，含 5 張與試玩池同卡共用譯文 |
| 六式奧義 | 6 | 英文定版名＋規則 |
| 維度信使 124 全池（`courier124`） | 124 | 全池英文卡名＋規則（見下節） |

鍵值為 `${pool}:${id}`：同 ID 跨池為不同卡（如 `DC01-001` 在 68 池為「迅捷神使·荷米斯」、在 DC01 為「標準特派·荷米斯」），不可只用 ID 對照。競技場組牌時以 `_pool` 標記來源（只寫第一次、正典池優先，避免 DC01 基礎卡被專屬池覆寫而查不到譯文）。專屬池 76 張於 2026-12-14 補齊，競技場可玩池全覆蓋；124 全池補齊後 `CARD_EN` 共 216 筆（見末節）。

## 正典用字（英文）

- JunAiKey（不用 Planeswalker）；主堡 = Core Bastion；奉獻 = Devotion；萬能終結 = Omni Finale。
- 六式奧義：True Sight / Benevolent Bond / Hymn of Beauty / Covenant of Trust / Mastery of Connection / Unity of Beginning and End。
- 關鍵字：速攻 Dash、先攻 First Strike、貫穿 Pierce、帷幕 Shroud、嘲諷 Taunt、飛行 Flying。
- DC01-030 中文原文「犧牲我方 1 個隨從」英文譯為 Devote，與正典「奉獻」對齊；中文原文是否同步改字待裁決。

## 待裁決

- 封緘英文名：暫用 **Seal**（vs Embargo），定版後全域替換。
- （已完成 2026-12-14）戰鬥 log、34 關標題、收藏獎勵牆與 alert 皆已雙語，見下節；124 全池英文見末節（`CARD_EN` 216 筆）。
- itch.io 上架（M5 後段）未做。

## 戰鬥 log 雙語（2026-12-14）

log 條目以 `{zh, en}` 並存，顯示依語言選單（`LANG`）即時切換，切換語言即重繪既有 log（不需重開對局）。覆蓋：FSM 六步（Declare／Target／Response Window／Resolve／State Check／Cleanup）、打出／攻擊／裝備（四槽 Weapon／Relic／Treasure／Armor）／陷阱觸發／覺醒姿態切換／協議覆寫／六式奧義（定版名＋規則）／收藏獎勵（18）與取得／奧義自選／關卡開始・通關・未通關／預組（4 套英文名）／新對局。卡名與效果文字取既有英譯（現 `CARD_EN` 216 筆）（`enName`／`enText`），正典用字 Core Bastion／Devotion／Seal（暫用，待裁決 Seal vs Embargo）。`src/i18n/en.mjs` 同步匯出 `FSM_PHASE_EN`／`SLOT_EN`／`REWARD_EN`／`DECK_EN`。


## 關卡標題雙語（2026-12-14）

34 關（序章＋八章＋「繼續」25 篇）標題與目標全譯，鍵值為關卡 `id`（`src/i18n/en.mjs` 匯出 `STAGE_EN`，競技場內嵌同步版）；篇章標籤另以 `STAGE_ARC_EN` 對照中文 arc。英文模式下關卡選單（篇章／標題／敵主堡）、已通關進度與下一關、目標／獎勵／來源行、關卡開始・通關・未通關 log 皆顯示英文，切換語言即重繪（`applyLang` → `renderCampaign`），不需重開對局。譯名沿用卡面定版（Annihilation Armament · Ares、Deep Sea Overlord · Poseidon、Celestial Judgment · Zeus、Gilded Priest、Ironwall Express、Prominence Beacon、Styx Ferry、Olympus Triad Synergy）；正典用字 Core Bastion／Seal（暫用，待裁決 Seal vs Embargo）。註：continue-21 中文 arc 標「繼續・第3季」而標題為第四季，英文照原文對照、未擅改，待裁決是否修正中文 arc。

## 收藏獎勵牆與 alert 雙語（2026-12-14）

英文模式下收藏冊全介面顯示英文：標題 Collection Album、進度（Owned／Seen／Collection Score／Tier／Title／Wins・Losses）、18 獎勵牆（REWARD_EN 名稱＋Click to equip）、圖鑑三態（Owned ×n／Seen／Unseen）、奧義自選與稀有度篩選標籤、匯入標籤、收藏說明、對局結算掉落（Match Drop）。稱號定版：Dimension Courier Apprentice／Dimension Courier／Omni Collector／Friend of the First Architect；階級 Getting Started／Tier I–III／Complete Codex。`src/i18n/en.mjs` 匯出 `TIER_EN`／`TITLE_EN`／`COLLECTION_UI_EN`／`ALERT_EN`，競技場內嵌同步版，切換語言即重繪（`applyLang` → `renderCollection`）。

alert／confirm 全雙語（收藏獎勵牆與圖鑑介面亦已雙語，見上段）：覺醒／奧義不可打出（含原因英譯 `reasonEn`）、CPU 不足、裝備限制、陷阱／單位區上限、先選可攻擊單位、JunAiKey 不可被攻擊指定、尚未解鎖、匯入完成／失敗、重置收藏二次確認。待裁決：封緘 Seal vs Embargo。

## 維度信使 124 全池英文（2026-12-14）

124 張全數可解析英文卡面（`cardEn('courier124', id)`／`courier124En(id)`，來源對照 `courier124Source(id)`）：109 張與既有卡池同卡共用譯文（DC01 31 張 MVP、試玩池 DC01-035／036、DC02–DC05 28 張、NS01／EG01／TK01 48 張；原文經比對一致），其餘 15 張新譯以 `courier124:*` 入庫（DC01-032 光芒刻印金屬板、DC01-033 萬用加密導航終端、DC01-034 赫爾墨斯之捷：無損空郵、OM01-001–012 混沌原初・克洛諾斯至四維鏡像反射陣）。`CARD_EN` 共 216 筆，競技場內嵌版同步 15 筆新譯。類型補「雙神合體 = Dual-God Fusion」「戰場環境 = Battlefield Environment」；關鍵字補神權調度／路徑優化／脫離航線／時間回滾／絕對霸體／時空停滯／維度同調 3・4／全協議解放／符文超載 1–3。正典用字 Core Bastion／Seal（暫用，待裁決 Seal vs Embargo）。124 池已加入競技場可玩卡池選單（`courier124`，隨機組 30 張；雙神合體以單位、戰場環境以環境結算，其餘效果簡化結算；建議搭配維度信使模式主堡 25／陷阱 3）。

## 實測問題修正（2026-12-15）

真瀏覽器實測後修正：英文模式靜態介面（卡池／模式／預組／正傳關卡／對手・我方主堡／環境／手牌說明／六式奧義／覺醒區標題與全部選項）與動態字串（回合、單位區／陷阱區、疲勞、裝備目標、奧義資訊與不可打出原因、覺醒區資訊、勝負）全雙語（`ARENA_UI_EN`＋`tr()`／`reasonEn()`／`winnerText()`，切換語言即重繪）。同時修正卡格大片空白（手牌／單位區／收藏冊改 grid、`align-items:start`、未見卡 5/7 佔位）、收藏冊已見／擁有卡點擊開詳情彈窗（卡圖＋類型／費用／數值／關鍵字／效果，雙語，Esc／背景關閉）、圖鑑搜尋 0 結果顯示「查無結果」提示。驗證：`tests/test-ux-fixes.mjs`、`tests/test-gallery.mjs`、arena JS 語法通過；未做瀏覽器截圖 QA。
