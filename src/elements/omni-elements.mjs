/* 角色技能樹・奧義銘文 Omni Skill Tree — 核心邏輯（競技場內嵌版 arena/elements.js 同步，規格 docs/OMNI-ELEMENTS.md）
   二十種獨創元素改為萬能精靈（荷米斯）角色技能樹：5 分支（陣營流派）× 4 階，
   技能點隨精靈等級／羈絆成長，前置鏈習得；自動節點＝被動、主動節點＝小奧義（奧義面板施放，每局 1 次付 CPU）。
   六式奧義施放觸發「奧義共鳴」：主動節點費用 -1、護盾＋已習得分支持數；同陣營分支觸發／施放額外護盾 +1。
   僅我方（單人／本地），可整體關閉（雙人對戰建議關閉）。 */
export const ELEMENTS = [
  { id:'postmark-chain', icon:'✉', name:'郵戳連鎖', en:'Postmark Chain', kind:'auto',
    text:'本回合打出第 3 張牌時抽 1 張（每回合 1 次）。', textEn:'Play your 3rd card this turn: draw 1 (once/turn).' },
  { id:'reverse-postage', icon:'↩', name:'逆郵資', en:'Reverse Postage', kind:'auto',
    text:'本回合未出牌即結束回合：下回合 CPU +1。', textEn:'End turn playing nothing: +1 CPU next turn.' },
  { id:'seal-echo', icon:'🔏', name:'封緘回響', en:'Seal Echo', kind:'auto',
    text:'回合結束手牌封緘解除時，每張主堡護盾 +1（上限 +3）。', textEn:'When Seal lifts at end of turn: +1 Shield each (max +3).' },
  { id:'dimension-drift', icon:'🌀', name:'維度漂移', en:'Dimension Drift', kind:'auto',
    text:'每回合開始，隨機 1 個我方單位本回合攻擊 +1。', textEn:'Turn start: a random friendly unit gets +1 Attack this turn.' },
  { id:'bastion-heartbeat', icon:'💓', name:'主堡心跳', en:'Bastion Heartbeat', kind:'auto',
    text:'主堡生命 ≤10 時，每回合開始回復 1。', textEn:'Bastion ≤10 Health: heal 1 at turn start.' },
  { id:'courier-footprint', icon:'👣', name:'信使足跡', en:'Courier Footprint', kind:'auto',
    text:'場上已有 3 個以上我方單位時，新單位進場生命 +1。', textEn:'With 3+ friendly units, new units enter with +1 Health.' },
  { id:'graveyard-reply', icon:'📬', name:'墓地回信', en:'Graveyard Reply', kind:'auto',
    text:'我方單位陣亡時抽 1 張（每回合 1 次）。', textEn:'A friendly unit dies: draw 1 (once/turn).' },
  { id:'env-resonance', icon:'🌐', name:'環境共鳴', en:'Environment Resonance', kind:'auto',
    text:'全場環境存在時，每回合開始主堡護盾 +1。', textEn:'While an Environment is in play: +1 Shield at turn start.' },
  { id:'trap-premonition', icon:'🔮', name:'陷阱預感', en:'Trap Premonition', kind:'auto',
    text:'對手有蓋放陷阱時，每回合開始主堡護盾 +1 並提示陷阱數。', textEn:'Enemy has set Traps: +1 Shield at turn start and a warning.' },
  { id:'devotion-spark', icon:'🕯', name:'奉獻火花', en:'Devotion Spark', kind:'active', cost:0,
    text:'奉獻 1 張手牌（最高費，進墓地），抽 2 張。每局 1 次。', textEn:'Devote your highest-cost hand card, draw 2. Once/game.' },
  { id:'keyhole', icon:'🔑', name:'萬能鑰匙孔', en:'Omni Keyhole', kind:'active', cost:2,
    text:'封緘對手手牌中費用最高的一張（費用 +2）。每局 1 次。', textEn:'Seal the highest-cost card in the enemy hand (+2 cost). Once/game.' },
  { id:'time-mailbox', icon:'📮', name:'時空郵筒', en:'Time Mailbox', kind:'active', cost:1,
    text:'將手牌最高費卡洗回牌組，抽 1 張。每局 1 次。', textEn:'Shuffle your highest-cost hand card back, draw 1. Once/game.' },
  { id:'twin-envelope', icon:'✉✉', name:'雙生信封', en:'Twin Envelope', kind:'active', cost:3,
    text:'複製手牌中費用最低的一張加入手牌。每局 1 次。', textEn:'Copy your lowest-cost hand card into your hand. Once/game.' },
  { id:'reverse-postmark', icon:'🕐', name:'逆轉郵戳', en:'Reverse Postmark', kind:'active', cost:2,
    text:'對手下回合 CPU -1。每局 1 次。', textEn:'Enemy gets -1 CPU next turn. Once/game.' },
  { id:'shield-stamp', icon:'🛡', name:'護盾郵票', en:'Shield Stamp', kind:'active', cost:1,
    text:'主堡護盾 +3。每局 1 次。', textEn:'Bastion Shield +3. Once/game.' },
  { id:'tailwind-route', icon:'🌬', name:'疾風郵路', en:'Tailwind Route', kind:'active', cost:1,
    text:'我方全部單位解除召喚暈眩，可立即攻擊。每局 1 次。', textEn:'All friendly units lose summoning sickness. Once/game.' },
  { id:'silent-postmark', icon:'🤫', name:'靜默郵戳', en:'Silent Postmark', kind:'active', cost:2,
    text:'移除對手 1 張蓋放陷阱（進其墓地）。每局 1 次。', textEn:'Remove 1 enemy set Trap. Once/game.' },
  { id:'return-address', icon:'↩✉', name:'回信地址', en:'Return Address', kind:'active', cost:2,
    text:'從我方墓地取回費用最高的一張卡到手牌。每局 1 次。', textEn:'Return your highest-cost Graveyard card to hand. Once/game.' },
  { id:'rift-mailbox', icon:'🌌', name:'維度裂縫郵箱', en:'Rift Mailbox', kind:'active', cost:3,
    text:'對隨機 1 個敵方單位造成 2 點傷害。每局 1 次。', textEn:'Deal 2 damage to a random enemy unit. Once/game.' },
  { id:'alpha-omega', icon:'♾', name:'終始郵戳', en:'Alpha-Omega Postmark', kind:'active', cost:5,
    text:'主堡生命 ≤15 時：護盾 +5、抽 2、我方全單位本回合攻擊 +1。每局 1 次。',
    textEn:'Bastion ≤15: Shield +5, draw 2, friendly units +1 Attack this turn. Once/game.' },
];
export const elementById = (id) => ELEMENTS.find((e) => e.id === id) || null;

