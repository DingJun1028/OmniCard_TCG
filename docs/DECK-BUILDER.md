# 牌組構建工具 P1（2026-12-16）

專家審查 P1「構建深度」第一步：arena 構築 UI 接 Standard `validateDeck`（`docs/STANDARD-FORMAT.md` 後續項）。

## 功能（設定分頁 → 牌組構建）
- 目錄：Standard 合法池 192（維度信使 124＋OmniCard 68）扣除覺醒卡 11（獨立覺醒區 4，不進主牌組）＝181 張可構築；全域 ID `courier:`／`omni:` 解同號碰撞。
- 搜尋（卡名／編號／類型／關鍵字）、卡池篩選、費用上限篩選，依費用排序；＋／− 調整張數。
- 規則即時把關：主牌組 30、同名上限 3、傳說（L／legendary）上限 1；超限擋下並 toast 說明。
- 費用曲線（0–7+）、平均費用、類型分佈、合法性狀態（`✓ Standard 合法`／第一個錯誤）。
- 牌組槽：命名儲存／載入／刪除多副牌組；目前牌組與槽存 `omnicard.decks.v1`（OmniSave 信封，納入存檔匯出入白名單）。
- 牌組碼：`OMNI-DECK-1.<base64url JSON>` 複製分享／貼上匯入；匯入先預覽（缺卡＝未知／非 Standard、非法＝超上限／總數不合逐項列出），合法才出現「確認匯入」，未通過不覆寫目前牌組。
- 官方入門 3 套（`src/decks/starter-decks.mjs`，Standard 合法、同名 ≤2、平均費用 2.6–3.0）：入門・光輝特快／入門・瓦爾哈拉鍛爐／入門・萬能元鑰；與 4 套 124 預組皆可「複製到構築器」再修改（預組裸卡號轉 `courier:` 全域 ID）。
- 關鍵字篩選：速攻／先攻／嘲諷／貫穿／帷幕／飛行／隱匿／陷阱／全域環境下拉，與搜尋／卡池／費用上限疊加。
- 出戰：勾「使用自訂牌組」且合法時，「新對局」我方牌組改用自訂 30 張（預組優先；未合法自動退回隨機組牌並在勾選時提示）。

## 程式
- 純邏輯 `src/decks/deck-builder.mjs`：`buildCatalog/addCard/removeCard/validateCounts/deckStats/filterCards/encodeDeckCode/decodeDeckCode/copyPrecon/previewDeckCode/KEYWORDS`＋`starter-decks.mjs` OFFICIAL_STARTERS，arena 內嵌同步邏輯（同既有模式）。
- 測試 `tests/test-deck-builder.mjs`。

## 未做（後續）
備牌 6 換入（BO3 待裁決）、覺醒區自選 4、奧義自選已在收藏分頁、構築分享卡圖、雲端牌組。
