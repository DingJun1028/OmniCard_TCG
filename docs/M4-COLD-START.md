# M4 社群冷啟動（階段 B，更新至 #136）

目標：有效回饋 30 份、首次完成率基準、至少一輪迭代。現況（2026-12-17）：回饋 0/30，
itch.io 公開版已同步 #136（結束回合可見、E 鍵結束回合、最佳實踐整併）。

## 回饋收集深化（`src/feedback/m4-feedback.mjs`）

- 分類：blocker／bug／balance／ux／tutorial／story／wish／other；嚴重度 P0／P1／P2（blocker 自動 P0）。
- 渠道：line／threads／facebook-zh／facebook-en／itch／github／direct，未知歸 direct。
- 去重：正規化文字雜湊，同內容只計一份；空回饋不計。
- 隱私：彙總前去除 email／電話／anonId，不蒐集個資、不上傳、不自動發送。
- 進度：`aggregateFeedback` 回 total／remaining／progressPct／分類・渠道・嚴重度計數與 blocker 清單。
- 平衡紀律：樣本 <30 不調數值、30–99 初步觀察、≥100 才建議單變量（先手勝率目標 48–52%）。

## 招募文案（#136 版，備妥未發送）

登記於 `M4_RECRUITMENT`（status: prepared-not-sent），四渠道各一版、連結帶 `?ref=` 歸因：

- LINE：`?ref=line`（熟人短版，問打到第幾關／卡在哪）
- Threads：`?ref=threads`（問哪張太強）
- Facebook 中文：`?ref=facebook-zh`（明示需要 30 位試玩者、附回饋入口）
- Facebook English：`?ref=facebook-en`

宣稱僅限已驗證事實：192 卡 Standard 合法池、34 關史詩劇情、繁中／English、免安裝。
**發布逐篇核准**；本文件與模組不對外發送、不上傳、不發布。

## 驗證

`tests/test-m4-feedback.mjs` 斷言分類／嚴重度／去重／隱私去除／進度／文案渠道與未發送狀態。
真人回饋進來後以同一彙總函數更新追蹤板，不以估計冒充份數。
