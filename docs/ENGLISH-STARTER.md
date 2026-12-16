# English Starter（英文入門卡 P1）

專家 P1：英文入門內容。CC01 24 張低稀有度卡英文卡名/規則已在 `src/i18n/en.mjs`
（`cc01:*` 24 筆）與競技場內嵌版；本輪補上**固定入門預組＋英文深連結**，
英文玩家可一鍵進場，不必在隨機組牌裡摸索。

## 入口
- 競技場預組選單：`CC01 英文入門 English Starter（30）`。
- 深連結：`arena/?lang=en&deck=english-starter`（預選英文＋預組，不自動開局；
  `lang` 寫入 `omnicard.lang`，之後沿用）。
- 對手同預組鏡像局；模式 OmniCard 正典（Core Bastion 30／陷阱 2）。

## 預組（30 張，平均 1.60 費）
1 費 14／2 費 14／3 費 2，同名 ≤2。定義正典 `src/decks/english-starter.mjs`，
競技場內嵌同步（`ALL_DECKS.push`）；`mkDeck`/對手/覺醒來源皆支援 `cc01` 池。

## Quickstart (EN)
- Goal: reduce the enemy Core Bastion from 30 Health to 0.
- Each turn you gain CPU (energy); spend it to play cards from your hand.
- Units attack enemy units or the enemy Core Bastion; Taunt units must be attacked first.
- Dash units can attack the turn they enter. Seal raises a hand card's cost.
- You may mulligan once at the start: replace any number of cards, no hand-size loss.

## 24 English starter cards
| ID | Name | Cost | ATK/HP | Rules |
| --- | --- | --- | --- | --- |
| CC01-001 | Dawn-Shift Courier | 1 | 1/2 | On entry: draw 1 card, then discard 1 card. |
| CC01-002 | Alley Mailbox | 1 | 0/2 | Taunt. |
| CC01-003 | Spare Stamp | 1 | 0/0 | Give a friendly minion +1/+1. |
| CC01-004 | Night Lighthouse Keeper | 2 | 2/2 | On entry: look at 1 enemy Trap. |
| CC01-005 | Express Apprentice | 2 | 2/1 | Dash. |
| CC01-006 | Seal Inspector | 3 | 2/4 | On entry: give 1 card in the opponent's hand Seal 1. |
| CC01-007 | Riverside Ferryman | 1 | 1/1 | Death: draw 1 card. |
| CC01-008 | Styx Skiff | 2 | 0/0 | Return a friendly minion to your hand. |
| CC01-009 | Graveyard Night Watch | 2 | 1/3 | Taunt. |
| CC01-010 | Register of the Dead | 3 | 0/0 | Add a minion costing 2 or less from your graveyard to your hand. |
| CC01-011 | Ironwall Recruit | 1 | 1/2 | A plain, sturdy recruit. |
| CC01-012 | Wall Mason | 2 | 1/3 | On entry: your Core Bastion gains 2 Armor. |
| CC01-013 | Lookout Sentinel | 2 | 2/2 | On entry: look at the top 2 cards of your deck; put 1 on the bottom. |
| CC01-014 | Steel Supply Line | 3 | 0/0 | Draw 2 cards. |
| CC01-015 | Prominence Acolyte | 1 | 2/1 | A small flame can still light a lamp. |
| CC01-016 | Dawn Prayer | 1 | 0/0 | Restore 3 Health to your Core Bastion. |
| CC01-017 | Beacon Maintainer | 2 | 2/2 | On entry: give a friendly minion +1 Attack. |
| CC01-018 | Gilded Herald | 3 | 3/2 | Dash. |
| CC01-019 | Street Magician | 1 | 1/1 | On entry: a random card in your hand costs 1 less (minimum 0). |
| CC01-020 | Wandering Musician | 2 | 2/2 | On entry: both players draw 1 card. |
| CC01-021 | Black-Market Runner | 2 | 3/1 | Once the price is set, the goods arrive. |
| CC01-022 | Umbrella Merchant | 3 | 2/4 | On entry: gain 1 Energy this turn only. |
| CC01-023 | Archivist | 2 | 1/2 | On entry: search your deck for a spell costing 2 or less. |
| CC01-024 | Dimension Janitor | 3 | 2/4 | On entry: destroy 1 environment effect, if any. |
正典用字：JunAiKey、Core Bastion、Devotion、Seal、Omni Finale；
關鍵字 Dash/First Strike/Pierce/Shroud/Taunt/Flying（見 `docs/ENGLISH-CARD-FACES.md`）。
驗證：`tests/test-english-starter.mjs`（24 張英文無 CJK、預組 30/曲線、競技場同步與深連結）。
