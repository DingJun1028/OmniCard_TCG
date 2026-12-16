// RPG 經驗收藏 + ARPG 移動 + AVG 劇情對話（純函數核心）
// 存本機 omnicard.rpg.v1，與 omnicard.collection.v1 相容；只給外觀/收藏獎勵，不改對戰平衡。
export const RPG_KEY = 'omnicard.rpg.v1';
export const SHARD_VALUE = { common: 5, uncommon: 10, rare: 20, epic: 40, legendary: 80, mythic: 120, cosmic: 200, C: 5, R: 20, SR: 40, SSR: 80, UR: 120, SEC: 200 };
export const CRAFT_COST = { common: 40, uncommon: 80, rare: 160, epic: 320, legendary: 640, mythic: 960, cosmic: 1600 };
export const LEVEL_TITLES = [[1, '見習信使'], [5, '維度信使'], [10, '特派信使'], [20, '耀金神官'], [30, '第一建築師之友']];

export const xpForLevel = lv => 100 * lv; // 升到下一級所需（累計門檻用 levelFromXp）
export function levelFromXp(xp) {
  let lv = 1, rest = Math.max(0, xp | 0);
  while (rest >= xpForLevel(lv)) { rest -= xpForLevel(lv); lv++; }
  return { level: lv, into: rest, need: xpForLevel(lv), title: [...LEVEL_TITLES].reverse().find(([at]) => lv >= at)[1] };
}
export const masteryLevel = xp => xp >= 400 ? 5 : xp >= 250 ? 4 : xp >= 140 ? 3 : xp >= 60 ? 2 : xp > 0 ? 1 : 0;

export const QUESTS = [
  { id: 'daily-play3', period: 'daily', name: '每日・完成 3 場對局', goal: 3, reward: { shards: 30 } },
  { id: 'daily-win1', period: 'daily', name: '每日・贏得 1 場勝利', goal: 1, reward: { pack: 1 } },
  { id: 'weekly-win5', period: 'weekly', name: '每週・贏得 5 場勝利', goal: 5, reward: { pack: 2, xp: 100 } },
  { id: 'weekly-stage2', period: 'weekly', name: '每週・通關 2 個關卡', goal: 2, reward: { shards: 120 } },
];
export function periodKey(period, d = new Date()) {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (period === 'daily') return t.toISOString().slice(0, 10);
  t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  return 'W' + t.toISOString().slice(0, 10);
}
export function newRpg() {
  return { version: 1, xp: 0, shards: 0, packs: 1, mastery: {}, quests: {}, storyChoices: {}, affinity: {}, map: { x: 3, y: 8 }, encountersWon: 0, updatedAt: null };
}
export function ensureQuests(state, now = new Date()) {
  for (const q of QUESTS) {
    const key = periodKey(q.period, now), cur = state.quests[q.id];
    if (!cur || cur.period !== key) state.quests[q.id] = { period: key, progress: 0, claimed: false };
  }
  return state;
}
function bump(state, id, n = 1) { const q = state.quests[id]; if (q && !q.claimed) q.progress += n; }

