// 對局結算深化（2026-12-17）：勝負原因判讀／關鍵回合／牌組表現與劇情融合。
// 純邏輯，arena 同步懶載副本 arena/match-result.js；只判讀不改規則、數值或存檔。
// 資料不足時明示 unknown，不猜測勝因、不捏造未記錄的回合事件。
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const clampArr = (v, max) => (Array.isArray(v) ? v.slice(0, max) : []);

export const RESULT_REASONS = {
  'bastion-break': { zh: '擊破對手主堡', en: 'Enemy Core Bastion destroyed' },
  'bastion-fallen': { zh: '我方主堡被擊破', en: 'Your Core Bastion destroyed' },
  'enemy-deck-out': { zh: '對手空抽即敗', en: 'Opponent decked out' },
  'deck-out': { zh: '我方空抽即敗', en: 'You decked out' },
  unknown: { zh: '勝因資料不足，不猜測', en: 'Cause unknown — not enough data' },
};
const MECH = [
  ['seal', '封緘', 'Seal', ['封緘']], ['devotion', '奉獻', 'Devotion', ['奉獻']],
  ['shield', '護盾', 'Shield', ['護盾', '神盾', '屏障']], ['draw', '抽牌／檢索', 'Draw / Search', ['抽', '檢索']],
  ['taunt', '嘲諷', 'Taunt', ['嘲諷']], ['pierce', '貫穿', 'Pierce', ['貫穿']],
  ['haste', '速攻', 'Haste', ['速攻']], ['heal', '治療', 'Heal', ['治療', '回復', '恢復']],
];

export function reasonOf(input = {}) {
  const win = !!input.win, php = num(input.php, NaN), ehp = num(input.ehp, NaN);
  if (win && Number.isFinite(ehp) && ehp <= 0) return 'bastion-break';
  if (!win && Number.isFinite(php) && php <= 0) return 'bastion-fallen';
  if (win && input.eDeckLeft === 0) return 'enemy-deck-out';
  if (!win && input.pDeckLeft === 0) return 'deck-out';
  return 'unknown';
}

export function keyTurns(stepsIn = []) {
  const steps = clampArr(stepsIn, 500).filter((s) => s && typeof s === 'object')
    .map((s, i) => ({ step: i, turn: Math.max(0, num(s.turn)), php: num(s.php), ehp: num(s.ehp),
      pUnits: clampArr(s.pUnits, 12).length, eUnits: clampArr(s.eUnits, 12).length,
      log: String(s.log || '').slice(0, 160) }));
  if (!steps.length) return { steps: 0, firstBlood: null, biggestSwing: null, comeback: false, maxDeficit: 0, maxLead: 0, lethal: null };
  let firstBlood = null, biggest = null, maxDeficit = 0, maxLead = 0;
  for (let i = 0; i < steps.length; i++) {
    const diff = steps[i].php - steps[i].ehp;
    maxLead = Math.max(maxLead, diff); maxDeficit = Math.max(maxDeficit, -diff);
    if (i > 0) {
      if (!firstBlood && (steps[i].ehp < steps[0].ehp || steps[i].php < steps[0].php))
        firstBlood = { step: i, turn: steps[i].turn, side: steps[i].ehp < steps[0].ehp ? 'enemy' : 'player' };
      const swing = diff - (steps[i - 1].php - steps[i - 1].ehp);
      if (!biggest || Math.abs(swing) > Math.abs(biggest.swing))
        biggest = { step: i, turn: steps[i].turn, swing, log: steps[i].log };
    }
  }
  const last = steps[steps.length - 1];
  return { steps: steps.length, firstBlood, biggestSwing: biggest && biggest.swing !== 0 ? biggest : null,
    comeback: maxDeficit >= 8 && last.php > last.ehp, maxDeficit, maxLead,
    lethal: last.ehp <= 0 || last.php <= 0 ? { step: last.step, turn: last.turn } : null };
}

export function deckPerformance(playedIn = [], catalog = null, deckTotal = 30) {
  const played = clampArr(playedIn, 100);
  const ids = played.map((c) => String(typeof c === 'string' ? c : c?.id || '')).filter(Boolean);
  const distinct = new Set(ids).size;
  const types = {}, mech = Object.fromEntries(MECH.map(([id]) => [id, 0]));
  let costSum = 0, costed = 0, unknown = 0;
  for (const c of played) {
    const id = String(typeof c === 'string' ? c : c?.id || '');
    const card = (typeof c === 'object' && c) ? c
      : catalog?.get ? catalog.get(id) : catalog?.[id];
    if (!card || (typeof c === 'string' && !card.name && card.cost === undefined)) { unknown++; continue; }
    if (Number.isFinite(+card.cost)) { costSum += Math.max(0, +card.cost); costed++; }
    if (card.type) types[card.type] = (types[card.type] || 0) + 1;
    const hay = `${card.kw || ''} ${card.type || ''} ${card.text || ''}`;
    for (const [mid, , , keys] of MECH) if (keys.some((k) => hay.includes(k))) mech[mid]++;
  }
  const total = Number.isInteger(deckTotal) && deckTotal > 0 ? deckTotal : 30;
  return { played: ids.length, distinct, unknown, deckTotal: total,
    playedShare: Math.min(100, +(ids.length / total * 100).toFixed(1)),
    avgCost: costed ? +(costSum / costed).toFixed(2) : null, costed,
    types: Object.entries(types).map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    mechanisms: MECH.map(([id, zh, en]) => ({ id, zh, en, count: mech[id] })).filter((m) => m.count > 0) };
}

