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
    text:'奉獻 1 張手牌（最高費，進墓地），抽 2 張。', textEn:'Devote your highest-cost hand card, draw 2..' },
  { id:'keyhole', icon:'🔑', name:'萬能鑰匙孔', en:'Omni Keyhole', kind:'active', cost:2,
    text:'封緘對手手牌中費用最高的一張（費用 +2）。', textEn:'Seal the highest-cost card in the enemy hand (+2 cost)..' },
  { id:'time-mailbox', icon:'📮', name:'時空郵筒', en:'Time Mailbox', kind:'active', cost:1,
    text:'將手牌最高費卡洗回牌組，抽 1 張。', textEn:'Shuffle your highest-cost hand card back, draw 1..' },
  { id:'twin-envelope', icon:'📩', name:'雙生信封', en:'Twin Envelope', kind:'active', cost:3,
    text:'複製手牌中費用最低的一張加入手牌。', textEn:'Copy your lowest-cost hand card into your hand..' },
  { id:'reverse-postmark', icon:'🕐', name:'逆轉郵戳', en:'Reverse Postmark', kind:'active', cost:2,
    text:'對手下回合 CPU -1。', textEn:'Enemy gets -1 CPU next turn..' },
  { id:'shield-stamp', icon:'🛡', name:'護盾郵票', en:'Shield Stamp', kind:'active', cost:1,
    text:'主堡護盾 +3。', textEn:'Bastion Shield +3..' },
  { id:'tailwind-route', icon:'🌬', name:'疾風郵路', en:'Tailwind Route', kind:'active', cost:1,
    text:'我方全部單位解除召喚暈眩，可立即攻擊。', textEn:'All friendly units lose summoning sickness..' },
  { id:'silent-postmark', icon:'🤫', name:'靜默郵戳', en:'Silent Postmark', kind:'active', cost:2,
    text:'移除對手 1 張蓋放陷阱（進其墓地）。', textEn:'Remove 1 enemy set Trap..' },
  { id:'return-address', icon:'📨', name:'回信地址', en:'Return Address', kind:'active', cost:2,
    text:'從我方墓地取回費用最高的一張卡到手牌。', textEn:'Return your highest-cost Graveyard card to hand..' },
  { id:'rift-mailbox', icon:'🌌', name:'維度裂縫郵箱', en:'Rift Mailbox', kind:'active', cost:3,
    text:'對隨機 1 個敵方單位造成 2 點傷害。', textEn:'Deal 2 damage to a random enemy unit..' },
  { id:'alpha-omega', icon:'♾', name:'終始郵戳', en:'Alpha-Omega Postmark', kind:'active', cost:5,
    text:'主堡生命 ≤15 時：護盾 +5、抽 2、我方全單位本回合攻擊 +1。',
    textEn:'Bastion ≤15: Shield +5, draw 2, friendly units +1 Attack this turn..' },
];
export const elementById = (id) => ELEMENTS.find((e) => e.id === id) || null;