/* ---------- 角色技能樹：5 分支 × 4 階（節點順序＝前置鏈） ---------- */
export const SKILL_BRANCHES = [
  { id:'olympus', name:'奧林匹斯・攻勢', en:'Olympus · Offense', token:'⚡',
    nodes:['dimension-drift','courier-footprint','tailwind-route','rift-mailbox'] },
  { id:'asgard', name:'阿斯嘉・守護', en:'Asgard · Guard', token:'ᚱ',
    nodes:['bastion-heartbeat','env-resonance','shield-stamp','silent-postmark'] },
  { id:'heliopolis', name:'太陽城・奉獻', en:'Heliopolis · Devotion', token:'☀',
    nodes:['devotion-spark','graveyard-reply','return-address','alpha-omega'] },
  { id:'takamagahara', name:'高天原・封緘', en:'Takamagahara · Seal', token:'⛩',
    nodes:['seal-echo','trap-premonition','keyhole','reverse-postmark'] },
  { id:'courier', name:'維度信使・郵務', en:'Dimension Courier · Post', token:'✉',
    nodes:['postmark-chain','reverse-postage','time-mailbox','twin-envelope'] },
];
export const STARTER_NODES = ['postmark-chain']; // 角色初始技能（免費）
for (const br of SKILL_BRANCHES) br.nodes.forEach((id, i) => {
  const e = elementById(id);
  e.branch = br.id; e.tier = i + 1;
  e.prereq = i ? br.nodes[i - 1] : null;
  e.pointCost = i < 2 ? 1 : 2; // 階 1-2 各 1 點、階 3-4 各 2 點（全樹 30 點）
});
/* 技能點：2＋精靈等級＋羈絆/5＋真見透鏡 1（Lv.1 起步 3 點） */
export const skillPoints = (level = 1, bond = 0, bonus = 0) =>
  2 + Math.max(1, level | 0) + Math.floor(Math.max(0, bond | 0) / 5) + (bonus | 0);
