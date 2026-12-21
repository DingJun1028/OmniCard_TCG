# OmniCard_TCG 全程式 icon 設計配置規劃書

- 日期：2026-12-21（Asia/Taipei）
- 範圍：OmniCard_TCG 專區 Space（`omnicard-tcg`）四分頁——總覽／英雄集／競技場／圖鑑，及全站共用功能鍵
- 依據：專區十二輪已完成功能＋本輪「功能鍵 icon 化＋icon 說明頁面」與「每日卡牌下空間最大利用化」（builder 進行中）
- 狀態標示：**已核對回填並於第十三輪更新（2026-12-22）**；實作註冊表 `ICON_LIST` 共 **79** 個唯一 icon（73→79，新增註冊 6、動作位置 7），圖示說明頁 79/79、三入口實測通過，emoji 殘留 0、雲端硬碟前端 grep 0。規劃 74 項為「功能條目」、實作 79 為「唯一 icon 數」，兩者口徑不同、不可直接相減（見 2.7 勾稽摘要）
- 正典口徑：216 張分池（維度信使 124＋OmniCard 68＋CC01 24）、27 陣營、雙池卡圖 192/192、場景卡 11、英雄 16、公開版 #157、推廣暫停（M4 回饋 0/30）
- 硬約束：浮現 bar（攻擊／結束回合固定列＋全站搜尋浮動鈕）已刪除、不得加回任何浮現遮擋列；可視化雲端硬碟僅後端登記自行運作、前端不顯示，本書不列其入口；搜尋僅總覽入口與 Ctrl/⌘+K

## 1. 設計原則

### 1.1 視覺系統

| 項目 | 規格 |
|---|---|
| 形式 | 內嵌 SVG 線條 icon（stroke-based），同一功能全站同一 icon、同一語意不換圖 |
| 畫布 | 24×24 viewBox，圖形安全邊距 2px |
| 線條 | stroke-width 1.8（20px 顯示時等效約 1.5），round linecap／linejoin |
| 圓角 | 圖形內角半徑 2px，與卡框／按鈕圓角語彙一致 |
| 顯示尺寸 | 導覽 22px、功能鍵 20px、行內輔助 16px；同一列不混尺寸 |
| 色彩 | currentColor 繼承文字色；金色僅用於選中／收藏啟用等強調狀態；危險動作紅色僅用於確認層級 |
| 填色 | 預設不填色（outline）；啟用態（收藏、篩選生效）可切換填色或金色，須同時有非色彩線索（底線／徽記／文字狀態） |
| 禁止 | 不用 emoji 當 UI icon；不用卡圖／英雄圖縮圖冒充功能 icon；不以裝飾圖示增加密度 |

### 1.2 文字保留規則

- **純 icon**：語意通用且高頻者（搜尋、關閉、返回、收藏、複製、排序、篩選、更多），必附 aria-label 與 title／tooltip，長按或 hover 顯示名稱。
- **icon＋短文字**：語意需學習者（構築、備註、標籤、比較、匯出／匯入、主題、說明），文字 2–4 字，整潔優先於全 icon 化。
- **保留完整文字**：危險／不可逆／確認類（刪除、覆寫、清除、還原、匯入覆蓋、二次確認的確認鍵），icon 僅輔助或不用，避免誤按；主要 CTA（開始遊玩等）保留文字。
- 分頁導覽：icon＋文字並列（四分頁），不純 icon，避免新使用者猜測。

### 1.3 無障礙與觸控

- 每個 icon 鍵必有 aria-label（繁體中文、動詞開頭，如「加入收藏」「複製引用」）；裝飾性 icon 加 aria-hidden。
- tooltip／長按提示與 aria-label 同文案；說明頁名稱與 aria-label 一致（三處同名）。
- 觸控目標不小於 40×40px（icon 20px＋內距），相鄰鍵間距不小於 8px；icon 化不得縮小既有觸控面積。
- 鍵盤焦點金環保留；焦點順序與視覺順序一致；Esc／←→ 等既有快捷鍵不因 icon 化改變。
- 200% 字級與 VoiceOver／TalkBack 尚未真機驗證（既有未驗清單），本規劃不宣稱通過；icon 化後須列入真機驗收。

### 1.4 整潔密度

