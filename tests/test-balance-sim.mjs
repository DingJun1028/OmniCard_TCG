// Standard 平衡儀表板：固定種子可重現、指標齊全、補償方向正確（不鎖定勝率數值）
import assert from 'node:assert';
import { COURIER124_POOL } from '../src/pools/courier124.mjs';
import { COURIER124_DECKS } from '../src/decks/courier124-decks.mjs';
import { simulateBalance, spellProxyDamage, BALANCE_TARGETS } from '../src/engine/balance-sim.mjs';

const byId = new Map(COURIER124_POOL.map((c) => [c.id, c]));
const decks = COURIER124_DECKS.map((d) => ({
  id: d.id, name: d.name,
  cards: Object.entries(d.main).flatMap(([id, n]) => Array(n).fill(byId.get(id))),
}));
assert.equal(decks.length, 4);
for (const d of decks) { assert.equal(d.cards.length, 30, d.id); assert.ok(d.cards.every(Boolean), d.id); }
assert.equal(spellProxyDamage(1), 1); assert.equal(spellProxyDamage(4), 3);
assert.deepEqual(BALANCE_TARGETS.firstWinRate, [48, 52]);

const a = simulateBalance({ decks, gamesPerPair: 60, seed: 20261216 });
const b = simulateBalance({ decks, gamesPerPair: 60, seed: 20261216 });
assert.deepEqual(a, b, '固定種子可重現');
assert.equal(a.games, 16 * 60);
assert.equal(a.matchups.length, 16);
assert.equal(a.decks.length, 4);
for (const k of ['firstWinRate', 'avgTurns', 'brickRate', 'drawRate', 'fatigueRate']) assert.ok(Number.isFinite(a[k]), k);
assert.ok(a.avgTurns > 0 && a.avgTurns <= 40);
assert.ok(a.suggestions.length >= 3);

// 後手護盾補償方向：先手勝率不應上升（同種子、大樣本容忍噪音 2pt）
const base = simulateBalance({ decks, gamesPerPair: 300, seed: 20261216 });
const shielded = simulateBalance({ decks, gamesPerPair: 300, seed: 20261216, secondShield: 5 });
assert.ok(shielded.firstWinRate <= base.firstWinRate + 2, `${shielded.firstWinRate} vs ${base.firstWinRate}`);
console.log(`test-balance-sim PASS（先手 ${base.firstWinRate}%→護盾+5 ${shielded.firstWinRate}%，平均 ${base.avgTurns} 回合，磚手 ${base.brickRate}%）`);
