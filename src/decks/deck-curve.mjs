// 構築器曲線分析（2026-12-17）：費用曲線／陣營佔比／機制覆蓋／劇情融合建議。
// 純邏輯，arena 同步懶載副本 arena/deck-curve.js；只分析不改牌組、不改數值。
export const MECHANISMS = [
  { id: 'haste', zh: '速攻', en: 'Haste', keys: ['速攻'] },
  { id: 'first-strike', zh: '先攻', en: 'First Strike', keys: ['先攻'] },
  { id: 'taunt', zh: '嘲諷', en: 'Taunt', keys: ['嘲諷'] },
  { id: 'pierce', zh: '貫穿', en: 'Pierce', keys: ['貫穿'] },
  { id: 'veil', zh: '帷幕', en: 'Veil', keys: ['帷幕'] },
  { id: 'flying', zh: '飛行', en: 'Flying', keys: ['飛行'] },
  { id: 'stealth', zh: '隱匿', en: 'Stealth', keys: ['隱匿'] },
  { id: 'trap', zh: '陷阱', en: 'Trap', keys: ['陷阱'] },
  { id: 'environment', zh: '環境', en: 'Environment', keys: ['環境'] },
  { id: 'seal', zh: '封緘', en: 'Seal', keys: ['封緘'] },
  { id: 'devotion', zh: '奉獻', en: 'Devotion', keys: ['奉獻'] },
  { id: 'shield', zh: '護盾', en: 'Shield', keys: ['護盾', '神盾', '屏障'] },
  { id: 'draw', zh: '抽牌／檢索', en: 'Draw / Search', keys: ['抽', '檢索'] },
  { id: 'heal', zh: '治療', en: 'Heal', keys: ['治療', '回復', '恢復'] },
];
export const MECHANISM_GROUPS = [
  { id: 'offense', zh: '進攻', en: 'Offense', members: ['haste', 'pierce', 'flying', 'first-strike'] },
  { id: 'defense', zh: '防守', en: 'Defense', members: ['taunt', 'shield', 'trap', 'heal'] },
  { id: 'disruption', zh: '干擾', en: 'Disruption', members: ['seal', 'stealth', 'veil'] },
  { id: 'resources', zh: '資源', en: 'Resources', members: ['draw', 'devotion'] },
];
const pct = (n, total) => total ? +(n / total * 100).toFixed(1) : 0;
export function factionOf(card) {
  const raw = String(card?.faction || '').trim();
  if (raw) return raw.split('·')[0].trim() || raw;
  if (card?.pool === 'omnicard68' || card?.pool === 'omni') return 'OmniCard・萬能元鑰';
  if (card?.pool === 'dc01') return '維度信使・DC01';
  if (card?.pool === 'courier124' || card?.pool === 'courier') return '維度信使';
  return '未標陣營';
}
function rows(map, total) {
  return [...map.entries()].map(([name, count]) => ({ name, count, share: pct(count, total) }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
export function analyzeDeckCurve(counts, catalog, { target = 30 } = {}) {
  const curve = Array(8).fill(0), factions = new Map(), pools = new Map(), types = new Map();
  const mech = new Map(MECHANISMS.map((m) => [m.id, 0]));
  let total = 0, costSum = 0, unknown = 0; const costs = [];
  for (const [gid, n] of Object.entries(counts || {})) {
    if (!Number.isInteger(n) || n < 1) continue;
    const card = catalog?.get ? catalog.get(gid) : catalog?.[gid];
    if (!card) { unknown += n; continue; }
    const cost = Math.max(0, Number(card.cost) || 0);
    total += n; costSum += cost * n;
    curve[Math.min(7, cost)] += n;
    for (let i = 0; i < n; i++) costs.push(cost);
    factions.set(factionOf(card), (factions.get(factionOf(card)) || 0) + n);
    const pool = card.pool || gid.split(':')[0];
    pools.set(pool, (pools.get(pool) || 0) + n);
    types.set(card.type || '未標類型', (types.get(card.type || '未標類型') || 0) + n);
    const hay = `${card.kw || ''} ${card.type || ''} ${card.text || ''}`;
    for (const m of MECHANISMS) if (m.keys.some((k) => hay.includes(k))) mech.set(m.id, mech.get(m.id) + n);
  }
  costs.sort((a, b) => a - b);
  const low = curve[0] + curve[1] + curve[2], mid = curve[3] + curve[4];
  const high = curve[5] + curve[6] + curve[7];
  const avgCost = total ? +(costSum / total).toFixed(2) : 0;
  const medianCost = total ? costs[Math.floor((total - 1) / 2)] : 0;
  const peakCost = curve.indexOf(Math.max(...curve));
  const gaps = [1, 2, 3, 4, 5].filter((c) => total >= 15 && curve[c] === 0);
  const shape = !total ? 'empty' : total < target ? 'building'
    : avgCost <= 2.4 && low >= 14 ? 'aggro' : avgCost >= 3.6 || high >= 10 ? 'control' : 'midrange';
  const factionRows = rows(factions, total), poolRows = rows(pools, total), typeRows = rows(types, total);
  const mechanisms = MECHANISMS.map((m) => ({ ...m, count: mech.get(m.id), share: pct(mech.get(m.id), total) }));
  const groups = MECHANISM_GROUPS.map((g) => {
    const count = g.members.reduce((s, id) => s + mech.get(id), 0);
    return { ...g, count, share: pct(count, total), covered: count > 0 };
  });
  const suggestions = [];
  const add = (id, zh, en, storyZh, storyEn) => suggestions.push({ id, zh, en, storyZh, storyEn });
  if (!total) add('empty', '先加入卡牌，曲線分析會即時更新。', 'Add cards first; curve analysis updates live.',
    '郵袋還是空的，信使等第一封信。', 'The mailbag is empty; the courier awaits the first letter.');
  else if (total < target) add('incomplete', `尚未組滿（${total}/${target}），以下判讀僅供構築參考，不下定論。`,
    `Deck is incomplete (${total}/${target}); treat this as guidance, not a verdict.`,
    '郵路還在鋪設，Core Bastion 前的站點尚未連成線。', 'The route is still being laid toward the Core Bastion.');
  if (total >= 15 && low < Math.max(6, total * 0.27)) add('low-curve',
    '低費（0–2 費）偏少，考慮補 1–2 費站場，避免前期空過。',
    'Low-cost cards (0–2) are thin; add early plays to avoid passing early turns.',
    '特快郵路需要先鋒信使，別讓第一封信遲到。', 'An express route needs early couriers; do not let the first letter arrive late.');
  if (total >= 15 && high >= Math.max(9, total * 0.32)) add('heavy-curve',
    '高費（5+ 費）偏多，考慮削減或補奉獻／抽牌銜接，防手牌卡死。',
    'High-cost cards (5+) are heavy; trim some or add Devotion / draw to avoid dead hands.',
    '重郵太多會壓垮郵車，奉獻換取神器是卸載之道。', 'Too much heavy mail stalls the cart; Devotion trades weight for artifacts.');
  if (gaps.length) add('curve-gap', `費用斷層：${gaps.map((c) => c + ' 費').join('、')} 為 0，回合節奏可能跳空。`,
    `Curve gap: no ${gaps.join('/')} -cost cards; some turns may go empty.`,
    '郵路少了中繼站，信使只能跳站送達。', 'A missing relay station forces the courier to skip a stop.');
  if (total >= target && avgCost <= 2.1 && high === 0) add('finisher',
    '曲線極低且無高費收尾，考慮 1–2 張終局威脅。',
    'Very low curve with no top-end; consider 1–2 finishers.',
    '特快送達之後，還需要一封壓軸的信敲開 Core Bastion。', 'After the express run, one final letter must crack the Core Bastion.');
  for (const g of groups) if (total >= 15 && !g.covered) add('missing-' + g.id,
    `機制覆蓋缺口：尚無${g.zh}手段（${g.members.map((id) => MECHANISMS.find((m) => m.id === id).zh).join('／')}）。`,
    `Coverage gap: no ${g.en} tools yet.`,
    '郵路防線少了一環，封緘與奉獻都補不上這一站。', 'One link of the route is missing; Seal and Devotion cannot cover this stop.');
  const dom = factionRows[0];
  if (total >= 15 && dom && dom.share >= 60) add('faction-focus',
    `陣營高度集中：${dom.name} 佔 ${dom.share}%，協同穩定；留意被單一對策針對。`,
    `Faction focus: ${dom.name} is ${dom.share}%; synergy is stable, watch for targeted counters.`,
    '同一郵局的信使彼此照應，郵戳一致、路線鮮明。', 'Couriers of one post office cover each other; one postmark, one clear route.');
  else if (total >= 15 && factionRows.length >= 5 && dom && dom.share < 30) add('faction-spread',
    `陣營分散（${factionRows.length} 陣營、最高 ${dom.share}%），確認每張跨陣營卡都有明確職責。`,
    `Faction spread across ${factionRows.length} factions (top ${dom.share}%); give every splash a clear job.`,
    '跨界聯合的郵路四通八達，但每封信都要知道去向。', 'A cross-border route reaches everywhere, but every letter needs a destination.');
  if (unknown) add('unknown', `有 ${unknown} 張未知卡未納入分析，請先確認卡號／賽制。`,
    `${unknown} unknown cards were excluded; check card IDs / format first.`,
    '無郵戳的信不能寄出，先核對寄件人。', 'A letter without a postmark cannot be sent; verify the sender first.');
  const shapeZh = { empty: '尚未構築', building: '構築中', aggro: '快攻曲線', midrange: '中速曲線', control: '控制曲線' }[shape];
  const shapeEn = { empty: 'Empty', building: 'Building', aggro: 'Aggro curve', midrange: 'Midrange curve', control: 'Control curve' }[shape];
  const storyZh = `機制：${shapeZh}，平均 ${avgCost} 費、低／中／高 ${low}／${mid}／${high}。劇情：信使依曲線排班，JunAiKey 守望 Core Bastion，封緘控費、奉獻換器。`;
  const storyEn = `Mechanic: ${shapeEn}, avg ${avgCost}, low/mid/high ${low}/${mid}/${high}. Story: couriers run by the curve; JunAiKey watches the Core Bastion, Seal taxes costs, Devotion trades for artifacts.`;
  return { total, target, complete: total === target, unknown, curve, avgCost, medianCost, peakCost,
    low, mid, high, lowShare: pct(low, total), midShare: pct(mid, total), highShare: pct(high, total),
    gaps, shape, shapeZh, shapeEn, factions: factionRows, pools: poolRows, types: typeRows,
    mechanisms, groups, suggestions, storyZh, storyEn };
}