- 一列功能鍵超過 5 個時收合次要項至「更多」選單（icon＋文字列），主列只留高頻。
- 同一區塊 icon 鍵對齊同一基線與間距節奏（8px 網格）；區塊標題不加裝飾 icon。
- 每日卡牌下方空間最大利用化：以既有區塊（未來七日、收藏／里程碑、最近使用、每日任務、同步狀態）緊湊並排填補，icon 鍵尺寸與間距維持本規格，不以塞滿 icon 換取利用率；卡圖等比例不變形、不遮字。

## 2. 全程式功能盤點與 icon 配置表

欄位：icon 名稱（建議 SVG 語意名）／語意／所在位置／文字保留／**實際**（✓＝有對應 icon；合併＝與他項共用或由既有 icon 承擔；—＝無專屬 icon 登記，功能本身不因此宣稱不存在）。實際清單來源：Space 圖示說明頁唯一資料來源 `ICON_LIST`（第十三輪後 79 項；73 項經 artifact.inspect 逐項取得，新增 6 註冊依第十三輪 builder 回讀）。

### 2.1 全站共用

| # | 功能 | icon 名稱 | 語意 | 位置 | 文字保留 | 實際 |
|---|---|---|---|---|---|---|
| 1 | 總覽分頁 | home／compass | 專案總覽 | 底部導覽 | icon＋文字 | ✓ `overview` |
| 2 | 英雄集分頁 | shield-hero | 英雄集 | 底部導覽 | icon＋文字 | ✓ `heroes` |
| 3 | 競技場分頁 | crossed-swords | 競技場入口 | 底部導覽 | icon＋文字 | ✓ `arena` |
| 4 | 圖鑑分頁 | book／cards | 卡牌圖鑑 | 底部導覽 | icon＋文字 | ✓ `gallery` |
| 5 | 全站搜尋 | search | 搜尋卡牌／英雄／功能 | 總覽入口（Ctrl/⌘+K） | icon＋文字 | ✓ `search` |
| 6 | 關閉 | x | 關閉對話框／詳情 | 對話框右上 | 純 icon | ✓ `close` |
| 7 | 返回 | chevron-left | 返回上一層 | 詳情／子頁 | 純 icon | 合併 `chevron-left`（與 #8 共用） |
| 8 | 前後切換 | chevron-left／right | 上一張／下一張 | 詳情、截圖 | 純 icon | ✓ `chevron-left`／`chevron-right` |
| 9 | 更多 | ellipsis | 收合次要功能 | 各區塊列尾 | 純 icon | ✓ `ellipsis`（第十三輪補登） |
| 10 | 說明中心 | help-circle | 分類說明 | 總覽 | icon＋文字 | ✓ `help` |
| 11 | icon 說明頁 | grid-icons | icon 對照說明 | 總覽＋說明中心 | icon＋文字 | ✓ `guide` |
| 12 | 主題／對比 | contrast | 主題五選項 | 總覽設定區 | icon＋文字 | ✓ `contrast` |
| 13 | 閱讀設定 | text-size | 字級／密度 | 總覽設定區 | icon＋文字 | ✓ `text-size`（第十三輪補登） |
| 14 | 快捷鍵清單 | keyboard | 快捷鍵一覽 | 總覽／說明 | icon＋文字 | ✓ `keyboard`（位置：圖鑑） |
| 15 | Undo | undo-arrow | 30 秒內復原刪除 | toast 內 | icon＋文字（含剩餘秒數） | ✓ `undo` |
| 16 | 回到頂部 | arrow-up | 回捲頂部 | 長列表尾 | 純 icon | ✓ `arrow-up` |
| 17 | 複製 | copy | 複製引用／清單／卡文 | 詳情、清單 | 純 icon | ✓ `copy` |
| 18 | 匯出 | download | 匯出 JSON／CSV／清單 | 收藏、備註、列印 | icon＋文字 | ✓ `download` |
| 19 | 匯入 | upload | 匯入備份／收藏 | 總覽、收藏 | icon＋文字 | ✓ `upload` |
| 20 | 刪除 | trash | 刪除（二次確認） | 各清單 | 保留文字（確認層） | ✓ `trash` |
| 21 | 編輯 | pencil | 就地編輯 | 看板、備註、牌組 | 純 icon | ✓ `edit` |
| 22 | 新增 | plus | 新增項目 | 看板、構築、分組 | icon＋文字 | ✓ `plus` |
| 23 | 篩選 | funnel | 開啟篩選 | 圖鑑、看板、英雄 | icon＋文字 | ✓ `funnel`（第十三輪補登，共用五處分列） |
| 24 | 排序 | sort-arrows | 排序方式 | 圖鑑、看板 | icon＋文字 | 合併 `sort`（還原預設排序）＋chevron |
| 25 | 清除篩選 | funnel-x | 清除全部篩選 | 篩選列 | icon＋文字 | ✓ `filter-off` |