// 結算一場：XP/熟練度/任務/卡包碎片。cardIds=本局我方見過的卡（手牌+場上+墓地去重由呼叫端處理亦可）
export function applyMatch(state, { win, campaign = false, cardIds = [] } = {}, now = new Date()) {
  ensureQuests(state, now);
  const gained = { xp: win ? 60 : 25, pack: win ? 1 : 0, shards: win ? 0 : 10 };
  if (campaign && win) gained.xp += 40;
  state.xp += gained.xp; state.packs += gained.pack; state.shards += gained.shards;
  for (const id of [...new Set(cardIds)]) state.mastery[id] = (state.mastery[id] || 0) + (win ? 12 : 6);
  bump(state, 'daily-play3'); if (win) { bump(state, 'daily-win1'); bump(state, 'weekly-win5'); }
  if (campaign && win) bump(state, 'weekly-stage2');
  return gained;
}
export function claimQuest(state, id, now = new Date()) {
  ensureQuests(state, now);
  const q = QUESTS.find(x => x.id === id), cur = state.quests[id];
  if (!q || !cur || cur.claimed || cur.progress < q.goal) return null;
  cur.claimed = true;
  state.shards += q.reward.shards || 0; state.packs += q.reward.pack || 0; state.xp += q.reward.xp || 0;
  return q.reward;
}
// 開包：3 張，稀有度加權；重複轉碎片，新卡回傳給呼叫端寫入收藏
export function openPack(state, pool, owned = {}, rng = Math.random) {
  if (state.packs <= 0 || !pool.length) return null;
  state.packs--;
  const weight = c => ({ common: 40, uncommon: 25, rare: 16, epic: 9, legendary: 5, mythic: 3, cosmic: 2 }[c.rarity] || 10);
  const total = pool.reduce((s, c) => s + weight(c), 0), out = [];
  for (let i = 0; i < 3; i++) {
    let r = rng() * total, card = pool[pool.length - 1];
    for (const c of pool) { r -= weight(c); if (r <= 0) { card = c; break; } }
    const dup = !!owned[card.id] || out.some(o => o.card.id === card.id && !o.duplicate);
    const shards = dup ? (SHARD_VALUE[card.rarity] || 10) : 0;
    state.shards += shards;
    out.push({ card, duplicate: dup, shards });
  }
  return out;
}
export function craft(state, card, owned = {}) {
  const cost = CRAFT_COST[card.rarity] ?? 160;
  if (owned[card.id] || state.shards < cost) return null;
  state.shards -= cost;
  return { card, cost };
}

// ARPG 地圖：7x9，荷米斯移動、障礙、遭遇節點（觸發對戰設定）
export const MAP_W = 7, MAP_H = 9;
export const OBSTACLES = [[1, 2], [5, 2], [3, 4], [1, 6], [5, 6]];
export const ENCOUNTERS = [
  { id: 'enc-courier', x: 3, y: 6, name: '封緘巡邏', pool: 'courier', mode: 'courier', deck: '' },
  { id: 'enc-dc01', x: 1, y: 4, name: '奧林匹斯試煉', pool: 'dc01', mode: 'courier', deck: 'aegis-express' },
  { id: 'enc-124', x: 5, y: 4, name: '維度裂縫', pool: 'courier124', mode: 'courier', deck: '' },
  { id: 'enc-omni', x: 3, y: 1, name: '萬能元鑰守望', pool: 'omnicard68', mode: 'omnicard', deck: '' },
];
export const encounterAt = (x, y) => ENCOUNTERS.find(e => e.x === x && e.y === y) || null;
export function moveOnMap(state, dx, dy) {
  const x = Math.min(MAP_W - 1, Math.max(0, state.map.x + Math.sign(dx)));
  const y = Math.min(MAP_H - 1, Math.max(0, state.map.y + Math.sign(dy)));
  if (OBSTACLES.some(([ox, oy]) => ox === x && oy === y)) return { moved: false, encounter: null };
  const moved = x !== state.map.x || y !== state.map.y;
  state.map = { x, y };
  return { moved, encounter: moved ? encounterAt(x, y) : null };
}