export const spentPoints = (unlocked = []) => unlocked.reduce((n, id) =>
  n + (STARTER_NODES.includes(id) ? 0 : (elementById(id)?.pointCost || 0)), 0);
export function canUnlock(unlocked, id, totalPoints) {
  const e = elementById(id);
  if (!e) return { ok:false, reason:'unknown' };
  if (unlocked.includes(id)) return { ok:false, reason:'learned' };
  if (e.prereq && !unlocked.includes(e.prereq)) return { ok:false, reason:'prereq', prereq:e.prereq };
  if (spentPoints(unlocked) + e.pointCost > totalPoints) return { ok:false, reason:'points' };
  return { ok:true };
}
export function unlockNode(unlocked, id, totalPoints) {
  const chk = canUnlock(unlocked, id, totalPoints);
  if (!chk.ok) return chk;
  unlocked.push(id);
  return { ok:true, spent:spentPoints(unlocked) };
}
/* 奧義共鳴：六式奧義施放後主動節點費用 -1（下限 0），護盾＋已習得分支持數 */
export const resonanceCost = (cost, resonance) => Math.max(0, cost - (resonance ? 1 : 0));
export const resonanceShield = (unlocked = []) =>
  new Set(unlocked.map((id) => elementById(id)?.branch).filter(Boolean)).size;

/* ---------- 每陣營 30 節點：3 路線（攻勢／守護／奧義）× 10 階 ----------
   階 3/6/9/10 為主動小奧義，其餘被動（開局／回合開始；同路線僅最高階被動生效，避免疊加失衡）。
   僅精靈當前陣營的節點於戰局生效；其他陣營可先行投資，換陣營即切換。 */