### 2.2 總覽

| # | 功能 | icon 名稱 | 語意 | 位置 | 文字保留 | 實際 |
|---|---|---|---|---|---|---|
| 26 | 每日信使卡直達 | calendar-card | 今日卡詳情 | 每日卡區塊 | icon＋文字 | 合併 `mail`（與 #27 共用） |
| 27 | 未來七日預覽 | calendar-range | 七日信使預覽 | 每日卡下方 | icon＋文字 | ✓ `mail` |
| 28 | 收藏直達 | heart | 收藏清單／目標 | 總覽 | icon＋文字 | ✓ `heart` |
| 29 | 里程碑進度 | flag | 里程碑／下一步 | 總覽 | icon＋文字 | ✓ `flag` |
| 30 | 看板新增／編輯／刪除 | plus／pencil／trash | 看板維護 | 看板 | 見全站規則 | 合併 `plus`／`edit`／`trash` 共用 |
| 31 | 看板篩選 | funnel | 狀態／到期篩選 | 看板 | icon＋文字 | ✓ `funnel`（第十三輪補登，與 #23 共用一註冊） |
| 32 | 看板到期提醒 | bell-clock | 即將到期／逾期 | 看板 | icon＋文字 | 合併 `calendar`（到期日，無 bell） |
| 33 | 每日任務 | checklist | 本機三項任務 | 總覽 | icon＋文字 | 合併 `target`＋`check` |
| 34 | 最近使用 | history | 最近卡牌／功能 | 總覽 | icon＋文字 | 合併 `clock`（最近／新鮮度） |
| 35 | 同步狀態 | refresh-check | 最近／下次同步 | 總覽脈搏區 | icon＋文字 | 合併 `sync`＋`clock` |
| 36 | 同步差異報告 | diff-list | 新增／移除／變更 | 總覽 | icon＋文字 | 合併 `history`（同步回退相關） |
| 37 | 資料健康檢查 | stethoscope／shield-check | 手動檢查 | 總覽 | icon＋文字 | ✓ `shield-check` |
| 38 | 效能預算 | gauge | 首屏請求／大小 | 總覽 | icon＋文字 | 合併 `activity`（效能預算） |
| 39 | 統計洞察 | chart-bar | 收藏／構築分佈 | 總覽 | icon＋文字 | 合併 `chart`（與 #63 共用） |
| 40 | 個人狀態備份 | archive | 整體備份／還原 | 總覽 | icon＋文字（還原保留文字確認） | 合併 `database`（個人狀態備份） |
| 41 | 新手導覽重看 | compass-play | 五步導覽 | 總覽 | icon＋文字 | ✓ `tour` |
| 42 | 區塊摺疊／展開全部 | chevron-down／expand | 首屏精簡 | 總覽區塊標題 | 純 icon／icon＋文字 | ✓ `collapse`／`expand-all` |
| 43 | 區塊排序自訂 | grip-dots | 拖曳／上下移排序 | 總覽設定 | 純 icon | 合併 `sliders`＋chevron／`arrow-down`（無 grip） |

### 2.3 圖鑑