// AVG 劇情對話：關卡前/後，立繪卡 + 選項分支（只影響好感/XP/碎片，不改平衡）
const CAST = {
  hermes: { name: '荷米斯', cardId: 'DC01-001' }, athena: { name: '雅典娜', cardId: 'DC01-011' },
  apollo: { name: '阿波羅', cardId: 'DC01-017' }, hades: { name: '黑帝斯', cardId: 'DC01-024' },
  key: { name: '萬能元鑰核心', cardId: 'OMNI-CORE-01' },
};
export function castForStage(stage) {
  const t = (stage.title || '') + (stage.mechanic || '');
  if (t.includes('雅典娜') || t.includes('鐵壁')) return 'athena';
  if (t.includes('阿波羅') || t.includes('日珥')) return 'apollo';
  if (t.includes('黑帝斯') || t.includes('冥河')) return 'hades';
  return 'hermes';
}
export function buildDialogue(stage, phase, win = true) {
  const ally = castForStage(stage), A = CAST[ally], H = CAST.hermes;
  if (phase === 'pre') return [
    { speaker: H.name, cardId: H.cardId, text: `「${stage.title}」——信件已封緘，前方就是戰場。目標：${stage.objective}` },
    { speaker: A.name, cardId: A.cardId, text: `本章機制：${stage.mechanic}。信使，你打算怎麼送達？`, choices: [
      { label: '正面突破（好感＋1）', next: 2, effect: { affinity: ally, xp: 10 } },
      { label: '先偵查再行動（碎片＋15）', next: 3, effect: { shards: 15 } },
      { label: '奉獻換取神器（XP＋20）', next: 4, effect: { xp: 20 } },
    ] },
    { speaker: A.name, cardId: A.cardId, text: '好氣魄。主堡在你身後，別讓封緘得逞。', end: true },
    { speaker: H.name, cardId: H.cardId, text: '偵查完畢，敵方佈陣已標記。準備開戰。', end: true },
    { speaker: CAST.key.name, cardId: CAST.key.cardId, text: '奉獻已受理。神器之光與你同行。', end: true },
  ];
  return win ? [
    { speaker: A.name, cardId: A.cardId, text: `送達完成。「${stage.title}」的封緘已解除。` },
    { speaker: H.name, cardId: H.cardId, text: '下一封信已經在路上了。要先整理收藏，還是繼續前進？', choices: [
      { label: '整理收藏（碎片＋20）', next: 2, effect: { shards: 20 } },
      { label: '繼續前進（XP＋30）', next: 3, effect: { xp: 30 } },
    ] },
    { speaker: H.name, cardId: H.cardId, text: '收藏冊又厚了一頁。', end: true },
    { speaker: A.name, cardId: A.cardId, text: '維度之間，下一站見。', end: true },
  ] : [
    { speaker: H.name, cardId: H.cardId, text: '信件被退回了……但信使不會停下。' },
    { speaker: A.name, cardId: A.cardId, text: '復盤剛才的對局，調整牌組再來。', choices: [
      { label: '復盤學習（XP＋15）', next: 2, effect: { xp: 15 } },
      { label: '立刻重試', next: 3, effect: {} },
    ] },
    { speaker: A.name, cardId: A.cardId, text: '每一次退回，都是下一次送達的座標。', end: true },
    { speaker: H.name, cardId: H.cardId, text: '好，再送一次！', end: true },
  ];
}
export function applyChoice(state, stageId, phase, choice) {
  const e = choice.effect || {};
  state.xp += e.xp || 0; state.shards += e.shards || 0;
  if (e.affinity) state.affinity[e.affinity] = (state.affinity[e.affinity] || 0) + 1;
  state.storyChoices[stageId + ':' + phase] = choice.label;
  return e;
}

