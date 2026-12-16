// 首局腳本 First-game script（docs/FIRST-SCRIPT.md）：3 分鐘腳本式教學的純邏輯定義。
// 競技場 arena/index.html 首局 IIFE 內同步此定義（inline 版）；改動須兩處同步。
// 設計保證：固定起手＋固定敵方牌組/手牌，玩家照步驟操作必在第 3 回合完成擊破與結算。
// 不改規則數值與存檔格式；教學局專屬設定（敵主堡 6、跳過調度）僅限首局腳本。

export const ENEMY_BASTION_HP = 6; // 教學局敵主堡生命（明示於引導文案）
export const OPENING_HAND = ['CC01-015', 'CC01-011', 'CC01-005', 'CC01-018', 'CC01-016'];
export const ENEMY_TAUNT = 'CC01-002'; // 巷口郵筒 0/2：預置場上，教攻擊目標選擇
export const ENEMY_HAND_CARD = 'CC01-006'; // 封緘檢查員 3 費：敵方前 2 回合 CPU 不足，無法打出
export const ENEMY_DECK_CARD = 'CC01-006';
export const PLAYER_DECK_CYCLE = ['CC01-011', 'CC01-015', 'CC01-016'];

// 步驟：action=play（cardId）/ attack（target: 'taunt'|'bastion', attackerId 可選）/ endTurn / lethal（任意單位攻主堡至結算）
export const SCRIPT_STEPS = [
{ id: 'play-015', turn: 1, action: 'play', cardId: 'CC01-015',
zh: '第 1 步：點選手牌「日珥學徒」（1 費 2/1）打出它。單位打出當回合不能攻擊（速攻除外）。',
en: 'Step 1: Play Sun Corona Acolyte (1-cost 2/1) from your hand. Units cannot attack the turn they enter (unless Rush).',
lessonZh: '機制：召喚失調——單位進場當回合不能攻擊。劇情：日珥學徒踏著晨光抵達維度郵局，先站穩陣線。',
lessonEn: 'Mechanic: summoning sickness — units cannot attack the turn they enter. Story: the Sun Corona Acolyte arrives at the dimension post office and holds the line.'},
{ id: 'end-1', turn: 1, action: 'endTurn',
zh: '第 2 步：按右上「結束回合」。敵方回合會逐項演出，你的 CPU 每回合 +1 並補滿。',
en: 'Step 2: Tap End Turn (top right). The enemy turn plays out step by step; your CPU grows +1 and refills each turn.',
lessonZh: '機制：CPU 每回合 +1 並補滿。劇情：郵路換班，維度信使的算力隨新班次重新充盈。',
lessonEn: 'Mechanic: CPU grows +1 and refills each turn. Story: the postal route changes shift and courier compute refills.'},
{ id: 'play-005', turn: 2, action: 'play', cardId: 'CC01-005',
zh: '第 3 步：打出「快遞學徒」（2 費 2/1），速攻單位進場即可攻擊。',
en: 'Step 3: Play Courier Apprentice (2-cost 2/1, Rush). Rush units can attack immediately.',
lessonZh: '機制：【速攻】進場即可攻擊。劇情：快遞學徒不等人，包裹一到手便衝出巷口。',
lessonEn: 'Mechanic: Rush units can attack immediately. Story: the Courier Apprentice never waits — parcel in hand, straight out the alley.'},
{ id: 'break-taunt', turn: 2, action: 'attack', target: 'taunt', attackerId: 'CC01-005',
zh: '第 4 步：點選「快遞學徒」，再點敵方「巷口郵筒」攻擊——必須先被擊破，才能攻擊主堡。',
en: 'Step 4: Select Courier Apprentice, then attack the enemy Mailbox. Taunt must be destroyed before you can hit the Bastion.',
lessonZh: '機制：【嘲諷】必須先擊破才能攻擊主堡。劇情：巷口郵筒是郵局的守門人，信件要先過它這一關。',
lessonEn: 'Mechanic: Taunt must be destroyed before attacking the Bastion. Story: the alley Mailbox guards the post office gate.'},
{ id: 'hit-bastion', turn: 2, action: 'attack', target: 'bastion', attackerId: 'CC01-015',
zh: '第 5 步：點選「日珥學徒」，再按「攻擊主堡」。敵主堡只剩 6 點生命（教學局設定）。',
en: 'Step 5: Select Sun Corona Acolyte and tap Attack Bastion. The enemy Bastion has 6 HP in this tutorial.',
lessonZh: '機制：單位可直接攻擊主堡造成生命傷害。劇情：學徒的日珥光束照向敵方 Core Bastion，敲響第一封戰書。',
lessonEn: 'Mechanic: units can attack the Core Bastion directly. Story: corona light strikes the enemy Core Bastion — the first letter of challenge.'},
{ id: 'end-2', turn: 2, action: 'endTurn',
zh: '第 6 步：結束回合。下回合你有 3 CPU，足以打出王牌。',
en: 'Step 6: End your turn. Next turn you will have 3 CPU — enough for your finisher.',
lessonZh: '機制：費用曲線規劃——留回合換更高費用單位。劇情：信使蓄勢待發，王令正在路上。',
lessonEn: 'Mechanic: curve planning — pass a turn to afford a bigger unit. Story: the couriers gather strength; the royal order is on its way.'},
{ id: 'play-018', turn: 3, action: 'play', cardId: 'CC01-018',
zh: '第 7 步：打出「耀金傳令官」（3 費 3/2）。',
en: 'Step 7: Play Gilded Herald (3-cost 3/2, Rush).',
lessonZh: '機制：高費用王牌＋【速攻】即時壓場。劇情：耀金傳令官攜王令入場，金光照亮整條郵路。',
lessonEn: 'Mechanic: a high-cost finisher with Rush pressures immediately. Story: the Gilded Herald enters bearing the royal order.'},
{ id: 'lethal', turn: 3, action: 'lethal',
zh: '第 8 步：依序用三名單位攻擊主堡（2+2+3），完成擊破與結算！',
en: 'Step 8: Attack the Bastion with all three units (2+2+3) to finish the game!',
lessonZh: '機制：斬殺計算——總攻擊 ≥ 主堡生命即結算。劇情：三封信同時送達，維度郵局完成今日最後一班投遞。',
lessonEn: 'Mechanic: lethal math — total attack at least Bastion HP ends the game. Story: three letters delivered at once; the last route of the day is complete.'},
];