| # | 功能 | icon 名稱 | 語意 | 位置 | 文字保留 | 實際 |
|---|---|---|---|---|---|---|
| 44 | 收藏切換 | heart／heart-fill | 加入／移除收藏 | 卡格、詳情 | 純 icon | ✓ `heart` |
| 45 | 收藏夾分組 | folder-heart | 分組歸入／移出 | 收藏區 | icon＋文字 | 合併 `folder`（收藏分組） |
| 46 | 加入構築 | deck-plus | 加入構築清單 | 卡格、詳情 | icon＋文字 | 合併 `deck`＋`plus` |
| 47 | 備註／標籤 | note-tag | 卡牌備註與標籤 | 詳情 | icon＋文字 | 合併 `note`＋`tag`（拆為兩 icon） |
| 48 | 多卡對比 | columns-compare | 最多 4 張對比 | 圖鑑 | icon＋文字 | ✓ `compare` |
| 49 | 隨機一張 | shuffle | 隨機卡牌 | 圖鑑工具列 | icon＋文字 | ✓ `dice`（隨機） |
| 50 | 格狀／列表切換 | grid／list | 檢視模式 | 圖鑑工具列 | 純 icon | ✓ `grid`／`list` |
| 51 | 篩選預設 | bookmark-filter | 保存／套用預設 | 圖鑑 | icon＋文字 | ✓ `bookmark` |
| 52 | 批次操作 | check-square | 多選批次收藏／標籤 | 圖鑑 | icon＋文字 | ✓ `batch`（＋`select-check`） |
| 53 | 引用碼複製／解析 | link-code | 本機引用碼 | 詳情、圖鑑 | icon＋文字 | ✓ `hash` |
| 54 | 卡圖放大 | zoom-in | 等比例放大檢視 | 詳情 | 純 icon | ✓ `zoom` |
| 55 | 關係圖 | nodes | 卡牌關係圖 | 詳情 | icon＋文字 | ✓ `nodes`（第十三輪補登） |
| 56 | 陣營專頁 | faction-banner | 同陣營卡／英雄 | 詳情、圖鑑 | icon＋文字 | ✓ `faction-banner`（第十三輪補登） |
| 57 | 列印／個人清單 | printer | 列印清單三來源 | 總覽＋圖鑑 | icon＋文字 | ✓ `print` |
| 58 | 載入更多 | chevron-down-circle | 增量載入 48 張 | 圖鑑列表尾 | icon＋文字 | 合併 `chevron-down` |

### 2.4 構築（圖鑑／總覽內）

| # | 功能 | icon 名稱 | 語意 | 位置 | 文字保留 | 實際 |
|---|---|---|---|---|---|---|
| 59 | 多牌組切換 | decks-stack | 命名／切換牌組 | 構築區 | icon＋文字 | 合併 `deck`＋`folder-open` |
| 60 | 牌組複製／改名 | copy／pencil | 複製／改名 | 構築區 | 純 icon | 合併 `duplicate`＋`edit` |
| 61 | 構築比較 | columns-compare | 兩套並排差異 | 構築區 | icon＋文字 | 合併 `compare` 共用 |
| 62 | 版本歷史 | history-clock | 時間軸／還原 | 構築區 | icon＋文字（還原保留文字確認） | ✓ `history` |
| 63 | 費用曲線 | chart-curve | 費用分佈 | 構築／總覽 | icon＋文字 | 合併 `chart` 共用 |
| 64 | 匯出引用 | download | 匯出構築引用 | 構築區 | icon＋文字 | 合併 `download` 共用 |

### 2.5 英雄集

| # | 功能 | icon 名稱 | 語意 | 位置 | 文字保留 | 實際 |
|---|---|---|---|---|---|---|
| 65 | 英雄收藏 | heart | 收藏／僅看收藏 | 英雄卡、篩選列 | 純 icon／icon＋文字 | 合併 `heart` 共用 |
| 66 | 覺醒篩選 | awakening-star | 覺醒 10/16 篩選 | 英雄集 | icon＋文字 | ✓ `star` |
| 67 | 英雄雙人比較 | columns-compare | 兩位並排比較 | 英雄集 | icon＋文字 | 合併 `compare` 共用 |
| 68 | 關係跳轉 | link-arrow | 關係英雄詳情 | 英雄詳情 | icon＋文字 | 合併 `chevron-right`（清單直達） |
| 69 | 場景卡篩選 | scene-frame | 場景依陣營篩選 | 英雄集／場景區 | icon＋文字 | 合併 `map`（場景／地圖入口） |
| 70 | 章節索引 | book-open | 29 章劇情索引 | 英雄集 | icon＋文字 | ✓ `book-open`（第十三輪補登） |

### 2.6 競技場

