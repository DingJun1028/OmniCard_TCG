// Mulligan（起手調度）＋先後手平衡代理模擬（docs/MULLIGAN-BALANCE.md）
// 規則定版（本 PR）：開局雙方各一次「選擇性調度」——任意張手牌換回牌庫、
// 洗切後重抽同張數（LoR 式），不減手牌、不付代價；確認後才進入第一回合。
// 先手第一回合不抽牌、後手第一回合抽 1（現行 arena 行為）即後手補償，
// 模擬用來驗證是否還需額外護盾／星輝補償（結論見文件：暫不疊加）。
// 純函式、種子可重現；arena 內嵌同步實作（toggleMulligan/confirmMulligan）。

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleSeeded(cards, rng) {
  const a = [...cards];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 發起手牌：洗切後抽 handSize（預設 5，規則 v2.2.0）。不改原陣列。
export function openingHand(deck, { handSize = 5, rng = Math.random } = {}) {
  const shuffled = shuffleSeeded(deck, rng);
  return { hand: shuffled.slice(0, handSize), deck: shuffled.slice(handSize) };
}

// 選擇性調度：replaceIndices 指定要換掉的手牌位置；換回牌庫洗切後重抽同張數。
// 回傳新 hand/deck 與 replaced 張數；索引重複／越界直接丟錯（呼叫端先驗證）。
export function selectiveMulligan(hand, deck, replaceIndices, rng = Math.random) {
  const idx = [...new Set(replaceIndices)];
  for (const i of idx) {
    if (!Number.isInteger(i) || i < 0 || i >= hand.length) throw new RangeError(`mulligan index out of range: ${i}`);
  }
  if (!idx.length) return { hand: [...hand], deck: [...deck], replaced: 0 };
  const kept = hand.filter((_, i) => !idx.includes(i));
  const returned = idx.map((i) => hand[i]);
  const reshuffled = shuffleSeeded([...deck, ...returned], rng);
  return {
    hand: [...kept, ...reshuffled.slice(0, idx.length)],
    deck: reshuffled.slice(idx.length),
    replaced: idx.length,
  };
}

const costOf = (c) => (typeof c === 'number' ? c : c.cost ?? 0);

// 建議調度（AI 與新手提示共用）：費用 ≥5 全換；費用 4 且手上已有 ≥2 張 ≤2 費才換
// （保留中期曲線）；其餘保留。回傳要換掉的索引。
export function recommendMulligan(hand) {
  const low = hand.filter((c) => costOf(c) <= 2).length;
  const out = [];
  hand.forEach((c, i) => {
    const cost = costOf(c);
    if (cost >= 5 || (cost === 4 && low >= 2)) out.push(i);
  });
  return out;
}

// 起手品質：brick = 前兩回合無 ≤2 費可打（節奏斷檔）。
export function handQuality(hand) {
  const costs = hand.map(costOf);
  return {
    playableTurn1: costs.some((c) => c <= 1),
    playableByTurn2: costs.some((c) => c <= 2),
    brick: !costs.some((c) => c <= 2),
    avgCost: costs.reduce((s, c) => s + c, 0) / Math.max(1, costs.length),
  };
}

// 貪婪曲線代理：每回合 CPU = 回合數（上限 10），抽牌後盡量花費（高費優先），
// 分數 = 前 turns 回合總花費 + 0.5×打出張數。只量「曲線順暢度」，不是勝率。
function curveScore(costs, { first, turns = 5, extraDraw = 0 }) {
  const deck = [...costs];
  let hand = deck.splice(0, 5 + extraDraw);
  let spent = 0, played = 0;
  for (let turn = 1; turn <= turns; turn++) {
    if (!(first && turn === 1) && deck.length) hand.push(deck.shift());
    let cpu = Math.min(10, turn);
    hand.sort((a, b) => b - a);
    const rest = [];
    for (const c of hand) {
      if (c <= cpu) { cpu -= c; spent += c; played++; } else rest.push(c);
    }
    hand = rest;
  }
  return spent + 0.5 * played;
}

// 開局一致性＋先後手代理模擬。deck 為費用陣列或卡牌陣列（取 .cost）。
// variants：後手補償方案的曲線分等值（護盾/星輝為明示假設，非實測勝率）。
export function simulateOpening({ deck, games = 4000, seed = 20261216, mulligan = true } = {}) {
  const costs = deck.map(costOf);
  const rng = mulberry32(seed);
  const acc = {
    first: { brick: 0, t1: 0, score: 0 },
    second: { brick: 0, t1: 0, score: 0 },
    noMulliganBrick: 0,
  };
  for (let g = 0; g < games; g++) {
    for (const side of ['first', 'second']) {
      let { hand, deck: rest } = openingHand(costs, { rng });
      const q0 = handQuality(hand);
      if (side === 'first' && q0.brick) acc.noMulliganBrick++;
      if (mulligan) ({ hand, deck: rest } = selectiveMulligan(hand, rest, recommendMulligan(hand), rng));
      const q = handQuality(hand);
      if (q.brick) acc[side].brick++;
      if (q.playableTurn1) acc[side].t1++;
      acc[side].score += curveScore([...hand, ...rest], { first: side === 'first' });
    }
  }
  const pct = (n) => +(100 * n / games).toFixed(2);
  const first = { brickRate: pct(acc.first.brick), turn1PlayableRate: pct(acc.first.t1), curveScore: +(acc.first.score / games).toFixed(3) };
  const second = { brickRate: pct(acc.second.brick), turn1PlayableRate: pct(acc.second.t1), curveScore: +(acc.second.score / games).toFixed(3) };
  return {
    games, seed, mulligan,
    first, second,
    brickRateNoMulligan: pct(acc.noMulliganBrick),
    // 正值 = 先手曲線領先；後手已含「第一回合抽 1」補償。
    firstCurveLead: +(first.curveScore - second.curveScore).toFixed(3),
    compensationEquivalents: { shield2: 1.0, starlight1: 0.7 }, // 明示假設，待真人數據校準
  };
}