// SLG 養成戰略：據點/資源/陣營經營、建築升級解鎖卡池（不鎖既有對戰卡池，只解鎖卡包池與產出）
export const BUILDINGS = [
  { id: 'postoffice', name: '維度郵局', desc: '產出郵資；Lv2 解鎖維度信使 124 卡包池', max: 3 },
  { id: 'workshop', name: '卡牌工坊', desc: '產出建材；升級降低合成碎片消耗（外觀/收藏向）', max: 3 },
  { id: 'embassy', name: '陣營使館', desc: '經營同盟陣營聲望；Lv2 解鎖陣營卡包池', max: 3 },
  { id: 'archive', name: '萬能檔案館', desc: '產出聲望；Lv2 解鎖專屬池卡包，Lv3 解鎖全池卡包', max: 3 },
];
export const FACTIONS = ['奧林匹斯', '阿斯嘉', '太陽城', '高天原', '維度信使'];
export function ensureSlg(state) {
  if (!state.slg) state.slg = { resources: { postage: 50, material: 30, renown: 0 }, buildings: { postoffice: 1, workshop: 1, embassy: 1, archive: 1 }, faction: '維度信使', reputation: {}, lastClaimAt: null };
  return state.slg;
}
export const upgradeCost = lv => ({ postage: 40 * lv, material: 30 * lv, renown: 10 * (lv - 1) });
export function upgradeBuilding(state, id) {
  const slg = ensureSlg(state), b = BUILDINGS.find(x => x.id === id);
  if (!b || slg.buildings[id] >= b.max) return null;
  const cost = upgradeCost(slg.buildings[id]);
  if (Object.entries(cost).some(([k, v]) => slg.resources[k] < v)) return null;
  for (const [k, v] of Object.entries(cost)) slg.resources[k] -= v;
  slg.buildings[id]++;
  return { building: b, level: slg.buildings[id], unlocks: unlockedPackPools(state) };
}
export function unlockedPackPools(state) {
  const b = ensureSlg(state).buildings, pools = ['codex53'];
  if (b.postoffice >= 2) pools.push('courier124');
  if (b.embassy >= 2) pools.push('faction');
  if (b.archive >= 2) pools.push('stage76');
  if (b.archive >= 3) pools.push('all192');
  return pools;
}
export function productionPerHour(state) {
  const b = ensureSlg(state).buildings;
  return { postage: 6 * b.postoffice, material: 4 * b.workshop, renown: 2 * b.archive + b.embassy };
}
export function claimProduction(state, now = new Date()) {
  const slg = ensureSlg(state);
  if (!slg.lastClaimAt) { slg.lastClaimAt = now.toISOString(); return { postage: 0, material: 0, renown: 0 }; }
  const hours = Math.min(24, Math.max(0, (now - new Date(slg.lastClaimAt)) / 3600000));
  const per = productionPerHour(state), got = {};
  for (const k of Object.keys(per)) { got[k] = Math.floor(per[k] * hours); slg.resources[k] += got[k]; }
  if (hours > 0) slg.lastClaimAt = now.toISOString();
  return got;
}
export function setFaction(state, faction) {
  const slg = ensureSlg(state);
  if (!FACTIONS.includes(faction)) return null;
  slg.faction = faction;
  return faction;
}
export function gainReputation(state, n = 1) {
  const slg = ensureSlg(state);
  slg.reputation[slg.faction] = (slg.reputation[slg.faction] || 0) + n;
  slg.resources.renown += n;
  return slg.reputation[slg.faction];
}