| # | 功能 | icon 名稱 | 語意 | 位置 | 文字保留 | 實際 |
|---|---|---|---|---|---|---|
| 71 | 外部遊玩（itch.io／Pages） | external-link／play | 前往實際遊玩站 | 競技場 | 保留文字（主要 CTA） | ✓ `external`＋`play` |
| 72 | 模式一覽 | grid-modes | 模式清單 | 競技場 | icon＋文字 | 合併 `grid`／`arena` |
| 73 | 截圖切換／燈箱 | chevrons／expand | 截圖瀏覽 | 競技場 | 純 icon | 合併 `chevron-left`／`chevron-right` |
| 74 | 對局手記 | notebook | 手動手記 | 競技場／總覽 | icon＋文字 | 合併 `note`／`edit`（無 `notebook` 專屬） |

註：攻擊／結束回合屬外部遊玩站，本專區不設 icon、不浮現（浮現 bar 刪除裁決）。

### 2.7 勾稽摘要（規劃 74 項 × 實作 79 icon，第十三輪更新）

- **口徑差異**：規劃表 74 列是「功能條目」，實作 79 是「唯一 icon 註冊數」（第十三輪由 73 補登至 79），兩者口徑不同、不可直接相減。多個功能共用同一 icon（如 `compare` 承擔 #48／#61／#67、`heart` 承擔 #28／#44／#65、`download` 承擔 #18／#64），同時實作又細分出規劃未單列的 icon；勾稽結果 ✓45／合併共用 29／無專屬 0（歷史註記：補登前曾為 74 條目 vs 73 註冊）。
- 逐項結果（第十三輪更新）：✓ 有對應 icon **45 項**（原 38＋補登 7 個動作位置）；合併／共用 **29 項**；— 無專屬 icon **0 項**。補登明細：#9 `ellipsis`、#13 `text-size`、#23／#31 `funnel`（共用一註冊、共用五處分列）、#55 `nodes`、#56 `faction-banner`、#70 `book-open`；新增註冊 6、動作位置 7，註冊總數 73→79，不以 80 冒充。
- 實作細分、規劃未單列者：`minus`、`check`／`check-circle`／`half-circle`／`circle`（看板狀態）、`swap`（收藏匯出／匯入面板）、`save`、`eye`、`wifi-off`、`alert`、`info`、`merge`（合併匯入）、`select-check`、`duplicate`、`folder-open`、`target`、`sliders`、`arrow-down` 等。
- 名稱語意差異：規劃 `shuffle`→實作 `dice`；`gauge`→`activity`；`archive`→`database`；`compass-play`→`tour`；`folder-heart`→`folder`；`link-code`→`hash`；`awakening-star`→`star`；`calendar-card`／`calendar-range`→`mail`；`bell-clock`→`calendar`。`contrast` 與 `half-circle` 圖形相同（半圓）但語意不同，勾稽勿誤判同一項；`copy` 與 `duplicate` 僅差加號。
- 說明頁一一對應：註冊表、型別與 SVG 路徑表三者同為 79 項，說明頁直接渲染註冊表並可依所在分頁篩選，無平行清單；雙軌摘要分開計算註冊覆蓋與動作／使用覆蓋；清單中無雲端硬碟 icon（前端不顯示裁決，屬預期），浮現 bar 未加回。



## 3. icon 說明頁規格

- 入口：總覽功能區＋說明中心分類各一入口（icon＋文字「icon 說明」），不新增浮現鈕、不佔底部導覽。
- 內容：全部 icon 逐項列出——icon 本體（實際使用尺寸）、名稱、用途一句、所在分頁／位置、是否保留文字；分組依全站／總覽／圖鑑／構築／英雄集／競技場。
- 搜尋：以名稱／用途／分頁關鍵詞搜尋（繁體中文），無結果明示；搜尋不捏造別名。
- 雙軌驗收（註冊覆蓋與動作覆蓋分開，不得互推）：(a) 註冊 icon 覆蓋——說明頁渲染註冊表 79 個唯一 icon，逐項核對註冊表／型別／SVG 路徑表同為 79 項（79/79 僅證明註冊覆蓋）；(b) 動作／使用覆蓋——介面每一 icon 鍵／動作須在說明頁有對應項且 aria-label 一致，共用 icon 承擔多個動作時須分列各動作項（如 `compare` 承擔多卡對比／構築比較／英雄比較三動作，說明頁分列三項、aria-label 區分）。兩邊數量相等本身不證明任一覆蓋（共用使動作數可多於唯一 icon 數），差異逐項列出。
- 互動：點說明項可跳轉至該功能所在分頁（不自動執行危險動作）；返回保留搜尋狀態。
- 整潔：說明頁本身用列表／格狀切換，預設格狀緊湊排列，不加裝飾圖。

