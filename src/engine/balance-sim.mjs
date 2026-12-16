// Standard 平衡儀表板：CPU-vs-CPU 固定種子模擬（專家建議 #5）
// 目的：量測先手勝率（目標 48–52%）、回合數、磚手率，先出數據不改數值。
// 誠實邊界：這是「曲線＋身材＋速攻/嘲諷」代理模型，不是完整規則引擎——
// 法術/陷阱/環境以費用換算的節奏傷害代理、裝備只加攻防、覺醒/奧義/星輝/護盾未建模。
// 結論只能用來排校準優先序，正式調值須以真人對局埋點（match_complete）為準。
import { mulberry32, shuffleSeeded, openingHand, selectiveMulligan, recommendMulligan, handQuality } from './mulligan.mjs';

export const BALANCE_TARGETS = { firstWinRate: [48, 52], brickRateMax: 10, avgTurns: [7, 14] };

const isUnit = (c) => /隨從|合體/.test(c.type || '') && (c.hp ?? 0) > 0;
const isEquip = (c) => (c.atkMod ?? 0) !== 0 || (c.hpMod ?? 0) !== 0;
const hasKw = (c, kw) => String(c.kw || '').includes(kw);
// 非單位節奏代理：費用 → 主堡傷害（明示假設，非法術實效）
export const spellProxyDamage = (cost) => Math.max(1, Math.round(cost * 0.75));

function makePlayer(deck, rng) {
  let { hand, deck: rest } = openingHand(deck, { rng });
  ({ hand, deck: rest } = selectiveMulligan(hand, rest, recommendMulligan(hand), rng));
  return { hand, deck: rest, board: [], bastion: 30, brick: handQuality(hand).brick };
}

function playCards(p, foe) {
  let cpu = p.cpu;
  // 貪婪：高費優先；裝備無單位可裝時保留
  let progressed = true;
  while (progressed) {
    progressed = false;
    const sorted = [...p.hand].sort((a, b) => b.cost - a.cost);
    for (const card of sorted) {
      if (card.cost > cpu) continue;
      if (isUnit(card) && p.board.length >= 6) continue;
      if (isEquip(card) && !p.board.length) continue;
      cpu -= card.cost;
      p.hand.splice(p.hand.indexOf(card), 1);
      if (isUnit(card)) {
        p.board.push({ atk: card.atk ?? 0, hp: card.hp ?? 1, ready: hasKw(card, '速攻'), taunt: hasKw(card, '嘲諷') });
      } else if (isEquip(card)) {
        const t = [...p.board].sort((a, b) => b.atk - a.atk)[0];
        t.atk += card.atkMod ?? 0; t.hp += card.hpMod ?? 0;
      } else {
        foe.bastion -= spellProxyDamage(card.cost);
      }
      progressed = true;
      break;
    }
  }
}

function attackPhase(p, foe) {
  for (const u of p.board) {
    if (!u.ready || u.atk <= 0 || foe.bastion <= 0) continue;
    const taunts = foe.board.filter((x) => x.taunt);
    const pool = taunts.length ? taunts : foe.board;
    // 有利交換：能擊殺且存活才打單位，否則打主堡（嘲諷強制）
    const favorable = pool.filter((x) => u.atk >= x.hp && x.atk < u.hp).sort((a, b) => b.atk - a.atk)[0];
    // 落後防守交換：敵場攻勢威脅主堡時，等值交換也要解場（避免純搶臉競速高估先手）
    const foeThreat = foe.board.reduce((sum, x) => sum + x.atk, 0);
    const defensive = foeThreat >= Math.max(6, p.bastion / 2)
      ? pool.filter((x) => u.atk >= x.hp).sort((a, b) => b.atk - a.atk)[0] : null;
    const trade = favorable || defensive;
    const target = taunts.length ? (trade || taunts[0]) : trade;
    if (target) { target.hp -= u.atk; u.hp -= target.atk; }
    else foe.bastion -= u.atk;
    foe.board = foe.board.filter((x) => x.hp > 0);
  }
  p.board = p.board.filter((x) => x.hp > 0);
}

// 單局：deckA 先手。回傳 winner 'A'|'B'|'draw'、回合數（先手回合計）、磚手旗標。
export function simulateGame(deckA, deckB, rng, { maxTurns = 40, secondShield = 0, secondExtraDraw = 0 } = {}) {
  const A = makePlayer(deckA, rng), B = makePlayer(deckB, rng);
  B.bastion += secondShield; // 護盾代理：等值生命（真傷未建模）
  for (let i = 0; i < secondExtraDraw && B.deck.length; i++) B.hand.push(B.deck.shift());
  for (let turn = 1; turn <= maxTurns; turn++) {
    for (const [p, foe, first] of [[A, B, true], [B, A, false]]) {
      if (!(first && turn === 1)) {
        if (!p.deck.length) return { winner: first ? 'B' : 'A', turns: turn, brickA: A.brick, brickB: B.brick, fatigue: true };
        p.hand.push(p.deck.shift());
      }
      p.cpu = Math.min(10, turn);
      for (const u of p.board) u.ready = true;
      playCards(p, foe);
      if (foe.bastion <= 0) return { winner: first ? 'A' : 'B', turns: turn, brickA: A.brick, brickB: B.brick };
      attackPhase(p, foe);
      if (foe.bastion <= 0) return { winner: first ? 'A' : 'B', turns: turn, brickA: A.brick, brickB: B.brick };
    }
  }
  const winner = A.bastion === B.bastion ? 'draw' : A.bastion > B.bastion ? 'A' : 'B';
  return { winner, turns: maxTurns, brickA: A.brick, brickB: B.brick, timeout: true };
}

