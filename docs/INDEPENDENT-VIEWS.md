# 獨立分頁 View

7 分頁（戰場／關卡／奧義・覺醒／收藏／信使／紀錄／設定）各自獨立畫面，呈現層 only，不改規則／數值／存檔。

- 非戰場 View 開啟時戰場完全隱藏（`body.panelopen #battlefield{display:none}`），不再是接在戰場下方的長頁捲動定位；背景捲動鎖定。
- 每個 View 獨立捲動（`overscroll-behavior:contain`），切換時保存並還原各自捲動位置。
- Hash 路由 `#/battlefield|campaign|arts|collection|courier|log|settings`：可深連結、瀏覽器返回鍵切換；首局未解鎖的分頁深連結會回到戰場（尊重 first-run 鎖定）。
- 無障礙：底部導覽 `role=tablist/tab`＋`aria-selected/aria-controls`，畫面 `role=tabpanel`＋`aria-hidden` 同步；進場動畫尊重 `prefers-reduced-motion`。
- 既有 `showPanel(id,btn)` 介面不變，埋點 `mode_enter` 與首局解鎖流程照常運作。

驗證：`node tests/test-independent-views.mjs`。
