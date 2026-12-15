/* 二十種獨創元素 Omni Elements — 核心邏輯（競技場內嵌版 arena/elements.js 同步，規格 docs/OMNI-ELEMENTS.md）
   設計主軸：信使郵務 × 封緘 × 維度 × 主堡 × 奉獻，全部為本作獨創機制。
   平衡：自動元素每回合至多觸發 1 次（另註明者除外）；主動元素每局 1 次且付 CPU；
   僅我方（單人／本地），可在元素面板整體關閉（雙人對戰建議關閉）。 */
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
  if ((p.cpu || 0) < el.cost) return { ok: false, reason: 'cpu' };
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
  p.cpu -= el.cost;
  return { ok: true, note };
}
