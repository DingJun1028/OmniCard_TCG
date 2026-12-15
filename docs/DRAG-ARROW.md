# 攻擊拖曳箭頭（2026-12-15）

競技場呈現層功能，不改任何規則、數值或存檔。

- 拖曳我方可攻擊單位（非疲勞、未攻擊、非 JunAiKey）：超過 12px 後出現 SVG 虛線箭頭（金色，指向合法目標時轉綠），來源單位與目標高亮。
- 放開在敵方單位上 → 呼叫既有 `doAttack(i)`；放開在敵方主堡列（對手主堡標題列）→ `doAttack(-1)`。JunAiKey 不可被指定（規則 v2.2.0）。
- 放開在空白處／按 Esc／pointercancel → 取消，不攻擊；拖曳後抑制隨之而來的 click，避免誤觸選取。
- 原點選流程保留：選單位後點敵單位，或按「攻擊主堡」。
- 提示文字中英雙語（`#draghint`）；箭頭 `pointer-events:none` 不阻擋操作；`prefers-reduced-motion` 關閉箭頭 transition。
- 驗證：`tests/test-drag-arrow.mjs` 靜態斷言；真機拖曳手感待截圖 QA。