// 放置要素：離線收益、自動派遣信使、定時領取（上限封頂，不改平衡）
export const DISPATCHES = [
  { id: 'short', name: '短程派送', minutes: 30, reward: { postage: 20, shards: 10, xp: 15 } },
  { id: 'standard', name: '標準特派', minutes: 240, reward: { postage: 80, material: 40, shards: 30, xp: 60 } },
  { id: 'long', name: '跨維度遠征', minutes: 720, reward: { postage: 200, material: 100, renown: 30, pack: 1, xp: 150 } },
];
export function ensureIdle(state) {
  ensureSlg(state);
  if (!state.idle) state.idle = { dispatch: null, lastSeenAt: null, autoDispatch: false };
  return state.idle;
}
export function startDispatch(state, id, now = new Date()) {
  const idle = ensureIdle(state), d = DISPATCHES.find(x => x.id === id);
  if (!d || idle.dispatch) return null;
  idle.dispatch = { id, startedAt: now.toISOString(), readyAt: new Date(now.getTime() + d.minutes * 60000).toISOString() };
  return idle.dispatch;
}
export function dispatchReady(state, now = new Date()) {
  const d = ensureIdle(state).dispatch;
  return !!d && now >= new Date(d.readyAt);
}
export function claimDispatch(state, now = new Date()) {
  const idle = ensureIdle(state);
  if (!dispatchReady(state, now)) return null;
  const d = DISPATCHES.find(x => x.id === idle.dispatch.id), r = d.reward, slg = ensureSlg(state);
  slg.resources.postage += r.postage || 0; slg.resources.material += r.material || 0; slg.resources.renown += r.renown || 0;
  state.shards += r.shards || 0; state.packs += r.pack || 0; state.xp += r.xp || 0;
  idle.dispatch = null;
  if (idle.autoDispatch) startDispatch(state, d.id, now); // 自動派遣：領取後自動再出發
  return r;
}
// 離線收益彙總：建築產出（24h 封頂）+ 派遣到期提示；呼叫端顯示後領取
export function offlineSummary(state, now = new Date()) {
  const idle = ensureIdle(state), slg = ensureSlg(state);
  const since = slg.lastClaimAt ? Math.min(24, Math.max(0, (now - new Date(slg.lastClaimAt)) / 3600000)) : 0;
  const per = productionPerHour(state), pending = {};
  for (const k of Object.keys(per)) pending[k] = Math.floor(per[k] * since);
  return { hours: Math.round(since * 10) / 10, pending, dispatchReady: dispatchReady(state, now), dispatch: idle.dispatch };
}
export function claimOffline(state, now = new Date()) {
  const summary = offlineSummary(state, now);
  const got = claimProduction(state, now);
  const dispatch = summary.dispatchReady ? claimDispatch(state, now) : null;
  ensureIdle(state).lastSeenAt = now.toISOString();
  return { ...summary, claimed: got, dispatchReward: dispatch };
}

// 抽卡與集換式：保底/機率公開、收藏交換/碎片合成
export const GACHA_RATES = { common: 40, uncommon: 25, rare: 16, epic: 9, legendary: 5, mythic: 3, cosmic: 2 }; // 合計 100
export const PITY_PACKS = 10; // 每 10 包保底至少 1 張 epic 以上
/* 經濟透明（專家#8）：UI 明示的換算與上限，單一真相來源，arena 同步顯示。
   星級：34 關×3★=102★，每顆新星 20 碎片、每關首次 3★ 1 包 → 上限 2,040 碎片＋34 包，只發新星不刷。
   每日挑戰：每日首次結算上限 30 碎片，連續 7 天卡包 +1。 */
