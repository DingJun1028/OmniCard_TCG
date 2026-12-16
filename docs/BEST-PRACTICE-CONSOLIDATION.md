# 最佳實踐集合整併（2026-12-17，DingJun 指示）

> 依里程碑建設表：先列預期步驟／內容／驗收 → 跑完交叉比對差異 → 完成前給下一階段。
> 原則：不改正典數值；整併＝單一登記表＋守衛測試＋小步體驗修補，凍結新卡/新模式。

## 預期步驟與驗收
| 面向 | 最佳集合（已定版事實） | 本 PR 動作 | 驗收 |
|---|---|---|---|
| 規則 | JunAiKey/Core Bastion/Seal/Devotion/Omni Finale；Standard 30/3/1/1/4/6、合法池 192；星輝 3=抽1+盾+2；雙蛇杖 heal 2；插畫 48% | `src/canon/best-practice.mjs` 單一登記 | 守衛測試斷言數值與禁字 |
| 戰場設計 | 直立 450×920、八區序（敵主堡→…→手牌）、標籤各佔一行、環境共用 | 區序登記＋audit | zones 順序斷言 |
| 介面版 | 結束回合固定可見、手牌提示一行、單一彈窗佇列、toast 非彈窗、圖片 contain 不變形 | audit 對 arena 實查 | audit 全綠、空頁 fail-closed |
| 客戶體驗 | 首局引導、精靈教學、鍵盤可達、reduced-motion、44px 觸控 | 新增 E 鍵結束回合（打字/面板開啟時不觸發）＋`aria-keyshortcuts` | 測試斷言守衛存在 |
| 遊玩模式 | Standard/Legacy/劇情/RPG/ARPG/AVG/SLG/放置/抽卡/回放/每日 | 模式登記表（11） | 登記完整性斷言 |
| 系統操作 | CI required check `gate`、eager ≤780,000 B、發布門 G1–G3、合併/上傳逐項核准、本機自願匯出 | OPS 登記 | ci-gate 全綠 |

## 差異比對（跑完填）
- 預期：登記表＋守衛＋E 鍵，eager 不超預算。實際：見 PR 測試輸出。
- 未做（明示）：內嵌 onclick 全面改 addEventListener（CSP unsafe-inline 移除）屬大重構，列下一階段；真機九槽 QA 仍待 DingJun 截圖複驗，不宣稱通過。

## 下一階段
1. G3 真機複驗（結束回合/E 鍵/檔字）→ 缺陷熱修。
2. CSP 去 unsafe-inline 分批遷移（每批守衛測試）。
3. 階段 B M4 冷啟動：回饋 30 份分類迭代。