/* ---------- 角色技能樹：5 分支 × 4 階（節點順序＝前置鏈） ---------- */
export const SKILL_BRANCHES = [
  { id:'olympus', alignment:'core', fit:'相應：全神協同展開＋疾風點殺，補慢速展開', fitEn:'Core: synergy board + swift sniping; covers slow setup', name:'奧林匹斯・攻勢', en:'Olympus · Offense', token:'⚡',
    nodes:['dimension-drift','courier-footprint','tailwind-route','rift-mailbox'] },
  { id:'asgard', alignment:'core', fit:'相應：鐵壁站場＋守望拆陷阱，補後期續航', fitEn:'Core: iron wall + trap watch; covers late-game sustain', name:'阿斯嘉・守護', en:'Asgard · Guard', token:'ᚱ',
    nodes:['bastion-heartbeat','env-resonance','shield-stamp','silent-postmark'] },
  { id:'heliopolis', alignment:'core', fit:'相應：奉獻審判＋墓地新生，補爆發不足', fitEn:'Core: devotion, judgment, rebirth; covers low burst', name:'太陽城・奉獻', en:'Heliopolis · Devotion', token:'☀',
    nodes:['devotion-spark','graveyard-reply','return-address','alpha-omega'] },
  { id:'takamagahara', alignment:'core', fit:'相應：封緘控費＋陷阱預感，補站場薄弱', fitEn:'Core: Seal control + trap sense; covers thin board', name:'高天原・封緘', en:'Takamagahara · Seal', token:'⛩',
    nodes:['seal-echo','trap-premonition','keyhole','reverse-postmark'] },
  { id:'courier', alignment:'core', fit:'相應：郵務抽濾＋複製維度，補直接解場', fitEn:'Core: post filtering + copying; covers weak removal', name:'維度信使・郵務', en:'Dimension Courier · Post', token:'✉',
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
/* 陣營相應／互補原則（2026-12-15 檢核調整）：
   每陣營先定「相應核心」（強化該陣營牌組既有打法）與「互補短板」（補其弱點），
   三路線各標 alignment core/complement＋role；效果依陣營分化（條件／目標／結算不同），
   同階預算相近、差異在觸發條件與取捨，不再是同一模板換名。 */
const FACTION_FLAVOR = {
  olympus:{ name:'奧林匹斯', en:'Olympus', token:'⚡', routes:['雷霆','榮光','神殿'], routesEn:['Thunder','Glory','Temple'],
    identity:'全神協同・點殺控費', identityEn:'Pantheon synergy, sniping, cost control',
    weakness:'展開偏慢', weaknessEn:'slow setup',
    alignment:['core','complement','core'],
    roles:['相應：協同站場後雷霆點殺最高攻敵單位','互補：埃癸斯榮光護盾＋抽牌，撐過展開期','相應：神殿封緘控費＋環境共鳴'],
    rolesEn:['Core: synergy board, thunder snipes highest-Attack enemy','Complement: Aegis shield + draw to survive setup','Core: temple Seal control + environment resonance'] },
  asgard:{ name:'阿斯嘉', en:'Asgard', token:'ᚱ', routes:['盧恩','霜寒','英靈'], routesEn:['Rune','Frost','Einherjar'],
    identity:'中速壓場・鐵壁站場', identityEn:'midrange pressure, iron wall',
    weakness:'收尾爆發與手牌續航', weaknessEn:'finishing burst and hand sustain',
    alignment:['complement','core','core'],
    roles:['互補：盧恩強化首單位與直傷，補收尾爆發','相應：霜寒開局護盾＋低血回復，鐵壁站場','相應：英靈殿墓地回歸，戰死者再戰'],
    rolesEn:['Complement: runes buff first unit + direct damage for finishing','Core: frost opening shield + low-health healing wall','Core: Valhalla graveyard return, the fallen fight again'] },
  heliopolis:{ name:'太陽城', en:'Heliopolis', token:'☀', routes:['日輪','審判','新生'], routesEn:['Sun Disc','Judgment','Rebirth'],
    identity:'冥界審判・拖回合新生', identityEn:'underworld judgment, stall and rebirth',
    weakness:'直接爆發低', weaknessEn:'low direct burst',
    alignment:['complement','core','core'],
    roles:['互補：日輪處決低血敵單位，補直接爆發','相應：審判對陷阱／環境結界護盾並拆陷阱','相應：新生回復＋墓地回歸，拖回合輪替收尾'],
    rolesEn:['Complement: sun disc executes low-Health enemies','Core: judgment shields vs Traps/Environment and removes Traps','Core: rebirth healing + graveyard return to outlast'] },
  takamagahara:{ name:'高天原', en:'Takamagahara', token:'⛩', routes:['夜櫻','鳥居','霓虹'], routesEn:['Night Sakura','Torii','Neon'],
    identity:'快攻連攜・封印居合', identityEn:'aggro combos, sealing iaido',
    weakness:'站場薄、怕清場', weaknessEn:'thin board, weak to wipes',
    alignment:['core','complement','core'],
    roles:['相應：夜櫻連攜疾風，全單位解除暈眩搶攻','互補：鳥居結界護盾，鋪場越多越穩，補站場','相應：霓虹封緘＋陷阱感應，封印控場'],
    rolesEn:['Core: night-sakura haste combos for tempo attacks','Complement: torii barrier shield scaling with board, covers thin board','Core: neon Seal + trap sense for lockdown'] },
  courier:{ name:'維度信使', en:'Dimension Courier', token:'✉', routes:['郵路','信物','維度'], routesEn:['Post Road','Token','Dimension'],
    identity:'郵務抽濾・維度複製', identityEn:'post filtering, dimension copying',
    weakness:'直接解場與護盾薄', weaknessEn:'weak removal and shielding',
    alignment:['complement','complement','core'],
    roles:['互補：郵路直傷同時抽牌，補直接解場','互補：信物護盾＋抽牌，補主堡防護','相應：維度抽濾＋複製，郵務引擎全開'],
    rolesEn:['Complement: post-road damage while drawing, covers removal','Complement: token shield + draw, covers Bastion defense','Core: dimension filtering + copying, full post engine'] },
};
const TIER_TITLES = ['萌芽','修習','銘刻','精進','熟練','專精','大師','宗師','傳承','奧義'];
const TIER_TITLES_EN = ['Spark','Study','Inscription','Advance','Mastery','Expertise','Master','Grandmaster','Legacy','Secret Art'];
const COND_TEXT = { always:['',''], synergy2:['我方單位 ≥2：','2+ friendly units: '],
  units3:['我方單位 ≥3：','3+ friendly units: '], trap:['對手有陷阱：','Enemy has a Trap: '],
  env:['環境存在：','Environment in play: '], trapEnv:['環境存在或對手有陷阱：','Environment or enemy Trap: '],
  grave2:['我方墓地 ≥2：','Your Graveyard 2+: '], handLow:['手牌 ≤4：','Hand 4 or less: '],
  lowHp:['主堡 ≤15：','Bastion ≤15: '] };
/* 效果依陣營分化：[effect, value, cost, condition, target, extra]；同階預算相近 */
function factionEffect(fid, route, tier) {
  const v = Math.ceil(tier / 3); // 1,1,1,2,2,2,3,3,3,4
  const active = [3,6,9,10].includes(tier);
  const P = (effect, value, condition='always', extra=0) => ({ kind:'passive', effect, value, condition, extra });
  const A = (effect, value, cost, target='random', extra=0) => ({ kind:'active', effect, value, cost, target, extra });
  const table = {
    olympus: {
      offense: () => active ? (tier===10 ? A('damage-all-seal',3,5,'all',1) : A('damage',v+1,v+1,'highest-atk'))
        : (tier%2 ? P('turn-atk',v,'synergy2') : P('turn-atk',v,'units3')),
      guard: () => active ? A('shield-draw',tier===10?6:v+1,tier===10?5:v,'self',tier===10?2:1)
        : (tier%2 ? P('opening-shield-draw',v,'always',1) : P('turn-shield-cond',v,'synergy2')),
      arcane: () => active ? (tier===10 ? A('draw-cpu',3,5,'self',2) : A('seal',1,v,'highest-cost'))
        : (tier%2 ? P('turn-draw-cond',1,'env') : P('turn-shield-cond',v,'env')),
    },
    asgard: {
      offense: () => active ? (tier===10 ? A('damage-all-shield',3,5,'all',3) : A('damage',v+1,v+1))
        : (tier%2 ? P('first-unit-atk',v) : P('turn-atk',v,'handLow')),
      guard: () => active ? (tier===10 ? A('shield-heal',6,5,'self',4) : A('shield',v+2,v,'self'))
        : (tier%2 ? P('turn-shield-cond',v,'handLow') : P('turn-heal',v,'lowHp')),
      arcane: () => active ? (tier===10 ? A('return-draw',1,5,'grave',2) : A('return-grave',1,v+1,'grave'))
        : (tier%2 ? P('opening-cpu',Math.min(2,v)) : P('turn-heal',v,'grave2')),
    },
    heliopolis: {
      offense: () => active ? (tier===10 ? A('damage-all-heal',2,5,'all',2) : A('damage',v+1,v+1,'lowest-hp'))
        : (tier%2 ? P('turn-atk',v,'env') : P('first-unit-hp',v)),
      guard: () => active ? (tier===10 ? A('judgment',6,5,'trap',4) : A('judgment',v+2,v,'trap'))
        : (tier%2 ? P('turn-shield-cond',v,'trap') : P('opening-shield',v)),
      arcane: () => active ? (tier===10 ? A('return-heal',1,5,'grave',4) : A('heal-draw',v+1,v,'self',1))
        : (tier%2 ? P('turn-heal',v,'lowHp') : P('opening-cpu',Math.min(2,v))),
    },
    takamagahara: {
      offense: () => active ? (tier===10 ? A('damage-all-haste',2,5,'all',1) : A('haste',v>=2?1:0,v,'self'))
        : (tier%2 ? P('turn-atk',v,'units3') : P('first-unit-haste',v)),
      guard: () => active ? A('shield-atk',tier===10?6:v+1,tier===10?5:v,'self',1)
        : (tier%2 ? P('first-unit-hp',v) : P('turn-shield-cond',v,'units3')),
      arcane: () => active ? (tier===10 ? A('seal-draw',1,5,'highest-cost',2)
          : tier===3 ? A('foe-cpu',1,2,'enemy')
          : tier===6 ? A('seal',1,2,'highest-cost') : A('seal-draw',1,3,'highest-cost',1))
        : (tier%2 ? P('opening-cpu-shield',Math.min(2,v),'always',1) : P('turn-shield-cond',v,'trap')),
    },
    courier: {
      offense: () => active ? (tier===10 ? A('damage-draw-all',2,5,'all',2) : A('damage-draw',v,v+1,'random',1))
        : (tier%2 ? P('first-unit-atk',v) : P('turn-atk',v)),
      guard: () => active ? (tier===10 ? A('shield-heal-draw',6,5,'self',1) : A('shield-copy',v+1,v,'lowest-cost',1))
        : (tier%2 ? P('opening-shield',v) : P('turn-heal',v,'lowHp')),
      arcane: () => active ? (tier===10 ? A('copy-draw',1,5,'lowest-cost',2) : A('draw',v,v+1,'self'))
        : (tier%2 ? P('opening-draw',1) : P('turn-draw-cond',1,'handLow')),
    },
  };
  const fx = table[fid][route]();
  const cond = COND_TEXT[fx.condition || 'always'];
  const tail = '（同路線僅最高階生效）', tailEn = ' (highest tier in route only)';
  const bodies = {
    'turn-atk': [`回合開始隨機我方單位本回合攻擊 +${fx.value}`, `Turn start: random friendly unit +${fx.value} Attack`],
    'first-unit-atk': [`本局首個單位攻擊 +${fx.value}`, `First unit +${fx.value} Attack`],
    'opening-shield': [`開局主堡護盾 +${fx.value}`, `Start: Bastion Shield +${fx.value}`],
    'turn-heal': [`回合開始主堡回復 ${fx.value}`, `Heal Bastion ${fx.value} at turn start`],
    'opening-cpu': [`首回合 CPU +${fx.value}`, `First turn +${fx.value} CPU`],
    'turn-shield-cond': [`回合開始主堡護盾 +${fx.value}`, `+${fx.value} Shield at turn start`],
    'turn-draw-cond': [`回合開始抽 ${fx.value} 張`, `Draw ${fx.value} at turn start`],
    'first-unit-hp': [`本局首個單位生命 +${fx.value}`, `First unit +${fx.value} Health`],
    'first-unit-haste': [`本局首個單位解除召喚暈眩，攻擊 +${fx.value}`, `First unit loses summoning sickness, +${fx.value} Attack`],
    'opening-shield-draw': [`開局主堡護盾 +${fx.value}，抽 ${fx.extra} 張`, `Start: Shield +${fx.value}, draw ${fx.extra}`],
    'opening-cpu-shield': [`首回合 CPU +${fx.value}，主堡護盾 +${fx.extra}`, `First turn +${fx.value} CPU, Shield +${fx.extra}`],
    'opening-draw': [`開局抽 ${fx.value} 張`, `Start: draw ${fx.value}`],
    'damage': [`對${fx.target==='highest-atk'?'攻擊最高':fx.target==='lowest-hp'?'生命最低':'隨機'}敵方單位造成 ${fx.value} 點傷害。`,
      `Deal ${fx.value} damage to ${fx.target==='highest-atk'?'highest-Attack':fx.target==='lowest-hp'?'lowest-Health':'a random'} enemy unit..`],
    'damage-all': [`對所有敵方單位造成 ${fx.value} 點傷害。`, `Deal ${fx.value} damage to all enemy units..`],
    'damage-all-heal': [`對所有敵方單位造成 ${fx.value} 點傷害，主堡回復 ${fx.extra}。`, `Deal ${fx.value} to all enemy units, heal ${fx.extra}..`],
    'damage-draw': [`對隨機敵方單位造成 ${fx.value} 點傷害，抽 ${fx.extra} 張。`, `Deal ${fx.value} to a random enemy unit, draw ${fx.extra}..`],
    'damage-draw-all': [`對所有敵方單位造成 ${fx.value} 點傷害，抽 ${fx.extra} 張。`, `Deal ${fx.value} to all enemy units, draw ${fx.extra}..`],
    'damage-all-seal': [`對所有敵方單位造成 ${fx.value} 點傷害，封緘對手費用最高的手牌。`, `Deal ${fx.value} to all enemy units, Seal highest-cost enemy hand card..`],
    'damage-all-shield': [`對所有敵方單位造成 ${fx.value} 點傷害，主堡護盾 +${fx.extra}。`, `Deal ${fx.value} to all enemy units, Shield +${fx.extra}..`],
    'damage-all-haste': [`對所有敵方單位造成 ${fx.value} 點傷害，我方全單位解除暈眩並攻擊 +${fx.extra}。`, `Deal ${fx.value} to all enemy units, friendly units lose sickness and +${fx.extra} Attack..`],
    'shield': [`主堡護盾 +${fx.value}。`, `Bastion Shield +${fx.value}..`],
    'shield-heal': [`主堡護盾 +${fx.value} 並回復 ${fx.extra}。`, `Shield +${fx.value} and heal ${fx.extra}..`],
    'shield-draw': [`主堡護盾 +${fx.value}，抽 ${fx.extra} 張。`, `Shield +${fx.value}, draw ${fx.extra}..`],
    'shield-heal-draw': [`主堡護盾 +${fx.value}，回復 4，抽 ${fx.extra} 張。`, `Shield +${fx.value}, heal 4, draw ${fx.extra}..`],
    'shield-atk': [`主堡護盾 +${fx.value}，我方全單位本回合攻擊 +${fx.extra}。`, `Shield +${fx.value}, friendly units +${fx.extra} Attack this turn..`],
    'shield-copy': [`主堡護盾 +${fx.value}，複製手牌中費用最低的卡。`, `Shield +${fx.value}, copy your lowest-cost hand card..`],
    'judgment': [`移除對手 1 張蓋放陷阱（無陷阱則護盾 +${fx.value}）${tier===10?'，護盾 +6 並回復 4':''}。`,
      `Remove 1 enemy Trap (or Shield +${fx.value})${tier===10?', Shield +6 and heal 4':''}..`],
    'draw': [`抽 ${fx.value} 張。`, `Draw ${fx.value}..`],
    'draw-cpu': [`抽 ${fx.value} 張，本回合 CPU +${fx.extra}。`, `Draw ${fx.value}, +${fx.extra} CPU this turn..`],
    'seal': [`封緘對手費用最高的手牌（費用 +2）。`, `Seal enemy highest-cost hand card (+2 cost)..`],
    'seal-draw': [`封緘對手費用最高的手牌，抽 ${fx.extra} 張。`, `Seal enemy highest-cost hand card, draw ${fx.extra}..`],
    'foe-cpu': [`對手下回合 CPU -${fx.value}。`, `Enemy -${fx.value} CPU next turn..`],
    'haste': [`我方全部單位解除召喚暈眩${fx.value?'，本回合攻擊 +1':''}。`, `All friendly units lose summoning sickness${fx.value?', +1 Attack this turn':''}..`],
    'return-grave': [`從我方墓地取回費用最高的卡到手牌。`, `Return your highest-cost Graveyard card to hand..`],
    'return-draw': [`從墓地取回費用最高的卡，抽 ${fx.extra} 張。`, `Return highest-cost Graveyard card, draw ${fx.extra}..`],
    'return-heal': [`從墓地取回費用最高的卡，主堡回復 ${fx.extra}。`, `Return highest-cost Graveyard card, heal ${fx.extra}..`],
    'heal-draw': [`主堡回復 ${fx.value}，抽 ${fx.extra} 張。`, `Heal ${fx.value}, draw ${fx.extra}..`],
    'copy-draw': [`複製手牌中費用最低的卡，抽 ${fx.extra} 張。`, `Copy your lowest-cost hand card, draw ${fx.extra}..`],
  };
  const [zh, en] = bodies[fx.effect];
  return { ...fx, text: cond[0] + zh + (fx.kind==='passive' ? tail : ''),
    textEn: cond[1] + en + (fx.kind==='passive' ? tailEn : '') };
}

/* 170 節點圖示皆不同：通用 20 各一符號；陣營 150＝15 路線母題 × 階級刻點（1-10）× 陣營色，SVG 內嵌、比例固定 */
export const FACTION_COLORS = { olympus:'#facc15', asgard:'#7dd3fc', heliopolis:'#fb923c',
  takamagahara:'#f9a8d4', courier:'#2dd4bf' };
const ROUTE_MOTIF = {
  'olympus-offense':'M13 2 5 13h5l-1 9 8-11h-5z',              /* 雷霆 */
  'olympus-guard':'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z',   /* 埃癸斯盾 */
  'olympus-arcane':'M4 21h16M6 21V10m4 11V10m4 11V10m4 11V10M3 10l9-6 9 6z', /* 神殿柱 */
  'asgard-offense':'M8 3v18M8 6l7-3M8 12l7-3',               /* 盧恩 */
  'asgard-guard':'M12 2v20M4 6l16 12M20 6L4 18M12 2l-3 3m3-3 3 3M12 22l-3-3m3 3 3-3', /* 霜花 */
  'asgard-arcane':'M3 15c6 1 12-3 15-10-1 7-4 12-9 14l6 2-8 1-4-7z', /* 英靈翼 */
  'heliopolis-offense':'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2', /* 日輪 */
  'heliopolis-guard':'M12 3v18M6 21h12M12 6H5m7 0h7M5 6l-2 6a4 4 0 0 0 6 0L7 6M19 6l-2 6a4 4 0 0 0 6 0l-2-6', /* 審判秤 */
  'heliopolis-arcane':'M12 22V12m0 0C12 8 9 5 5 5c0 4 3 7 7 7zm0-3c0-4 3-7 7-7 0 4-3 7-7 7z', /* 新生芽 */
  'takamagahara-offense':'M12 21c-5-3-8-7-8-12 3 1 5 0 6-3 1 2 3 3 5 3-1 4-2 8-3 12z', /* 夜櫻瓣 */
  'takamagahara-guard':'M3 6h18M6 6v15m12-15v15M6 12h12M12 6v6', /* 鳥居 */
  'takamagahara-arcane':'M12 3l6 9-6 9-6-9zM6 12h12',       /* 霓虹菱 */
  'courier-offense':'M5 21c6-4-2-7 4-11 4-3 3-5 6-8M3 21h18', /* 郵路 */
  'courier-guard':'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', /* 信物環 */
  'courier-arcane':'M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 7 7 0 1 1 7 7', /* 維度渦 */
};
export function factionNodeIcon(fid, route, tier) {
  const c = FACTION_COLORS[fid] || '#e2e8f0';
  const d = ROUTE_MOTIF[`${fid}-${route}`] || ROUTE_MOTIF['courier-arcane'];
  const pips = Array.from({ length: tier }, (_, i) => {
    const a = Math.PI * (0.15 + 0.7 * (tier === 1 ? 0.5 : i / (tier - 1) * 0.999));
    return `<circle cx="${(12 + 10.2 * Math.cos(a)).toFixed(1)}" cy="${(12 + 10.2 * Math.sin(a)).toFixed(1)}" r="1.15" fill="${c}"/>`;
  }).join('');
  return `<svg viewBox="0 0 24 24" width="26" height="26" role="img" aria-label="${fid} ${route} tier ${tier}">`
    + `<circle cx="12" cy="12" r="11" fill="${c}22" stroke="${c}" stroke-width="${tier >= 9 ? 1.8 : 1.1}"/>`
    + `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" transform="translate(2.4 2.4) scale(0.8)"/>${pips}</svg>`;
}

export const FACTION_TREES = Object.entries(FACTION_FLAVOR).map(([fid, f]) => ({
  id: fid, name: f.name, en: f.en, token: f.token,
  identity: f.identity, identityEn: f.identityEn, weakness: f.weakness, weaknessEn: f.weaknessEn,
  routes: FACTION_ROUTES.map((r, ri) => ({
    ...r, flavor: f.routes[ri], flavorEn: f.routesEn[ri],
    alignment: f.alignment[ri], role: f.roles[ri], roleEn: f.rolesEn[ri],
    nodes: Array.from({ length: 10 }, (_, i) => {
      const tier = i + 1, fx = factionEffect(fid, r.id, tier);
      return { id:`${fid}-${r.id}-${tier}`, faction:fid, route:r.id, tier,
        alignment: f.alignment[ri],
        prereq: tier > 1 ? `${fid}-${r.id}-${tier-1}` : null, pointCost:1,
        name:`${f.routes[ri]}${TIER_TITLES[i]}`, en:`${f.routesEn[ri]} ${TIER_TITLES_EN[i]}`,
        icon:factionNodeIcon(fid, r.id, tier), ...fx };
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
/* 被動條件判定（state {p,e}，env 為全場環境或 null） */
export function passiveConditionMet(n, state, env = null) {
  const { p, e } = state;
  switch (n.condition || 'always') {
    case 'synergy2': return p.units.length >= 2;
    case 'units3': return p.units.length >= 3;
    case 'trap': return e.traps.length > 0;
    case 'env': return !!env;
    case 'trapEnv': return !!env || e.traps.length > 0;
    case 'grave2': return (p.grave || []).length >= 2;
    case 'handLow': return p.hand.length <= 4;
    case 'lowHp': return p.hp > 0 && p.hp <= 15;
    default: return true;
  }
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
  const hurt = (u, dmg) => { u.curHp = (u.curHp ?? u.hp ?? 1) - dmg;
    let m = `「${u.name}」受到 ${dmg} 點傷害`;
    if (u.curHp <= 0) { e.units.splice(e.units.indexOf(u),1); (e.grave=e.grave||[]).push(u); m += '，陣亡'; }
    return m; };
  const pick = () => n.target === 'highest-atk'
    ? e.units.reduce((a,u) => (!a || (u.atk||0) > (a.atk||0) ? u : a), null)
    : n.target === 'lowest-hp'
    ? e.units.reduce((a,u) => (!a || (u.curHp ?? u.hp ?? 1) < (a.curHp ?? a.hp ?? 1) ? u : a), null)
    : e.units[Math.floor(rng() * e.units.length)];
  const hurtAll = (dmg) => { const dead = [];
    [...e.units].forEach((u) => { u.curHp = (u.curHp ?? u.hp ?? 1) - dmg;
      if (u.curHp <= 0) dead.push(u); });
    e.units = e.units.filter((u) => u.curHp > 0);
    dead.forEach((u) => (e.grave=e.grave||[]).push(u));
    return `所有敵方單位受到 ${dmg} 點傷害${dead.length ? `，${dead.length} 個陣亡` : ''}`; };
  const returnGrave = () => { const c = highest(p.grave || []);
    if (!c) return null; p.grave.splice(p.grave.indexOf(c),1); p.hand.push(c);
    return `取回「${c.name}」到手牌`; };
  switch (n.effect) {
    case 'damage': case 'damage-draw': {
      if (!e.units.length) return { ok:false, reason:'no-unit' };
      note = hurt(pick(), n.value);
      if (n.effect === 'damage-draw') note += `，抽 ${drawCards(p, n.extra, opts.markSeen)} 張`;
      break; }
    case 'damage-all': case 'damage-all-heal': case 'damage-draw-all': case 'damage-all-seal': case 'damage-all-shield': case 'damage-all-haste': {
      if (!e.units.length) return { ok:false, reason:'no-unit' };
      note = hurtAll(n.value);
      if (n.effect === 'damage-all-heal') { p.hp += n.extra; note += `，主堡回復 ${n.extra}`; }
      if (n.effect === 'damage-draw-all') note += `，抽 ${drawCards(p, n.extra, opts.markSeen)} 張`;
      if (n.effect === 'damage-all-seal') { const c = highest(e.hand);
        if (c) { c.sealed = true; note += '，封緘對手 1 張手牌'; } }
      if (n.effect === 'damage-all-shield') { p.shield = (p.shield||0) + n.extra; note += `，護盾 +${n.extra}`; }
      if (n.effect === 'damage-all-haste') { p.units.forEach((u)=>{ u.sick=false;
        u.tempAtk=(u.tempAtk||0)+n.extra; }); note += '，全單位疾風攻擊 +1'; }
      break; }
    case 'shield': p.shield = (p.shield||0) + n.value; note = `主堡護盾 +${n.value}`; break;
    case 'shield-heal': p.shield = (p.shield||0) + n.value; p.hp += n.extra;
      note = `主堡護盾 +${n.value}，回復 ${n.extra}`; break;
    case 'shield-draw': p.shield = (p.shield||0) + n.value;
      note = `主堡護盾 +${n.value}，抽 ${drawCards(p, n.extra, opts.markSeen)} 張`; break;
    case 'shield-heal-draw': p.shield = (p.shield||0) + n.value; p.hp += 4;
      note = `主堡護盾 +${n.value}，回復 4，抽 ${drawCards(p, n.extra, opts.markSeen)} 張`; break;
    case 'shield-atk': p.shield = (p.shield||0) + n.value;
      p.units.forEach((u)=>{ u.tempAtk=(u.tempAtk||0)+n.extra; });
      note = `主堡護盾 +${n.value}，全單位攻擊 +${n.extra}`; break;
    case 'shield-copy': { const c = lowest(p.hand);
      p.shield = (p.shield||0) + n.value;
      note = `主堡護盾 +${n.value}` + (c ? `，複製「${c.name}」` : '');
      if (c) p.hand.push({ ...c }); break; }
    case 'judgment': {
      if (e.traps.length) { (e.grave=e.grave||[]).push(e.traps.pop()); note = '審判：移除對手 1 張陷阱'; }
      else { p.shield = (p.shield||0) + n.value; note = `審判：護盾 +${n.value}`; }
      if (n.tier === 10) { p.shield = (p.shield||0) + 6; p.hp += n.extra; note += '，護盾 +6，回復 4'; }
      break; }
    case 'draw': note = `抽 ${drawCards(p, n.value, opts.markSeen)} 張`; break;
    case 'draw-cpu': { const d = drawCards(p, n.value, opts.markSeen); p.cpu += n.extra;
      note = `抽 ${d} 張，CPU +${n.extra}`; break; }
    case 'seal': case 'seal-draw': {
      const c = highest(e.hand); if (!c) return { ok:false, reason:'empty-hand' };
      c.sealed = true; note = '對手 1 張手牌被封緘（費用 +2）';
      if (n.effect === 'seal-draw') note += `，抽 ${drawCards(p, n.extra, opts.markSeen)} 張`;
      break; }
    case 'foe-cpu': state.foeCpuPenalty = (state.foeCpuPenalty || 0) + n.value;
      note = `對手下回合 CPU -${n.value}`; break;
    case 'haste': {
      let cnt = 0; p.units.forEach((u) => { if (u.sick) { u.sick = false; cnt++; }
        if (n.value) u.tempAtk = (u.tempAtk || 0) + n.value; });
      if (!cnt && !n.value) return { ok:false, reason:'no-sick-unit' };
      if (!p.units.length) return { ok:false, reason:'no-unit' };
      note = `${cnt} 個單位解除召喚暈眩${n.value ? '，全單位攻擊 +1' : ''}`; break; }
    case 'return-grave': case 'return-draw': case 'return-heal': {
      note = returnGrave(); if (!note) return { ok:false, reason:'empty-grave' };
      if (n.effect === 'return-draw') note += `，抽 ${drawCards(p, n.extra, opts.markSeen)} 張`;
      if (n.effect === 'return-heal') { p.hp += n.extra; note += `，主堡回復 ${n.extra}`; }
      break; }
    case 'heal-draw': p.hp += n.value;
      note = `主堡回復 ${n.value}，抽 ${drawCards(p, n.extra, opts.markSeen)} 張`; break;
    case 'copy-draw': {
      const c = lowest(p.hand); if (!c) return { ok:false, reason:'empty-hand' };
      p.hand.push({ ...c });
      note = `複製「${c.name}」，抽 ${drawCards(p, n.extra, opts.markSeen)} 張`; break; }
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
