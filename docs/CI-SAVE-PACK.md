# CI 門檻＋存檔遷移＋打包自動化

## CI 門檻
- `.github/workflows/ci.yml`：PR 與 push main 觸發，`gate` job 跑 `tools/ci-gate.mjs`
  （`tests/*.mjs` 全跑＋`arena/*.js` syntax＋smoke：標題/save-store/正典用字/thumbs/workflow）。
- 合併門檻需 DingJun 在 GitHub Settings → Branches 將 `gate` 設為 required status check（PR 本身無法設定）。
- 已知失敗隔離已清空（2026-12-16）：原 `test-arena-thumbs`、`test-courier124-pool`、
  `validate-omnicard-68` 根因皆為測試斷言/正則與現行 arena 結構脫節，已修正並自
  `tools/ci-gate.mjs` 的 `QUARANTINE` 移除；全測試皆為阻擋性，任一失敗一律擋。
- 未含 Playwright 截圖 job（390×844／450×920 視覺回歸待後續，現以真機 QA 為準，不假裝已自動化）。

## 存檔遷移（arena/save-store.js）
- 信封 `{schemaVersion:2, savedAt, checksum(FNV-1a), data}`；舊版裸 JSON（v1）讀取時自動遷移寫回。
- 雙槽：主槽 `key`＋備槽 `key.bak`（寫入前保留上一版）；主槽損毀或校驗失敗自動回退備槽並修復主槽。
- 已接線：收藏／戰役／RPG／回放（讀寫皆走 `OmniSave`，無 `OmniSave` 時 fallback 舊路徑）。
  精靈／技能樹／模式／埋點／首局仍裸存，匯出包涵蓋其鍵，讀寫接線後續逐一遷移。
- 設定頁「匯出全部存檔 JSON／匯入存檔」：跨 origin（Pages↔itch.io）搬移；
  匯入白名單鍵、2MB 上限、拒 `__proto__`/`constructor`，覆寫前確認、舊存檔留備槽。
- 遷移鏈 v0→v1→v2、未來版本只讀保護、雙槽損毀隔離、匯出包 v2 checksum、
  匯入 dry-run 預覽＋原子回滾、裸鍵不遷移、備份還原演練：見 `docs/SAVE-MIGRATION.md`。

## 打包自動化（tools/package-itchio.mjs）
- `arena/` 內容置 zip 根目錄（`index.html` 在根，itch.io browser-play 規格），deflate＋固定時間戳。
- 附 `manifest.json`：版本（`GITHUB_SHA` 前 12 碼，本地 `local`）＋逐檔 size/sha256。
- CI `package` job（needs gate）產 zip 並 `--verify`（CRC＋根目錄檢查），以 artifact
  `omnicard-itchio-html` 上傳；上傳 itch.io 仍逐項核准，只上傳 CI 產物、核對 sha256。
- 本地：`node tools/package-itchio.mjs` → `dist/omnicard-itchio-html.zip`。