export const FACTION_ROUTES = [
  { id:'offense', name:'攻勢', en:'Offense' },
  { id:'guard', name:'守護', en:'Guard' },
  { id:'arcane', name:'奧義', en:'Arcane' },
];
const FACTION_FLAVOR = {
  olympus:{ name:'奧林匹斯', en:'Olympus', token:'⚡', routes:['雷霆','榮光','神殿'], routesEn:['Thunder','Glory','Temple'] },
  asgard:{ name:'阿斯嘉', en:'Asgard', token:'ᚱ', routes:['盧恩','霜寒','英靈'], routesEn:['Rune','Frost','Einherjar'] },
  heliopolis:{ name:'太陽城', en:'Heliopolis', token:'☀', routes:['日輪','審判','新生'], routesEn:['Sun Disc','Judgment','Rebirth'] },
  takamagahara:{ name:'高天原', en:'Takamagahara', token:'⛩', routes:['夜櫻','鳥居','霓虹'], routesEn:['Night Sakura','Torii','Neon'] },
  courier:{ name:'維度信使', en:'Dimension Courier', token:'✉', routes:['郵路','信物','維度'], routesEn:['Post Road','Token','Dimension'] },
};
const TIER_TITLES = ['萌芽','修習','銘刻','精進','熟練','專精','大師','宗師','傳承','奧義'];
const TIER_TITLES_EN = ['Spark','Study','Inscription','Advance','Mastery','Expertise','Master','Grandmaster','Legacy','Secret Art'];
/* 效果模板：[kind, effect, value(tier), cost, text, textEn]；value 隨階成長 */
function factionEffect(route, tier) {
  const v = Math.ceil(tier / 3); // 1,1,1,2,2,2,3,3,3,4
  const active = [3,6,9,10].includes(tier);
  if (route === 'offense') {
    if (active) return tier === 10
      ? { kind:'active', effect:'damage-all', value:3, cost:5, text:'對所有敵方單位造成 3 點傷害。每局 1 次。', textEn:'Deal 3 damage to all enemy units. Once/game.' }
      : { kind:'active', effect:'damage', value:v+1, cost:v+1, text:`對隨機敵方單位造成 ${v+1} 點傷害。每局 1 次。`, textEn:`Deal ${v+1} damage to a random enemy unit. Once/game.` };
    return tier % 2
      ? { kind:'passive', effect:'turn-atk', value:v, text:`回合開始隨機我方單位本回合攻擊 +${v}（同路線僅最高階生效）。`, textEn:`Turn start: random friendly unit +${v} Attack (highest tier in route only).` }
      : { kind:'passive', effect:'first-unit-atk', value:v, text:`本局首個單位攻擊 +${v}（同路線僅最高階生效）。`, textEn:`First unit +${v} Attack (highest tier in route only).` };
  }
  if (route === 'guard') {
    if (active) return tier === 10
      ? { kind:'active', effect:'shield-heal', value:6, cost:5, text:'主堡護盾 +6 並回復 4。每局 1 次。', textEn:'Shield +6 and heal 4. Once/game.' }
      : { kind:'active', effect:'shield', value:v+2, cost:v, text:`主堡護盾 +${v+2}。每局 1 次。`, textEn:`Bastion Shield +${v+2}. Once/game.` };
    return tier % 2
      ? { kind:'passive', effect:'opening-shield', value:v, text:`開局主堡護盾 +${v}（同路線僅最高階生效）。`, textEn:`Start: Bastion Shield +${v} (highest tier in route only).` }
      : { kind:'passive', effect:'turn-heal', value:v, text:`主堡 ≤15：回合開始回復 ${v}（同路線僅最高階生效）。`, textEn:`Bastion ≤15: heal ${v} at turn start (highest tier in route only).` };
  }
  if (active) return tier === 10
    ? { kind:'active', effect:'draw-cpu', value:3, cost:5, text:'抽 3 張，本回合 CPU +2。每局 1 次。', textEn:'Draw 3, +2 CPU this turn. Once/game.' }
    : { kind:'active', effect:'draw', value:v, cost:v+1, text:`抽 ${v} 張。每局 1 次。`, textEn:`Draw ${v}. Once/game.` };
  return tier % 2
    ? { kind:'passive', effect:'opening-cpu', value:Math.min(2,v), text:`首回合 CPU +${Math.min(2,v)}（同路線僅最高階生效）。`, textEn:`First turn +${Math.min(2,v)} CPU (highest tier in route only).` }
    : { kind:'passive', effect:'turn-shield-cond', value:v, text:`環境存在或對手有陷阱：回合開始護盾 +${v}（同路線僅最高階生效）。`, textEn:`Environment or enemy Trap: +${v} Shield at turn start (highest tier in route only).` };
}
export const FACTION_TREES = Object.entries(FACTION_FLAVOR).map(([fid, f]) => ({
  id: fid, name: f.name, en: f.en, token: f.token,
  routes: FACTION_ROUTES.map((r, ri) => ({
    ...r, flavor: f.routes[ri], flavorEn: f.routesEn[ri],
    nodes: Array.from({ length: 10 }, (_, i) => {
      const tier = i + 1, fx = factionEffect(r.id, tier);
      return { id:`${fid}-${r.id}-${tier}`, faction:fid, route:r.id, tier,
        prereq: tier > 1 ? `${fid}-${r.id}-${tier-1}` : null, pointCost:1,
        name:`${f.routes[ri]}${TIER_TITLES[i]}`, en:`${f.routesEn[ri]} ${TIER_TITLES_EN[i]}`,
        icon:f.token, ...fx };
    }),
  })),
}));
export const ALL_FACTION_NODES = FACTION_TREES.flatMap((t) => t.routes.flatMap((r) => r.nodes));
export const factionNodeById = (id) => ALL_FACTION_NODES.find((n) => n.id === id) || null;
/* 陣營技能點（五陣營共用池）：3＋2×等級＋羈絆/3＋勝場/5；每節點 1 點，免費洗點 */
export const factionPoints = (level = 1, bond = 0, wins = 0) =>
  3 + 2 * Math.max(1, level | 0) + Math.floor(Math.max(0, bond | 0) / 3) + Math.floor(Math.max(0, wins | 0) / 5);
export const factionSpent = (unlockedByFaction = {}) =>
  Object.values(unlockedByFaction).reduce((n, arr) => n + (arr?.length || 0), 0);
