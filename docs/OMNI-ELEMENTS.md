# 二十種獨創元素 Omni Elements

> 2026-12-15 新增。設計主軸：**信使郵務 × 封緘（Seal）× 維度 × 主堡（Core Bastion）× 奉獻（Devotion）**，
> 二十種皆為萬能卡牌獨創機制，與既有奧義／覺醒／陷阱／環境／護盾／萬能精靈並存、互不取代。

## 平衡原則

- **自動元素（9）**：條件觸發，每回合至多 1 次（封緘回響上限 +3 除外），不需操作。
- **主動元素（11）**：左下 ✦ 面板施放，**每局 1 次**且付 CPU；條件不符不扣費、不消耗次數。
- 僅我方生效（單人／本地）；面板可整體關閉，**雙人對戰建議關閉**。
- 存檔 `omnicard.elements.v1`（啟用狀態＋累計使用次數）；每局使用狀態不跨局。

## 自動元素（9）

| # | 元素 | 效果 |
|---|---|---|
| 1 | ✉ 郵戳連鎖 Postmark Chain | 本回合打出第 3 張牌時抽 1（每回合 1 次） |
| 2 | ↩ 逆郵資 Reverse Postage | 未出牌結束回合：下回合 CPU +1 |
| 3 | 🔏 封緘回響 Seal Echo | 回合結束封緘解除每張護盾 +1（上限 +3） |
| 4 | 🌀 維度漂移 Dimension Drift | 回合開始隨機我方單位本回合攻擊 +1 |
| 5 | 💓 主堡心跳 Bastion Heartbeat | 主堡 ≤10：回合開始回復 1 |
| 6 | 👣 信使足跡 Courier Footprint | 已有 3+ 單位時新單位進場生命 +1 |
| 7 | 📬 墓地回信 Graveyard Reply | 我方單位陣亡抽 1（每回合 1 次） |
| 8 | 🌐 環境共鳴 Environment Resonance | 全場環境存在：回合開始護盾 +1 |
| 9 | 🔮 陷阱預感 Trap Premonition | 對手有陷阱：回合開始護盾 +1 並提示陷阱數 |

## 主動元素（11，每局 1 次）

| # | 元素 | 費用 | 效果 |
|---|---|---|---|
| 10 | 🕯 奉獻火花 Devotion Spark | 0 | 奉獻最高費手牌（進墓地），抽 2 |
| 11 | 🔑 萬能鑰匙孔 Omni Keyhole | 2 | 封緘對手最高費手牌（費用 +2） |
| 12 | 📮 時空郵筒 Time Mailbox | 1 | 最高費手牌洗回牌組，抽 1 |
| 13 | ✉✉ 雙生信封 Twin Envelope | 3 | 複製最低費手牌加入手牌 |
| 14 | 🕐 逆轉郵戳 Reverse Postmark | 2 | 對手下回合 CPU -1 |
| 15 | 🛡 護盾郵票 Shield Stamp | 1 | 主堡護盾 +3 |
| 16 | 🌬 疾風郵路 Tailwind Route | 1 | 我方全單位解除召喚暈眩 |
| 17 | 🤫 靜默郵戳 Silent Postmark | 2 | 移除對手 1 張蓋放陷阱 |
| 18 | ↩✉ 回信地址 Return Address | 2 | 墓地最高費卡回手牌 |
| 19 | 🌌 維度裂縫郵箱 Rift Mailbox | 3 | 隨機敵方單位 2 傷 |
| 20 | ♾ 終始郵戳 Alpha-Omega Postmark | 5 | 主堡 ≤15：護盾 +5、抽 2、全單位本回合攻擊 +1 |

## 實作

- 核心：`src/elements/omni-elements.mjs`（`ELEMENTS`／自動判定／`applyActive` 純邏輯）
- 競技場：`arena/elements.js`（左下 ✦ 按鈕＋面板，避開右下精靈與手牌；掛鉤 `newGame/play/endTurn/render`，不改規則結算；提示走 toast 非彈窗；中英同步）
- 測試：`tests/test-omni-elements.mjs`
- itch.io 下次打包需含 `arena/elements.js`。