## 4. 缺口與衝突建議

| # | 議題 | 建議 |
|---|---|---|
| 1 | 「比較」三處共用 columns-compare（多卡／構築／英雄） | 共用 icon 可接受，但 aria-label 須區分（多卡對比／構築比較／英雄比較），說明頁分列三項 |
| 2 | 「歷史」語意重疊（最近使用／版本歷史／搜尋歷史） | 最近使用用 history、版本歷史用 history-clock、搜尋歷史不另設 icon（併入搜尋面板文字列） |
| 3 | 「匯出」多處（收藏／備註／構築／列印） | 共用 download，aria-label 帶對象；列印用 printer 區分 |
| 4 | 收藏 heart 與收藏夾 folder-heart 相近 | 填色狀態只給 heart 切換；分組鍵保留文字避免混淆 |
| 5 | 純 icon 語意學習成本（關係圖 nodes、引用碼 link-code） | 保留 icon＋文字，不純 icon 化 |
| 6 | 每日卡下方空間利用與密度 | 填補以既有區塊為限；若仍有空白，優先放大每日卡圖（等比例）與七日預覽，不新增功能 icon 湊數 |
| 7 | 說明中心既有 23 則與 icon 說明頁重疊 | 說明中心保留分類條目連至 icon 說明頁，不重複維護兩份 icon 清單 |
| 8 | 真機／200%／VoiceOver 未驗 | icon 化完成後列真機驗收清單：觸控目標、長按 tooltip、朗讀名稱、200% 不溢出 |
| 9 | builder 進行中、實際落地數未知 | 完成後以本書盤點表逐項勾稽，新增／未落地項回填實際欄並修訂本書版本 |

## 5. 驗收里程碑表

| 階段 | 預期步驟／內容 | 驗收標準 | 實際（待填） |
|---|---|---|---|
| M1 規劃書 | 本書交付 PDF＋Markdown | 盤點表完整、硬約束明示 | 本書已交付（見回報） |
| M2 icon 化落地 | 功能鍵依配置表 icon 化 | 純 icon 皆有 aria-label／tooltip；危險類保留文字；390px 無溢出 | **已完成並於第十三輪補登**：79 唯一 icon、44px 觸控、390px 無溢出、emoji 殘留 0；規劃 74 項逐項勾稽（✓45／合併29／無專屬0） |
| M3 icon 說明頁 | 說明頁上線、雙入口 | 搜尋可用；註冊 icon 覆蓋（79/79）與動作／使用覆蓋分開驗收，共用 icon 分列動作項，不以數量相等為據 | **已完成**：註冊覆蓋 79/79（動作覆蓋另依第 3 節雙軌逐項核對、funnel 五處分列）、搜尋實測（7 詞命中）、三入口（總覽／說明中心／每日卡快速入口）皆實測開啟 79/79 |
| M4 每日卡下方利用 | 空白填補排版 | 首屏空白明顯減少、卡圖等比例、不遮擋 | **已完成**：屬性 chips＋風味文、四格（明日信使／收藏／里程碑／同步）、快速 icon 列，入口可點實測 |
| M5 真機驗收 | iOS／Android 實機、200%、VoiceOver | 觸控／朗讀／溢出逐項通過或明示未驗 | 未驗（既有清單） |
| M6 同步遠端 | 更新 docs/SPACE-STATUS.md 開 PR | checks 全綠、合併逐項核准 | PR #161 已合併（main `8c920a5`，2026-12-21 23:10 Asia/Taipei）；第十三輪更新（79 註冊、7 項已補登）另開 PR 同步，合併待 DingJun 逐項核准 |

## 附錄：命名與維護

- icon 名稱用英文 kebab-case 語意名（如 `folder-heart`），中文名稱用於 aria-label／tooltip／說明頁，三者對照表即第 2 節盤點表。
- 新增功能先在本表登記 icon 與文字保留等級，再實作；刪除功能同步移除說明頁項。
- 本書修訂時更新日期與實際欄，不覆寫歷史版本口徑。
