# 效能預算 PERF-BUDGET

量測：`node tools/perf-budget.mjs`（`--json` 機器讀）。CI 由 `tests/test-perf-budget.mjs` 守門檻。

| 項目 | 預算 |
|---|---|
| arena/index.html | ≤ 520,000 B |
| 首屏 eager（index＋同步 script） | ≤ 780,000 B |
| 首屏 eager gzip | ≤ 260,000 B |
| 最大懶載分片 | ≤ 600,000 B |
| arena 總量 | ≤ 6,800,000 B |

- 圖片懶載：卡面縮圖 `arena/thumbs/` 分片按需載入、spirit-art 按需載入，皆不進首屏；卡圖 `loading="lazy" decoding="async" fetchpriority="low"`，`object-fit:contain`＋`aspect-ratio:5/7` 等比例不變形。
- 首屏量測：arena 於主 CTA 可見時打 `performance.mark('omnicard:first-cta')`，`window.__omniPerf.firstCtaMs` 本機可讀，不上傳。
- 超預算先分片／懶載，不得放寬預算或壓縮變形圖片。