export function analyzeMatchResult(input = {}) {
  const win = !!input.win, turn = Math.max(0, num(input.turn));
  const php = num(input.php), ehp = num(input.ehp);
  const reason = reasonOf(input), keys = keyTurns(input.steps);
  const deck = deckPerformance(input.playedCards, input.catalog, input.deckTotal);
  const pace = turn === 0 ? 'unknown' : turn <= 6 ? 'fast' : turn <= 10 ? 'mid' : 'long';
  const paceZh = { fast: '快攻節奏', mid: '中速拉鋸', long: '長局消耗', unknown: '回合未記錄' }[pace];
  const paceEn = { fast: 'fast pace', mid: 'midrange grind', long: 'long attrition game', unknown: 'turn not recorded' }[pace];
  const margin = php - ehp;
  const close = Math.abs(margin) <= 5 && reason !== 'unknown';
  const suggestions = [];
  if (!win && reason === 'deck-out') suggestions.push({ id: 'deck-out',
    zh: '空抽敗北：降低抽牌密度或提高收尾速度。劇情：郵袋見底，信使無信可送。',
    en: 'Deck-out loss: trim draw density or close faster. Story: the mailbag is empty.' });
  if (!win && turn > 0 && turn <= 6) suggestions.push({ id: 'early-loss',
    zh: '早期被擊破：補低費站場與嘲諷／護盾。劇情：特快郵路需要先鋒守住 Core Bastion。',
    en: 'Early loss: add low-cost bodies, Taunt and Shield. Story: vanguard couriers must hold the Core Bastion.' });
  if (!win && deck.playedShare < 30 && deck.played > 0) suggestions.push({ id: 'low-played',
    zh: `僅打出 ${deck.played} 張（${deck.playedShare}%）：檢查費用曲線是否卡手。劇情：信件積在郵局，曲線即排班。`,
    en: `Only ${deck.played} cards played (${deck.playedShare}%): check for a clogged curve. Story: letters piled up unsent.` });
  if (win && keys.comeback) suggestions.push({ id: 'comeback',
    zh: `曾落後 ${keys.maxDeficit} 點主堡差完成逆轉：保留這套防守節奏。劇情：封緘控費、奉獻換器，郵路絕處逢生。`,
    en: `Came back from ${keys.maxDeficit} Bastion HP down: keep this defensive rhythm. Story: Seal bought time, Devotion turned the route.` });
  if (close) suggestions.push({ id: 'close',
    zh: '主堡差 5 點內的接近局：單張對策或先後手即可翻盤，勿急著大改牌組。',
    en: 'Close game within 5 Bastion HP: one answer or the coin flip could swing it — avoid overhauling the deck.' });
  if (!keys.steps) suggestions.push({ id: 'no-replay',
    zh: '無回放步驟，關鍵回合無法判讀，不猜測。', en: 'No replay steps recorded; key turns cannot be judged.' });
  const storyZh = `機制：${RESULT_REASONS[reason].zh}，${paceZh}，第 ${turn || '?'} 回合，主堡 ${php} 對 ${ehp}`
    + (keys.biggestSwing ? `，最大擺盪在第 ${keys.biggestSwing.turn} 回合（${keys.biggestSwing.swing > 0 ? '+' : ''}${keys.biggestSwing.swing}）` : '')
    + `，打出 ${deck.played} 張。劇情：信使完成本趟郵路，JunAiKey 守望 Core Bastion，封緘與奉獻寫進結算。`;
  const storyEn = `Mechanic: ${RESULT_REASONS[reason].en}, ${paceEn}, turn ${turn || '?'}, Bastion ${php} vs ${ehp}`
    + (keys.biggestSwing ? `, biggest swing on turn ${keys.biggestSwing.turn} (${keys.biggestSwing.swing > 0 ? '+' : ''}${keys.biggestSwing.swing})` : '')
    + `, ${deck.played} cards played. Story: the courier route is complete; JunAiKey watches the Core Bastion, Seal and Devotion sealed into the result.`;
  return { win, outcome: win ? 'win' : 'loss', reason, reasonZh: RESULT_REASONS[reason].zh,
    reasonEn: RESULT_REASONS[reason].en, turn, php, ehp, margin, close, pace, paceZh, paceEn,
    pshield: num(input.pshield), eshield: num(input.eshield),
    pUnits: clampArr(input.pUnits, 12).length, eUnits: clampArr(input.eUnits, 12).length,
    keyTurns: keys, deck, suggestions, storyZh, storyEn, valuesChanged: false };
}
