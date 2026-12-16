# 平衡儀表板真人數據匯入（自願匯出彙總）

CPU 模擬（`docs/BALANCE-DASHBOARD.md`）先手勝率 64.66% 被代理模型放大，
正式調值須以真人對局為準。本功能把玩家**自願匯出**的埋點在本機彙總成
先後手勝率與卡牌使用，**不自動上傳、不蒐個資、不改任何數值**；
判讀只給方向，調值仍待 DingJun 裁決。

## 流程

1. 玩家在設定頁「匯出埋點 JSON」（`voluntary:true`，白名單清洗後事件）。
2. 彙總者在設定頁「匯入真人平衡數據」多選匯入，可「匯出平衡彙總 JSON」留檔。
3. 純邏輯：`src/engine/balance-import.mjs` `aggregateVoluntaryBalance`，
   arena 同步副本 `arena/balance-import.js`（`window.OmniBalanceImport`）。

## 事件欄位（match_complete 白名單）

`win`（必填布林）、`first`（玩家是否先手；arena 玩家恆先手，舊匯出無此欄＝未知不猜）、
`cards`（本局玩家實際打出的卡 id，含重複張數，上限 60、id 格式清洗）、
`mode`/`pool`（標籤清洗）、`turn`（1–200）。
`anonId/email/name/ip/deck/hand` 等非白名單欄位一律丟棄；
聯盟匯出清洗（`src/affiliate/affiliate-local.mjs`）同步保留上述欄位。

## 彙總輸出

- 檔案接受/拒絕（只收 `voluntary:true`，壞檔拒絕不補）、重複計數警告（無匿名 ID 去重）。
- 對局數、玩家勝率、作為先手/後手勝率、先手方勝率（目標 48–52%）、平均回合。
- 依 mode/pool 勝率；卡牌使用：出現局數、總張數、該卡在場勝率、使用率（依局數排序）。
- 樣本判讀：先後手已知 <30 局 `insufficient` 不下結論；30–99 `preliminary` 初步訊號不調值；
  ≥100 `actionable` 才對照 48–52% 給建議（>52% 可小步試後手護盾+2 單一變量），
  執行仍待 DingJun 裁決，`valuesChanged:false`。
