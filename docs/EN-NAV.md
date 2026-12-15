# 英文導覽標籤

底部導覽 7 項隨設定語言切換（`omnicard.lang`），中文為預設：

| 中文 | English |
|---|---|
| 戰場 | Battle |
| 關卡 | Stage |
| 奧義・覺醒 | Arts·Awaken |
| 收藏 | Collection |
| 信使 | Courier |
| 紀錄 | Log |
| 設定 | Settings |

- 標籤經 `ARENA_UI_EN` 對照表由 `applyLang()` 翻譯，切回中文還原原文。
- 導覽 `aria-label` 同步 Main navigation；跳到戰場連結同步 Skip to battlefield。
- 英文模式導覽字級 11px，避免 7 項擠壓溢出（直立 450px 寬）。
- 順修 `applyLang` 內 `ARENA_ARENA_UI_EN` 未定義變數（會中斷整段 UI 翻譯）。
- 呈現層 only，不改規則／數值／存檔。
