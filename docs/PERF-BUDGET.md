# 效能預算 PERF-BUDGET

量測：`node tools/perf-budget.mjs`（`--json` 機器讀）。CI 由 `tests/test-perf-budget.mjs` 守門檻。

| 項目 | 預算 |
|---|---|
| arena/index.html | ≤ 520,000 B |
| 首屏 eager（index＋同步 script） | ≤ 780,000 B |
| 首屏 eager gzip | ≤ 260,000 B |
| 最大懶載分片 | ≤ 600,000 B |
| arena 總量 | ≤ 9,900,000 B |

- 圖片懶載：卡面縮圖 `arena/thumbs/` 分片按需載入、spirit-art 按需載入，皆不進首屏；卡圖 `loading="lazy" decoding="async" fetchpriority="low"`，`object-fit:contain`＋`aspect-ratio:5/7` 等比例不變形。
- 首屏量測：arena 於主 CTA 可見時打 `performance.mark('omnicard:first-cta')`，`window.__omniPerf.firstCtaMs` 本機可讀，不上傳。
- 超預算先分片／懶載，不得放寬首屏預算或壓縮變形圖片。例外（2026-12-20 DingJun 真機回饋「英雄輯全部解析度都不夠高」）：英雄輯 39 圖由 240×336／192×108 以原圖重出直式寬 480／場景 640×360 WebP q80，皆為開啟英雄集才載入的懶載分片，首屏 eager 779,992 B 不變；arena 總量預算因此由 6,800,000 放寬至 9,900,000 B，index／eager／gzip／最大懶載分片預算不放寬。
