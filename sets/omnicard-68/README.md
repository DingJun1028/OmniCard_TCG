# OmniCard 68 卡池（omnicard-68）

來源：`DingJun1028/OmniCard` main（ee56d9a）`arena/omnicard-arena-v2.2.0.html` 的 `CARDS` 陣列，2026-12-14 程式萃取（非手抄），完整欄位保留於 `cards.json`。

- 恰 68 張、cardId 不重複；全卡必填：cardId/name/type/rarity/element/faction/cost/trigger/effectId/rules/flavor/tags/core/mece。
- 類型分佈：單位 23、問題狀況 11、問題解決 11、事件 10、法術 5、神器 3、JunAiKey 1、陷阱 1、環境 1、結界 1、資源 1。
- 稀有度：rare 21、uncommon（U）18、mythic 13、common 9、epic 5、legendary（L）2。
- 正典：JunAiKey（非鵬洛客）、主堡 Core Bastion、奉獻 Devotion；母牌萬能元鑰核心 OMNI-CORE-01（loyalty 3、cost 4、「[-X] 奉獻換取神器」）。來源 68 卡中主將/犧牲/鵬洛客/Planeswalker 皆 0 處。
- 規則 v2.2.0：主堡 30、起始手牌 5（先手首回合不抽、後手抽 1）、空抽即敗、JunAiKey 不可被攻擊指定、六式奧義獨立牌庫（每副 1、不佔 30 張主牌庫）、陷阱 ≤2、環境 ≤1。
- 與 `sets/dimension-courier-124` 雙軌並存、不直接併池；競技場 `arena/index.html` 可切換卡池（OmniCard 68／維度信使 26 試玩）與規則模式。
- 待裁決：OMNI-CORE-01 的 img 仍指來源相對路徑（圖檔未遷移）；legacy 31 張 status 為「草稿（legacy）」是否轉正；競技場非單位卡（法術/神器/結界/資源/事件/問題卡）目前為簡化結算（顯示效果文字），完整 effectId 結算待引擎實作。

驗證：`node tests/validate-omnicard-68.mjs`
