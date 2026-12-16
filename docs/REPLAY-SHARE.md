# 回放分享深化（2026-12-17）

回放連結定點到步＋逐步解說機制劇情融合；呈現層 only，不改規則、數值與存檔格式（`omnicard.replay.v1` 不變）。

## 功能
- **v2 定點連結**：`?ref=replay#replay=<base64url {v:2,seed,step,steps}>`；「分享回放（定點此步）」以目前步數分享，落地直接跳到該步並開啟紀錄面板（hash 保留，重新整理不遺失）。
- **舊連結相容**：舊版裸陣列 `#replay=<base64url steps[]>` 照常解碼（自第 1 步）；壞連結／未來版本回空不猜，步數上限 500、欄位白名單清洗。
- **落地保留**：分享回放載入後鎖定（`replayLocked`），開局與 `render` 不再清空／混入本機對局步驟；玩家按新對局才解鎖重錄。（修復舊缺陷：`#replay=` 落地後被開局 `newGame()` 清空，實際看不到。）
- **逐步解說**：每步以與前一步差分分類（開局／進場／退場／主堡受擊／護盾疊加／回合推進／持平／終局），「機制：…劇情：…」中英雙語融合——機制句講召喚失調、護盾吸收與真傷、護盾可疊加不消退；劇情句走維度信使郵路，正典用字主堡 Core Bastion、封緘 Seal、奉獻 Devotion。`aria-live` 播報。
- **亮點跳轉**：首傷／最大擺盪／終局自動標記，點按跳步；上一步／下一步按鈕（暫停後逐歩），滑桿夾限。
- **分享文字**：步數・回合・勝負＋定點步解說＋連結。
- **效能**：`arena/replay-share.js` 懶載（分享連結落地／回放渲染／分享時才載），不進首屏 eager 預算。

## 程式
- 純邏輯 `src/share/replay-share.mjs`：`sanitizeReplaySteps/encodeReplayPayload/replayShareUrl/decodeReplayHash/stepCommentary/replayHighlights/replaySummary/replayShareText`；arena 同步副本 `arena/replay-share.js`（`window.OmniReplayShare`），測試驗同輸入同輸出。
- 測試 `tests/test-replay-share.mjs`。

## 未做（後續）
回放匯出檔案／QR code、結算卡嵌回放連結、解說語音。
