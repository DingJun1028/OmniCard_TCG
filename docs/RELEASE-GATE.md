# 發布門檻總檢

`tools/release-gate.mjs` 一次檢查五道門並輸出里程碑階段A（發布門清零）預期 vs 實際快照，自動證據與人工證據分離：
未提供證據一律 `blocked`／`not-run`，絕不推定通過。本工具只檢查，
**不合併、不上傳、不發布**；`ready-for-approval` 只代表可送 DingJun 逐項核准。

| 門 | 自動檢查 | 人工證據／阻擋動作 |
|---|---|---|
| CI workflow | `.github/workflows/ci.yml` 與正典範本 `EXPECTED_CI_YML` 正規化後逐字一致（漂移 fail、缺元素明示） | DingJun 網頁貼上 `--print-ci-yml` 輸出、確認 Actions `gate` 綠燈、設 branch protection required check=`gate` 後 `--branch-protection verified` |
| itch.io 登入 | 無（不碰帳密） | 修復 Secure Vault 帳密或 itch.io↔GitHub 連結，登入 edit 頁成功後 `--itch-login verified`；上傳取代＋重勾 browser-play＋Save 仍逐項核准 |
| 真機 QA | `tools/device-qa.mjs` 九槽位證據判定（含環境/陷阱/單位區檔字槽，#132）（450×920） | 實跑截圖後 `--device-qa-evidence <json>`；無證據 `not-run`，不得宣稱通過 |
| 星輝定版 | `STARLIGHT_COST=3`、`spendStarlight` 抽1+盾+2、不足不可兌換、正典標示 | 已定版 3=抽1+盾+2（2026-12-16 裁決），真人數據再校準 |
| zip 一致性 | index 在根、逐檔 CRC、manifest version／雜湊、與目前 `arena/` 逐檔一致 | `--zip <path> --expected-version <main 前12碼>`；過期即 fail 須重打包，打包≠上傳 |

## 用法

```bash
node tools/release-gate.mjs --print-ci-yml  # 輸出 ci.yml 正典範本供網頁貼上（G1）
node tools/release-gate.mjs                 # 現況總檢＋階段A快照（有阻擋 exit 1）
node tools/release-gate.mjs --json \
  --zip dist/omnicard-itchio-html.zip --expected-version <main前12碼> \
  --itch-login verified --branch-protection verified \
  --device-qa-evidence qa-evidence.json
```

## 現況（2026-12-17，main #132 `4d586e1`，階段A）

- 星輝：pass（定版入正典）。
- zip：pass——#132 zip 4,189,062 B、48 檔、SHA-256 `05ed0a40…`，與 arena 逐檔一致；**未上傳、未發布**。
- ci.yml：blocked（G1）——正典範本已入工具並與貼上包逐字一致，待 DingJun 網頁加入並設 required check。
- itch 登入：blocked（G2）——帳密／GitHub 連結待修，公開版仍停 #77；Pages 與 VM 鏡像 vm.esggo.co 已至 #132。
- 真機 QA：not-run（G3）——九槽位計畫與 manifest/幾何檢查已備（#132），截圖未實跑，不宣稱通過。
- 階段A 實際：ci-yml=blocked、itch-login=blocked、device-qa=not-run；清零後進階段B M4 冷啟動，完成前先給下一階段計畫（見里程碑規劃建設表）。