export function canUnlockFaction(unlockedByFaction, id, totalPoints) {
  const n = factionNodeById(id);
  if (!n) return { ok:false, reason:'unknown' };
  const cur = unlockedByFaction[n.faction] || [];
  if (cur.includes(id)) return { ok:false, reason:'learned' };
  if (n.prereq && !cur.includes(n.prereq)) return { ok:false, reason:'prereq', prereq:n.prereq };
  if (factionSpent(unlockedByFaction) + 1 > totalPoints) return { ok:false, reason:'points' };
  return { ok:true };
}
export function unlockFactionNode(unlockedByFaction, id, totalPoints) {
  const chk = canUnlockFaction(unlockedByFaction, id, totalPoints);
  if (!chk.ok) return chk;
  const n = factionNodeById(id);
  (unlockedByFaction[n.faction] = unlockedByFaction[n.faction] || []).push(id);
  return { ok:true, spent:factionSpent(unlockedByFaction) };
}
/* 同路線僅最高階被動生效 */
export function highestPassives(unlockedIds = []) {
  const best = {};
  for (const id of unlockedIds) { const n = factionNodeById(id);
    if (n && n.kind === 'passive' && (!best[n.route] || n.tier > best[n.route].tier)) best[n.route] = n; }
  return Object.values(best);
}
/* 陣營主動小奧義結算（opts 同 applyActive：resonance 費用 -1） */
export function applyFactionActive(state, id, opts = {}) {
  const n = factionNodeById(id);
  if (!n || n.kind !== 'active') return { ok:false, reason:'not-active' };
  const { p, e } = state;
  const cost = resonanceCost(n.cost, opts.resonance);
  if ((p.cpu || 0) < cost) return { ok:false, reason:'cpu' };
  const rng = opts.rng || Math.random;
  let note = '';
  switch (n.effect) {
    case 'damage': {
      if (!e.units.length) return { ok:false, reason:'no-unit' };
      const u = e.units[Math.floor(rng() * e.units.length)];
      u.curHp = (u.curHp ?? u.hp ?? 1) - n.value;
      note = `「${u.name}」受到 ${n.value} 點傷害`;
      if (u.curHp <= 0) { e.units.splice(e.units.indexOf(u),1); (e.grave=e.grave||[]).push(u); note += '，陣亡'; }
      break; }
    case 'damage-all': {
      if (!e.units.length) return { ok:false, reason:'no-unit' };
      e.units.forEach((u) => { u.curHp = (u.curHp ?? u.hp ?? 1) - n.value; });
      const dead = e.units.filter((u) => u.curHp <= 0);
      e.units = e.units.filter((u) => u.curHp > 0);
      dead.forEach((u) => (e.grave=e.grave||[]).push(u));
      note = `所有敵方單位受到 ${n.value} 點傷害${dead.length ? `，${dead.length} 個陣亡` : ''}`;
      break; }
    case 'shield': p.shield = (p.shield||0) + n.value; note = `主堡護盾 +${n.value}`; break;
    case 'shield-heal': p.shield = (p.shield||0) + n.value; p.hp += 4;
      note = `主堡護盾 +${n.value}，回復 4`; break;
    case 'draw': note = `抽 ${drawCards(p, n.value, opts.markSeen)} 張`; break;
    case 'draw-cpu': { const d = drawCards(p, n.value, opts.markSeen); p.cpu += 2;
      note = `抽 ${d} 張，CPU +2`; break; }
    default: return { ok:false, reason:'unknown' };
  }
  p.cpu -= cost;
  return { ok:true, note, cost };
}

/* ---------- 自動元素判定（純函式） ---------- */
export const chainDraws = (playedThisTurn, already) => !already && playedThisTurn >= 3;
export const reversePostage = (playedThisTurn) => playedThisTurn === 0;
export const sealEchoShield = (sealedBefore) => Math.min(3, Math.max(0, sealedBefore | 0));
export const heartbeatHeals = (hp) => hp > 0 && hp <= 10;
export const footprintBonus = (friendlyUnitsBefore) => (friendlyUnitsBefore >= 3 ? 1 : 0);
export const alphaOmegaReady = (hp) => hp > 0 && hp <= 15;

