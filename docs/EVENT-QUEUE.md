# 事件佇列＋回合狀態機（P0-6）

`src/engine/event-queue.mjs`：純函式、零相依、確定性。取代覺醒連擊／漩渦啟動／
橫移／裝備被動散落在各結算函式的 if-else 硬接，人／CPU／回放共用同一結算路徑。

## 事件佇列

- 型別與預設優先級（小先結算）：`response` 10 → `trap` 20 → `state-check`/`death` 30
  → `trigger`/`awakening` 40 → `effect`/`move` 50 → `draw` 60 → `turn` 70；
  同優先級 FIFO（seq）。
- `createEventQueue({ maxChain=32, maxQueue=512 })`：`enqueue` / `on(type, handler)` /
  `addTrigger({ on, when, run })`（條件觸發，裝備被動型）/ `drain(state, { onEvent })`。
- handler 回傳事件（單一或陣列）或 `api.enqueue` 續連鎖，自動 `chainDepth+1`；
  超過連鎖/佇列上限的事件記入 `dropped`（含原因），不靜默消失、不掛死。
- `state.winner` 已定時 drain 預設即停；`onEvent` 為狀態檢查與呈現層動畫佇列掛點。
- `log` 記錄每筆結算（seq/type/priority/chainDepth/source），供回放與除錯。

## 回合狀態機

`createTurnMachine()`：`start → draw → main → combat → end →` 下一位 `start`；
`main` 可跳過戰鬥，`combat` 可回 `main`（攻防後續出牌）。非法轉移回 `{ok:false}`。
`PHASE_ACTIONS` 定義各階段允許行動（出牌/裝備/覺醒/奧義/環境/陷阱/移動/啟動/攻擊），
呈現層據此啟用按鈕、引擎據此驗證。換手與回合數自動遞增，`history` 全程記錄。

## FSM 六步整合

`resolveWithQueue(state, queue, { action, events, apply, checkWinner })` 與
`battlefield.mjs` 的六步對齊（宣告→目標→回應窗口→結算→狀態檢查→清理）：
回應步先結算低優先級數事件（回應/陷阱介入），結算步套用 `apply` 後結算其餘事件；
狀態檢查後已分勝負即跳至清理。

## 確定性回放

`replay(initialState, events, register)` 以相同初始狀態＋事件序列重跑，
回傳最終狀態與結算紀錄，供黃金回放逐格比對。

arena 接線（2026-12-16）：`arena/event-queue.js` 為瀏覽器版（同步本模組），
arena `fsm()` 結算改走 `resolveWithQueue`（`onPhase` 寫雙語 FSM log、
`checkWinner` 於狀態檢查步結算勝負、effect 事件 drain 後記入 `G.queueLog`）；
陷阱仍於 apply 內即時觸發，完整 trigger 註冊（回應窗口介入）為後續。
每局種子 `G.replaySeed` 以 mulberry32 驅動洗牌/隨機牌組/奧義抽選/日蝕轉移，
存 `omnicard.replaySeed.v1`（已入存檔匯出入白名單）並寫入每步回放紀錄；
每日挑戰以其固定種子開局（`newGame(cfg.seed)`），調度以種子衍生重洗。

## 驗證與後續

- `tests/test-event-queue.mjs` 9/9：優先級/FIFO、連鎖、連鎖上限截斷、條件觸發、
  勝負即停、狀態機路徑與非法轉移、FSM 整合、回放確定性。
- 後續接線：陷阱/覺醒連擊/漩渦啟動/橫移改註冊 trigger 於回應窗口介入、
  對手行動動畫佇列以 `onEvent` 呈現。不改規則/數值。