const pct = (n, d) => d ? +(100 * n / d).toFixed(2) : 0;

// decks: [{id, name, cards:[card...]}]；全有序配對（含鏡像），A 恆先手，
// 故先手勝率與牌組勝率（先+後合計）可分離判讀。固定種子可重現。
export function simulateBalance({ decks, gamesPerPair = 1000, seed = 20261216, secondShield = 0, secondExtraDraw = 0 } = {}) {
  const rng = mulberry32(seed);
  let games = 0, firstWins = 0, draws = 0, turns = 0, bricks = 0, hands = 0, fatigue = 0, timeouts = 0;
  const perDeck = Object.fromEntries(decks.map((d) => [d.id, { id: d.id, name: d.name, wins: 0, games: 0, brick: 0, hands: 0 }]));
  const matchups = [];
  for (const a of decks) for (const b of decks) {
    let aw = 0, dr = 0, t = 0;
    for (let g = 0; g < gamesPerPair; g++) {
      const r = simulateGame(a.cards, b.cards, rng, { secondShield, secondExtraDraw });
      games++; t += r.turns; turns += r.turns;
      bricks += (r.brickA ? 1 : 0) + (r.brickB ? 1 : 0); hands += 2;
      perDeck[a.id].brick += r.brickA ? 1 : 0; perDeck[b.id].brick += r.brickB ? 1 : 0;
      perDeck[a.id].hands++; perDeck[b.id].hands++;
      if (r.fatigue) fatigue++;
      if (r.timeout) timeouts++;
      if (r.winner === 'A') { firstWins++; aw++; perDeck[a.id].wins++; }
      else if (r.winner === 'B') perDeck[b.id].wins++;
      else { draws++; dr++; }
      perDeck[a.id].games++; perDeck[b.id].games++;
    }
    matchups.push({ first: a.id, second: b.id, firstWinRate: pct(aw, gamesPerPair), drawRate: pct(dr, gamesPerPair), avgTurns: +(t / gamesPerPair).toFixed(2) });
  }
  const firstWinRate = pct(firstWins, games);
  const brickRate = pct(bricks, hands);
  const avgTurns = +(turns / games).toFixed(2);
  const suggestions = [];
  if (firstWinRate > BALANCE_TARGETS.firstWinRate[1]) suggestions.push(`先手勝率 ${firstWinRate}% 高於目標上限 52%：優先試後手補償（護盾+2 或星輝+1，二擇一小步），勿同時疊加；以同種子重跑驗證落入 48–52%。`);
  else if (firstWinRate < BALANCE_TARGETS.firstWinRate[0]) suggestions.push(`先手勝率 ${firstWinRate}% 低於目標下限 48%：後手抽1補償可能過強，先試取消額外補償方向（本模型未疊護盾/星輝），勿再加後手補償。`);
  else suggestions.push(`先手勝率 ${firstWinRate}% 落在目標 48–52%：不調先後手補償，待真人數據再校準。`);
  if (brickRate > BALANCE_TARGETS.brickRateMax) suggestions.push(`磚手率 ${brickRate}% 超過 10%：檢查低費密度與調度建議，而非先後手補償。`);
  else suggestions.push(`磚手率 ${brickRate}% 在 10% 內：起手一致性可接受。`);
  if (avgTurns < BALANCE_TARGETS.avgTurns[0]) suggestions.push(`平均 ${avgTurns} 回合偏短：留意快攻/法術代理高估，先以真人局長校準模型再談主堡生命。`);
  else if (avgTurns > BALANCE_TARGETS.avgTurns[1]) suggestions.push(`平均 ${avgTurns} 回合偏長：留意拖局與空抽即敗占比。`);
  else suggestions.push(`平均 ${avgTurns} 回合在健康區間 7–14。`);
  return {
    seed, gamesPerPair, secondShield, secondExtraDraw, games, firstWinRate, drawRate: pct(draws, games), avgTurns, brickRate,
    fatigueRate: pct(fatigue, games), timeoutRate: pct(timeouts, games),
    targets: BALANCE_TARGETS,
    decks: Object.values(perDeck).map((d) => ({ id: d.id, name: d.name, winRate: pct(d.wins, d.games), brickRate: pct(d.brick, d.hands) })),
    matchups, suggestions,
  };
}