/* ---------- 主動元素結算（state: {p,e}，卡片為一般物件） ---------- */
const highest = (arr) => arr.reduce((a, c) => (!a || (c.cost || 0) > (a.cost || 0) ? c : a), null);
const lowest = (arr) => arr.reduce((a, c) => (!a || (c.cost || 0) < (a.cost || 0) ? c : a), null);
function drawCards(pl, n, markSeen) {
  let drawn = 0;
  for (let i = 0; i < n && pl.deck.length; i++) {
    const c = pl.deck.pop(); pl.hand.push(c); drawn++;
    if (markSeen) markSeen(c.id);
  }
  return drawn;
}
/* 回傳 {ok, reason?, note}；失敗不扣費、不消耗次數（由呼叫端管理 used）。 */
export function applyActive(state, id, opts = {}) {
  const el = elementById(id);
  if (!el || el.kind !== 'active') return { ok: false, reason: 'not-active' };
  const { p, e } = state;
  const cost = resonanceCost(el.cost, opts.resonance);
  if ((p.cpu || 0) < cost) return { ok: false, reason: 'cpu' };
  const rng = opts.rng || Math.random;
  let note = '';
  switch (id) {
    case 'devotion-spark': {
      const c = highest(p.hand); if (!c) return { ok: false, reason: 'empty-hand' };
      p.hand.splice(p.hand.indexOf(c), 1); (p.grave = p.grave || []).push(c);
      note = `奉獻「${c.name}」，抽 ${drawCards(p, 2, opts.markSeen)} 張`; break;
    }
    case 'keyhole': {
      const c = highest(e.hand); if (!c) return { ok: false, reason: 'empty-hand' };
      c.sealed = true; note = '對手 1 張手牌被封緘（費用 +2）'; break;
    }
    case 'time-mailbox': {
      const c = highest(p.hand); if (!c) return { ok: false, reason: 'empty-hand' };
      p.hand.splice(p.hand.indexOf(c), 1);
      p.deck.splice(Math.floor(rng() * (p.deck.length + 1)), 0, c);
      note = `「${c.name}」洗回牌組，抽 ${drawCards(p, 1, opts.markSeen)} 張`; break;
    }
    case 'twin-envelope': {
      const c = lowest(p.hand); if (!c) return { ok: false, reason: 'empty-hand' };
      p.hand.push({ ...c }); note = `複製「${c.name}」加入手牌`; break;
    }
    case 'reverse-postmark':
      state.foeCpuPenalty = (state.foeCpuPenalty || 0) + 1; note = '對手下回合 CPU -1'; break;
    case 'shield-stamp':
      p.shield = (p.shield || 0) + 3; note = '主堡護盾 +3'; break;
    case 'tailwind-route': {
      let n = 0; p.units.forEach((u) => { if (u.sick) { u.sick = false; n++; } });
      if (!n) return { ok: false, reason: 'no-sick-unit' };
      note = `${n} 個單位解除召喚暈眩`; break;
    }
    case 'silent-postmark': {
      if (!e.traps.length) return { ok: false, reason: 'no-trap' };
      const t = e.traps.pop(); (e.grave = e.grave || []).push(t);
      note = '移除對手 1 張蓋放陷阱'; break;
    }
    case 'return-address': {
      const c = highest(p.grave || []); if (!c) return { ok: false, reason: 'empty-grave' };
      p.grave.splice(p.grave.indexOf(c), 1); p.hand.push(c);
      note = `取回「${c.name}」到手牌`; break;
    }
    case 'rift-mailbox': {
      if (!e.units.length) return { ok: false, reason: 'no-unit' };
      const u = e.units[Math.floor(rng() * e.units.length)];
      u.curHp = (u.curHp ?? u.hp ?? 1) - 2;
      note = `「${u.name}」受到 2 點傷害`;
      if (u.curHp <= 0) { e.units.splice(e.units.indexOf(u), 1); (e.grave = e.grave || []).push(u); note += '，陣亡'; }
      break;
    }
    case 'alpha-omega': {
      if (!alphaOmegaReady(p.hp)) return { ok: false, reason: 'hp' };
      p.shield = (p.shield || 0) + 5;
      const d = drawCards(p, 2, opts.markSeen);
      p.units.forEach((u) => { u.tempAtk = (u.tempAtk || 0) + 1; });
      note = `護盾 +5、抽 ${d} 張、全單位攻擊 +1`; break;
    }
    default: return { ok: false, reason: 'unknown' };
  }
  p.cpu -= cost;
  if (opts.factionMatch) { p.shield = (p.shield || 0) + 1; note += '；陣營共鳴護盾 +1'; }
  return { ok: true, note, cost };
}
