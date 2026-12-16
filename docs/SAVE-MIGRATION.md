# 存檔遷移／備份還原演練（arena/save-store.js）

## 遷移鏈
- 版本：**v0** 裸 JSON（無信封）→ **v1** 信封 `{schemaVersion:1,data}` → **v2** 信封
  `{schemaVersion:2,savedAt,checksum(FNV-1a),data}`（現行 `SCHEMA=2`）。
- `MIGRATIONS` 逐級定義（0→1、1→2），`migrateData(data, from)` 依序跑完；新增版本往後接一級，
  不改舊級語意。讀取（`load`）遇舊版自動遷移並寫回 v2。
- **未來版本保護**：`schemaVersion > 2`（較新版遊戲寫的存檔）只讀回資料，`save` 拒絕降級覆寫、
  原檔不動，避免舊版程式洗掉新版存檔；`diagnose` 報 `future`。

## 損毀回復
- 雙槽：主槽 `key`＋備槽 `key.bak`（寫入前保留上一版）；主槽損毀/校驗失敗回退備槽並修復主槽
  （`diagnose` 報 `recovered-from-bak`）。
- 雙槽皆損毀：原樣隔離至 `key.corrupt`／`key.bak.corrupt` 保留證據，`load` 回 `null`，
  不靜默丟棄；`diagnose` 報 `corrupt`＋`quarantined:true`。
- `diagnose(key)`／`diagnoseAll()`：逐鍵狀態 `empty|ok|legacy-vN|future|recovered-from-bak|corrupt`
  ＋主/備槽 bytes，設定頁演練一併顯示異常鍵數。

## 匯出／匯入驗證
- 匯出包 **v2**：`{format,version:2,exportedAt,entries,raw,checksum}`，checksum 為 entries+raw
  正規化（鍵排序）JSON 的 FNV-1a；竄改/截斷即校驗失敗拒絕匯入。舊 v1 包（無 checksum）仍可匯入。
- `validateBundle(text)` dry-run：格式/版本/白名單鍵/raw/大小（2MB）/`__proto__` 全驗證、
  **不寫入**，回預覽（組數/鍵清單）；設定頁匯入先預覽確認再寫。
- `importAll` 原子寫入：先全量驗證，再快照所有受影響鍵（含 `.bak` 與 raw），任一步失敗
  全數回滾至匯入前（原本不存在的鍵移除），不留半套存檔。
- **裸鍵**（`BARE_KEYS`：spirit/elements/modes/analytics/firstRun/a11y，讀寫未接 OmniSave）：
  匯出只窺視（`peek`）不遷移原檔，匯入寫回裸 JSON（舊值留 `.bak`），避免信封格式弄壞裸讀取器；
  已接線鍵（收藏/戰役/RPG/回放/牌組/每日/回放種子）匯入走信封雙槽。

## 備份還原演練
- `OmniSave.drill()`：全在記憶體沙箱跑 8 場景——v0→v2、v1→v2、主槽損毀回退、雙槽損毀隔離、
  匯出→匯入往返（含裸鍵）、竄改包拒絕、匯入失敗原子回滾、未來版本保護；**不碰真實存檔**。
- 設定頁「備份還原演練」按鈕：跑 drill＋`diagnoseAll`，toast 顯示通過數與異常鍵數。
- 測試：`tests/test-save-migration.mjs`（含 storage 中途拋錯回滾、v1 包相容、演練不碰真檔）。
