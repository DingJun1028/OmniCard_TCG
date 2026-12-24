# 無障礙 Accessibility

範圍：競技場呈現層。規則、卡池、數值、存檔格式不變；偏好只存本機
`omnicard.a11y.v1`，不上傳、不蒐個資。邏輯 `src/a11y/accessibility.mjs`，
arena 鏡像 `arena/a11y.js`（`window.OmniA11y`）。

## 鍵盤焦點

- 既有：跳到戰場連結、`:focus-visible` 金框、可點卡片/收藏卡/地圖格
  `tabindex=0`＋Enter/Space 觸發、Esc 關卡面詳情、卡面詳情焦點陷阱。
- 新增焦點還原：`render()` 以 `innerHTML` 重建手牌/單位區後，焦點原本
  掉回 `body`；現以「容器＋序號」焦點鍵（`data-a11y-key`）還原到重建後
  的同一張卡，鍵盤連續操作不中斷。
- 底欄 tablist 採 WAI-ARIA tabs pattern：roving tabindex（只有選中 tab
  在 Tab 序內）＋←/→/↑/↓ 循環、Home/End 跳首尾，移動即切換並同步
  `aria-selected`。
- 劇情對話框（`#avgOverlay`）：開啟焦點入框、Tab 陷阱、關閉還原焦點，
  與卡面詳情一致。
- 設定「強化鍵盤焦點框」：`body.a11y-focus-strong` 雙線粗框。

## aria

- 卡片 `aria-label` 由「只有規則文字」強化為卡名＋可見資訊（類型/費用/
  攻防）＋狀態標籤＋「按 Enter 選取」，中英隨語言切換。
- 已選取/調度標記卡加 `aria-pressed="true"`。
- 收藏/經驗進度條補 `role="progressbar"`＋`aria-valuemin/max/now`
  （寬度百分比同步）；回放滑桿補 `aria-label`。
- `#a11yLive` polite live region（`OmniA11y.announce`）供狀態播報；
  既有 `#status`/`#toast` live region 不變。

## 色盲友善威脅標籤

狀態不只靠顏色：圖示＋文字（既有）＋邊框圖樣三重編碼，預設開啟，
設定可關（`body.a11y-cvd`）。

| 狀態 | 圖示 | 邊框圖樣 |
|---|---|---|
| 威脅 Threat | ⚠ | dashed 虛線（卡框白虛線） |
| 可攻擊 Ready | ⚔ | solid 實線 |
| 嘲諷 Taunt | 🛡 | double 雙線 |
| 疲勞/已攻擊 | 💤/✓ | dotted 點線 |

已選取雙線、調度標記白虛線、拖曳目標白虛線；每日挑戰圓點改形狀編碼
（未完成圓形、完成方形），紅綠色盲可分辨。`forced-colors` 下圖樣保留、
顏色交給系統。

## 減少動態

- 既有：`prefers-reduced-motion` 全域 CSS、敵方演出零等待。
- 新增設定「減少動態」三段：跟隨系統（預設）／一律減少／完整動畫，
  使用者明確選擇優先於系統。`body.a11y-reduce-motion` 全域停用動畫/
  過渡/平滑捲動，`enemyFxReduced()` 改查 `OmniA11y.reducedMotion()`，
  敵方演出等待與 CSS 同步；系統設定變更即時套用（auto 時）。

## 驗證

`tests/test-accessibility.mjs`：偏好正規化、動態解析優先序、四狀態圖樣
互異、tab 方向鍵/roving、焦點鍵、卡片 aria-label 中英、arena 接線。
## 五項設定與即時預覽（建構子任務）

設定頁五項：減少動態（三段）、文字大小（100/115/130%，預設 100 維持現行體驗）、
高對比（黑底白字＋黃色按鈕/狀態）、色盲友善標籤（預設開）、長按改點按放大
（預設關＝長按 450ms；開啟後點按即放大，原動作經詳情內「執行原動作」按鈕執行，
不遺失出牌/攻擊/選取）。五項共用同一預覽卡（`#a11yPreview`）：調整即時反映
字級、對比、標籤圖樣、動態脈衝與手勢提示，偏好只存本機 `omnicard.a11y.v1`。

未驗證（真機）：長按/點按手勢、200% 顯示（故文字大小上限 130%，不開放 200%）、
VoiceOver 播報皆待真機實測，不得宣稱已驗證。未宣稱螢幕閱讀器實機驗證；
真機 QA 槽位見 `docs/DEVICE-QA.md`。
