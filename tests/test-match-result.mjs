// 對局結算深化：勝負原因／關鍵回合／牌組表現與劇情融合
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { analyzeMatchResult, reasonOf, keyTurns, deckPerformance, RESULT_REASONS }
  from '../src/engine/match-result.mjs';
let n = 0; const t = (fn) => { fn(); n++; };
t(() => assert.equal(Object.keys(RESULT_REASONS).length, 5));
t(() => assert.equal(reasonOf({ win: true, ehp: 0, php: 12 }), 'bastion-break'));
t(() => assert.equal(reasonOf({ win: false, php: -2, ehp: 9 }), 'bastion-fallen'));
t(() => assert.equal(reasonOf({ win: true, ehp: 4, eDeckLeft: 0 }), 'enemy-deck-out'));
t(() => assert.equal(reasonOf({ win: false, php: 3, pDeckLeft: 0 }), 'deck-out'));
t(() => assert.equal(reasonOf({ win: true, ehp: 4, php: 20 }), 'unknown'));
t(() => assert.equal(reasonOf({}), 'unknown'));
// 關鍵回合：首傷／最大擺盪／逆轉
const steps = [
  { turn: 1, php: 30, ehp: 30 }, { turn: 2, php: 30, ehp: 26 },
  { turn: 4, php: 14, ehp: 26 }, { turn: 7, php: 14, ehp: 8 },
  { turn: 8, php: 14, ehp: 0 },
];
const k = keyTurns(steps);
t(() => assert.equal(k.steps, 5));
t(() => assert.equal(k.firstBlood.turn, 2));
t(() => assert.equal(k.firstBlood.side, 'enemy'));
t(() => assert.equal(k.biggestSwing.turn, 7));
t(() => assert.equal(k.biggestSwing.swing, 18));
t(() => assert.equal(k.maxDeficit, 12));
t(() => assert.equal(k.comeback, true));
t(() => assert.equal(k.lethal.turn, 8));
const k0 = keyTurns([]);
t(() => assert.equal(k0.steps, 0));
t(() => assert.equal(k0.biggestSwing, null));
t(() => assert.equal(keyTurns(null).comeback, false));
t(() => assert.equal(keyTurns([{ turn: 1, php: 30, ehp: 30 }]).biggestSwing, null));
// 牌組表現
const catalog = new Map([
  ['A', { id: 'A', name: '甲', cost: 2, type: '單位', kw: '速攻', text: '封緘對手手牌' }],
  ['B', { id: 'B', name: '乙', cost: 4, type: '法術', kw: '', text: '奉獻：抽 1 張牌' }],
]);
const d = deckPerformance(['A', 'A', 'B', 'NOPE'], catalog);
t(() => assert.equal(d.played, 4));
t(() => assert.equal(d.distinct, 3));
t(() => assert.equal(d.unknown, 1));
t(() => assert.equal(d.avgCost, 2.67));
t(() => assert.equal(d.playedShare, 13.3));
t(() => assert.ok(d.mechanisms.some((m) => m.id === 'seal' && m.count === 2)));
t(() => assert.ok(d.mechanisms.some((m) => m.id === 'devotion' && m.count === 1)));
t(() => assert.equal(deckPerformance([]).played, 0));
t(() => assert.equal(deckPerformance([]).avgCost, null));
// 完整判讀：逆轉勝
const win = analyzeMatchResult({ win: true, turn: 8, php: 14, ehp: 0, steps,
  playedCards: ['A', 'B'], catalog });
t(() => assert.equal(win.outcome, 'win'));
t(() => assert.equal(win.reason, 'bastion-break'));
t(() => assert.equal(win.pace, 'mid'));
t(() => assert.equal(win.margin, 14));
t(() => assert.ok(win.suggestions.some((s) => s.id === 'comeback')));
t(() => assert.ok(win.storyZh.includes('JunAiKey') && win.storyZh.includes('Core Bastion')));
t(() => assert.ok(win.storyZh.includes('封緘') && win.storyZh.includes('奉獻')));
t(() => assert.ok(win.storyEn.includes('Seal') && win.storyEn.includes('Devotion')));
t(() => assert.equal(win.valuesChanged, false));
// 敗因建議：空抽／早期／卡手
const deckOut = analyzeMatchResult({ win: false, turn: 14, php: 6, ehp: 18, pDeckLeft: 0,
  playedCards: ['A'], catalog });
t(() => assert.equal(deckOut.reason, 'deck-out'));
t(() => assert.equal(deckOut.pace, 'long'));
t(() => assert.ok(deckOut.suggestions.some((s) => s.id === 'deck-out')));
t(() => assert.ok(deckOut.suggestions.some((s) => s.id === 'low-played')));
t(() => assert.ok(deckOut.suggestions.some((s) => s.id === 'no-replay')));
const early = analyzeMatchResult({ win: false, turn: 5, php: 0, ehp: 24 });
t(() => assert.equal(early.pace, 'fast'));
t(() => assert.ok(early.suggestions.some((s) => s.id === 'early-loss')));
const close = analyzeMatchResult({ win: true, turn: 9, php: 4, ehp: 0 });
t(() => assert.equal(close.close, true));
t(() => assert.ok(close.suggestions.some((s) => s.id === 'close')));
// arena 同步與懶載鏈
const arena = readFileSync(new URL('../arena/match-result.js', import.meta.url), 'utf8');
const curve = readFileSync(new URL('../arena/deck-curve.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
t(() => assert.ok(arena.includes('OmniMatchResult') && arena.includes('matchresultbox')));
t(() => assert.ok(arena.includes('封緘') && arena.includes('奉獻') && arena.includes('Core Bastion')));
t(() => assert.ok(!arena.includes('Planeswalker') && !arena.includes('犧牲')));
t(() => assert.ok(curve.includes("match-result.js")));
t(() => assert.ok(!html.includes('match-result.js'))); // 不進首屏 eager
console.log(`test-match-result ${n} assertions PASS`);
