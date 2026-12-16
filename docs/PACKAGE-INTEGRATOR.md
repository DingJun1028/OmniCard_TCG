# 遊戲包裝整合器（Package Integrator）

單一入口產出全部發布包，取代逐包手動打包；統一 manifest／sha256／回讀驗證，產物可重現（固定時間戳、排序、不含建置時間）。

## 目標

| target | 產物 | 用途 |
|---|---|---|
| `itchio` | `dist/omnicard-itchio-html.zip` | itch.io browser-play（`index.html` 在 zip 根，沿用 `tools/package-itchio.mjs` 格式與驗證） |
| `pages` | `dist/pages/` 目錄＋`dist/omnicard-pages.zip` | GitHub Pages／Altare 鏡像同步（`arena/`＋`gallery/`＋根目錄轉址頁） |
| `offline` | `dist/omnicard-offline.zip` | 離線分享（`omnicard-arena/` 資料夾＋`README-OFFLINE.txt`） |

每包附 `manifest.json`（逐檔 size／sha256）；`dist/release-manifest.json` 總表記錄每包 size／sha256／檔數與版本（`GITHUB_SHA` 前 12 碼，本機為 `local`）。

## 用法

```bash
node tools/package-game.mjs                 # 三包全產 → dist/
node tools/package-game.mjs --target itchio # 只產 itch.io 包
node tools/package-game.mjs --dry-run       # 只列計畫，不寫檔
node tools/package-game.mjs --verify dist   # 依 release-manifest 回讀驗證（sha256/大小/CRC/必要檔）
```

## 打包前檢查（preflight）

- `arena/index.html` 必須存在。
- `index.html` 的靜態本地 `src`／`href` 引用必須全數存在於 `arena/`，缺檔即阻擋打包並列出缺檔，避免上線破圖／缺腳本。註解、`<script>`／`<style>` 內文與模板字串／動態組字（如 `src="${...}"`）不視為靜態引用，不誤報缺檔。

## 邊界

- 本工具只打包與驗證，**不發布**：itch.io 上傳取代、重勾 browser-play、Save、公開頁驗證仍逐項核准（見 itchio_publish 技能）。
- 不改遊戲規則、存檔格式與 arena 內容；`tools/package-itchio.mjs` 保留為 itch.io 單包入口，整合器重用其 zip 格式與驗證。
- 測試：`node tests/test-package-game.mjs`（合成 fixture，13 項：引用解析、模板字串不誤報、preflight 阻擋、三目標、dry-run、可重現 sha256、竄改偵測）。