export const RECYCLE_MULTIPLIER = 1.5; // 重複副本回收 = SHARD_VALUE × 1.5（四捨五入）
export const EXCHANGE_DUPES = 3; // 3 張同稀有度重複 → 1 張同稀有度未擁有
export const STAR_REWARD_CAP = { stars: 102, shards: 2040, packs: 34 };
export const DAILY_REWARD_CAP = { shardsPerDay: 30, packPerStreakDays: 7 };
export const isEpicPlus = r => ['epic', 'legendary', 'mythic', 'cosmic'].includes(r);
export function ensureGacha(state) {
  if (!state.gacha) state.gacha = { packsOpened: 0, sinceEpic: 0 };
  return state.gacha;
}
// 開包（含保底）：第 PITY_PACKS 包未出 epic+ 時，首張強制 epic+
export function openPackPity(state, pool, owned = {}, rng = Math.random) {
  const g = ensureGacha(state);
  const pity = g.sinceEpic >= PITY_PACKS - 1;
  const epicPool = pool.filter(c => isEpicPlus(c.rarity));
  const firstPool = pity && epicPool.length ? epicPool : pool;
  // 先抽首張（可能保底），其餘走一般 openPack 邏輯需消耗 packs 一次：手動實作三抽
  if (state.packs <= 0 || !pool.length) return null;
  state.packs--; g.packsOpened++;
  const draw = from => {
    const total = from.reduce((s, c) => s + (GACHA_RATES[c.rarity] || 10), 0);
    let r = rng() * total;
    for (const c of from) { r -= GACHA_RATES[c.rarity] || 10; if (r <= 0) return c; }
    return from[from.length - 1];
  };
  const out = [];
  for (let i = 0; i < 3; i++) {
    const card = draw(i === 0 ? firstPool : pool);
    const dup = !!owned[card.id] || out.some(o => o.card.id === card.id && !o.duplicate);
    const shards = dup ? (SHARD_VALUE[card.rarity] || 10) : 0;
    state.shards += shards;
    out.push({ card, duplicate: dup, shards, pity: i === 0 && pity });
  }
  g.sinceEpic = out.some(o => isEpicPlus(o.card.rarity)) ? 0 : g.sinceEpic + 1;
  return out;
}
// 集換交換：3 張同稀有度重複副本 → 換 1 張同稀有度未擁有（呼叫端扣副本、寫收藏）
export function exchangeOptions(owned, pool) {
  const byRarity = {};
  for (const c of pool) {
    const copies = owned[c.id]?.copies || 0;
    if (copies > 1) byRarity[c.rarity] = (byRarity[c.rarity] || 0) + (copies - 1);
  }
  return Object.entries(byRarity).map(([rarity, dupes]) => ({
    rarity, dupes, canExchange: dupes >= 3 && pool.some(c => c.rarity === rarity && !owned[c.id]),
  }));
}
export function exchange(state, owned, pool, rarity, rng = Math.random) {
  const opt = exchangeOptions(owned, pool).find(o => o.rarity === rarity);
  if (!opt?.canExchange) return null;
  let need = 3;
  for (const c of pool.filter(c => c.rarity === rarity && (owned[c.id]?.copies || 0) > 1)) {
    const take = Math.min(need, owned[c.id].copies - 1);
    owned[c.id].copies -= take; need -= take;
    if (!need) break;
  }
  const targets = pool.filter(c => c.rarity === rarity && !owned[c.id]);
  const card = targets[Math.floor(rng() * targets.length)];
  return { card, spentDupes: 3 };
}
// 重複副本直接兌碎片（集換式回收）
export function recycleDuplicate(state, card, owned) {
  if ((owned[card.id]?.copies || 0) <= 1) return null;
  owned[card.id].copies--;
  const shards = Math.round((SHARD_VALUE[card.rarity] || 10) * RECYCLE_MULTIPLIER);
  state.shards += shards;
  return { shards };
}

// 對戰回放：記錄每步、播放/暫停/快轉/分享
export const REPLAY_KEY = 'omnicard.replay.v1';
export function makeStep(state, logTail = '') {
  const units = u => u.map(c => ({ name: c.name, atk: c.atk, hp: c.curHp ?? c.hp }));
  return { turn: state.turn, php: state.p.hp, ehp: state.e.hp, cpu: state.p.cpu + '/' + state.p.cpuMax,
    pUnits: units(state.p.units), eUnits: units(state.e.units), hand: state.p.hand.length, log: logTail };
}
export function pushStep(steps, step, cap = 500) {
  const sig = JSON.stringify(step);
  if (steps.length && JSON.stringify(steps[steps.length - 1]) === sig) return false;
  steps.push(step);
  if (steps.length > cap) steps.splice(0, steps.length - cap);
  return true;
}
export function encodeReplay(steps) {
  return Buffer.from(JSON.stringify(steps), 'utf8').toString('base64url');
}
export function decodeReplay(text) {
  try { const d = JSON.parse(Buffer.from(text, 'base64url').toString('utf8')); return Array.isArray(d) ? d : null; }
  catch { return null; }
}
export function replaySummary(steps) {
  if (!steps?.length) return '尚無回放';
  const last = steps[steps.length - 1];
  return `共 ${steps.length} 步・${last.turn} 回合・主堡 我方 ${last.php} / 對手 ${last.ehp}`;
}
