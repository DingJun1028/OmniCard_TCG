# 真機 QA 清單自動化

視口 **450×920**（mobile、touch、DSF 2）。工具：`tools/device-qa.mjs`。

## chrome-devtools MCP 計畫

```text
npx -y chrome-devtools-mcp@latest --no-performance-crux --no-usage-statistics --isolated
```

`--no-performance-crux` 擋 trace URL 送 Google CrUX API。逐槽：emulate
450×920 → navigate `arena/index.html` → wait selector → screenshot →
收集 bounding boxes 與 computed `object-fit`。

## 槽位（9）

| id | 檢查 |
|---|---|
| home-cta | 首頁單一 CTA 非空白、可見、無橫向溢出 |
| first-script | 首局三分鐘腳本步驟與 CTA 可見 |
| hand-bottomnav | 手牌與底部選單不重疊、卡圖 `contain` 不變形 |
| battlefield | 戰場資訊三層徽章可讀、卡圖不變形 |
| stage-frame | 關卡專屬框與信物可見 |
| avg-cutscene | 戰前／戰後過場框與對話可見 |
| env-trap-labels | 環境／雙方陷阱標籤逐對不檔字、字級 ≥11px、未截斷 |
| unit-zone-labels | 單位區／環境標籤不檔字、卡圖不變形 |
| mulligan-hand | 起手調度手牌與底部選單不重疊、觸控目標 ≥44px |

## 證據判定

`evaluateEvidence(evidence)`：每槽須有截圖檔＋bytes>0＋geometry。
缺證據一律 **`not-run`**，不得宣稱真機 QA 通過；重疊、空白、溢出、
`object-fit: fill` 變形判 fail。截圖是證據，不是核准；合併仍逐 PR 核准。

本文件與工具只定計畫與判定，未實跑截圖時狀態就是 not-run。

## 實跑準備（階段 A 發布門）

```text
node tools/device-qa.mjs --prepare --commit <main-sha> > qa-shots/manifest.json
```

範本 9 槽全 `not-run`；實跑後逐槽填截圖檔、bytes、sha256、geometry
（含 labels 標籤矩形／字級、touchTarget、image 自然尺寸），並填
`capturedAt`／`device`／`commit`。`validateEvidenceManifest` 驗
manifest 完整性與 commit 一致；幾何檢查含標籤逐對重疊面積、
字級下限、截斷、觸控目標、圖片比例變形、壓到底部選單。
缺標籤幾何的標籤槽不放行。未實跑前 verdict 維持 not-run，
不得宣稱真機 QA 通過。
