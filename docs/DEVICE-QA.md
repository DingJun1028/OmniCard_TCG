# 真機 QA 清單自動化

視口 **450×920**（mobile、touch、DSF 2）。工具：`tools/device-qa.mjs`。

## chrome-devtools MCP 計畫

```text
npx -y chrome-devtools-mcp@latest --no-performance-crux --no-usage-statistics --isolated
```

`--no-performance-crux` 擋 trace URL 送 Google CrUX API。逐槽：emulate
450×920 → navigate `arena/index.html` → wait selector → screenshot →
收集 bounding boxes 與 computed `object-fit`。

## 槽位（6）

| id | 檢查 |
|---|---|
| home-cta | 首頁單一 CTA 非空白、可見、無橫向溢出 |
| first-script | 首局三分鐘腳本步驟與 CTA 可見 |
| hand-bottomnav | 手牌與底部選單不重疊、卡圖 `contain` 不變形 |
| battlefield | 戰場資訊三層徽章可讀、卡圖不變形 |
| stage-frame | 關卡專屬框與信物可見 |
| avg-cutscene | 戰前／戰後過場框與對話可見 |

## 證據判定

`evaluateEvidence(evidence)`：每槽須有截圖檔＋bytes>0＋geometry。
缺證據一律 **`not-run`**，不得宣稱真機 QA 通過；重疊、空白、溢出、
`object-fit: fill` 變形判 fail。截圖是證據，不是核准；合併仍逐 PR 核准。

本文件與工具只定計畫與判定，未實跑截圖時狀態就是 not-run。
