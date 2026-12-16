# 發布門檻總檢

`tools/release-gate.mjs` 一次檢查五道門，自動證據與人工證據分離：
未提供證據一律 `blocked`／`not-run`，絕不推定通過。本工具只檢查，
**不合併、不上傳、不發布**；`ready-for-approval` 只代表可送 DingJun 逐項核准。

| 門 | 自動檢查 | 人工證據／阻擋動作 |
|---|---|---|
| CI workflow | `.github/workflows/ci.yml` 存在且含 `gate`／`package` job 與 `tools/ci-gate.mjs` | DingJun 網頁加入 ci.yml、確認 Actions `gate` 綠燈、設 branch protection required check=`gate` 後 `--branch-protection verified` |
| itch.io 登入 | 無（不碰帳密） | 修復 Secure Vault 帳密或 itch.io↔GitHub 連結，登入 edit 頁成功後 `--itch-login verified`；上傳取代＋重勾 browser-play＋Save 仍逐項核准 |
| 真機 QA | `tools/device-qa.mjs` 六槽位證據判定（450×920） | 實跑截圖後 `--device-qa-evidence <json>`；無證據 `not-run`，不得宣稱通過 |
| 星輝定版 | `STARLIGHT_COST=3`、`spendStarlight` 抽1+盾+2、不足不可兌換、正典標示 | 已定版 3=抽1+盾+2（2026-12-16 裁決），真人數據再校準 |
| zip 一致性 | index 在根、逐檔 CRC、manifest version／雜湊、與目前 `arena/` 逐檔一致 | `--zip <path> --expected-version <main 前12碼>`；過期即 fail 須重打包，打包≠上傳 |

## 用法

```bash
node tools/release-gate.mjs                 # 現況總檢（有阻擋 exit 1）
node tools/release-gate.mjs --json \
  --zip dist/omnicard-itchio-html.zip --expected-version <main前12碼> \
  --itch-login verified --branch-protection verified \
  --device-qa-evidence qa-evidence.json
```

## 現況（2026-12-16，main #114）

- 星輝：pass（定版入正典）。
- ci.yml：blocked——待 DingJun 網頁加入並設 required check。
- itch 登入：blocked——帳密／GitHub 連結待修，公開版仍停 #77。
- 真機 QA：not-run——六槽位計畫已備，截圖未實跑。
- zip：最新備妥包為 #112（main 已至 #114，發布前須以當時 main 重打包驗證）。