// 以卡池資料驗證腳本保證（費用曲線、擊破、斬殺、敵方前 2 回合無威脅）。
export function validateScript(pool) {
const byId = Object.fromEntries(pool.map(c => [c.id, c]));
const errors = [];
for (const id of [...OPENING_HAND, ENEMY_TAUNT, ENEMY_HAND_CARD,...PLAYER_DECK_CYCLE])
if (!byId[id]) errors.push('missing card ' + id);
if (errors.length) return { ok: false, errors};
// 費用：打出步驟的費用不得超過該回合 CPU（第 n 回合 = n）
for (const s of SCRIPT_STEPS)
if (s.action === 'play' && byId[s.cardId].cost > s.turn)
errors.push(s.id + ' cost ' + byId[s.cardId].cost + ' > turn ' + s.turn);
// 速攻檢查：進場當回合攻擊者必須有速攻
for (const id of ['CC01-005', 'CC01-018'])
if (!String(byId[id].kw).includes('速攻')) errors.push(id + ' lacks Rush');
// 擊破嘲諷：快遞學徒攻擊 >= 郵筒生命，且郵筒攻擊 0 不反殺
if (byId['CC01-005'].atk < byId[ENEMY_TAUNT].hp) errors.push('cannot break taunt');
if (byId[ENEMY_TAUNT].atk >= byId['CC01-005'].hp) errors.push('taunt kills attacker');
if (!String(byId[ENEMY_TAUNT].kw).includes('嘲諷')) errors.push('taunt card lacks Taunt');
// 斬殺：第 2 回合主堡傷害 + 第 3 回合三單位總攻 >= 敵主堡生命
const t2 = byId['CC01-015'].atk;
const t3 = byId['CC01-015'].atk + byId['CC01-005'].atk + byId['CC01-018'].atk;
if (t2 + t3 < ENEMY_BASTION_HP) errors.push('lethal math fails: ' + t2 + '+' + t3 + ' < ' + ENEMY_BASTION_HP);
if (t2 >= ENEMY_BASTION_HP) errors.push('game would end before final step');
// 敵方威脅：手牌/牌組卡費用 > 前 2 回合 CPU，預置嘲諷攻擊 0
if (byId[ENEMY_HAND_CARD].cost <= 2) errors.push('enemy could play cards in first 2 turns');
if (byId[ENEMY_TAUNT].atk!== 0) errors.push('enemy taunt threatens player units');
return { ok: errors.length === 0, errors, damage: { turn2: t2, turn3: t3, total: t2 + t3}};
}

// 教學進度（重看/首局共用）：step 為 0-based，顯示 x/8 與百分比。
export function tutorialProgress(step, total = SCRIPT_STEPS.length) {
  const cur = Math.min(Math.max(step | 0, 0), total - 1);
  return { current: cur + 1, total, percent: Math.round((cur + 1) / total * 100), label: (cur + 1) + '/' + total };
}
// 重看教學計畫：任何已解鎖/未解鎖狀態皆可重看；不改首局存檔、不重複計 tutorial_complete、不觸發解鎖彈窗。
export function replayPlan(state = {}, scriptActive = false) {
  return { allowed: !scriptActive, preserveFirstRunState: true,
    trackPlayStart: false, trackTutorialComplete: false, showUnlock: false,
    steps: SCRIPT_STEPS.length, alreadyDone: !!state.done };
}
