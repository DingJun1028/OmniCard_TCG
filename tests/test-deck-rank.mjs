// 牌組排行榜深化：勝率趨勢／對手分析／一鍵挑戰（docs/DECK-ID.md）
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { deckId, makeRecord, leaderboard, deckTrend, opponentAnalysis,
  challengePlan, rankStory } from '../src/decks/deck-id.mjs';
let n = 0; const t = (fn) => { fn(); n++; };
const A = { 'courier:DC01-001': 2, 'omni:OMNI-CORE-01': 1 };
const FULL = Object.fromEntries(Array.from({ length: 15 }, (_, i) =>
  [`courier:DC01-${String(i + 1).padStart(3, '0')}`, 2])); // 30 張
const foe = { name: '奧林匹斯三神協同', counts: FULL };
const own = { name: '我的牌組', counts: A };
// 趨勢：前 10 場該牌組（對手視角）2 勝、近 10 場 8 勝 → rising +60pp
const recs = [];
for (let i = 0; i < 20; i++) recs.push(makeRecord({ own, foe, win: i < 10 ? i >= 2 : i >= 18, turn: 8 + (i % 3), at: `2026-12-${String(i + 1).padStart(2, '0')}` }));
const tr = deckTrend(recs, deckId(FULL));
t(() => assert.equal(tr.games, 20));
t(() => assert.equal(tr.recentWinRate, 0.8));
t(() => assert.equal(tr.prevWinRate, 0.2));
t(() => assert.equal(tr.delta, 60));
t(() => assert.equal(tr.label, 'rising'));
t(() => assert.equal(tr.series.length, 20));
t(() => assert.equal(tr.series.at(-1), 0.5));
t(() => assert.equal(tr.streak, -2)); // 該牌組視角近段 2 連敗
t(() => assert.equal(deckTrend(recs.slice(0, 2), deckId(FULL)).label, 'insufficient')); // <3 不下結論
t(() => assert.equal(deckTrend([], deckId(FULL)).delta, null)); // 無樣本不猜
t(() => { const b = leaderboard(recs); const row = b.find(r => r.id === deckId(FULL));
  assert.equal(row.trend, 'rising'); assert.equal(row.delta, 60); assert.equal(row.recentWinRate, 0.8); });
// 對手分析
const foe2 = { name: '鐵壁特快', counts: { 'dc01:DC01-001': 3 } };
const recs2 = [...recs,
  makeRecord({ own, foe: foe2, win: false, turn: 12 }),
  makeRecord({ own, foe: foe2, win: false, turn: 10 }),
  makeRecord({ own, foe: { name: '隨機牌組', counts: null }, win: true, turn: 6 })];
const an = opponentAnalysis(recs2);
t(() => assert.equal(an.total, 23));
t(() => assert.equal(an.distinct, 3));
t(() => assert.equal(an.mostFaced.name, '奧林匹斯三神協同'));
t(() => assert.equal(an.hardest.name, '鐵壁特快')); // ≥2 場我方勝率 0 最低
t(() => assert.equal(an.rows.find(r => r.name === '鐵壁特快').avgTurn, 11));
t(() => assert.equal(an.rows.find(r => r.name === '隨機牌組').id, null)); // 隨機只記名稱
t(() => assert.equal(opponentAnalysis([]).hardest, null));
// 一鍵挑戰計畫：完整 30 張＋ID 相符才可挑戰
t(() => { const p = challengePlan({ name: '榜首', counts: FULL, id: deckId(FULL) });
  assert.ok(p.ok); assert.equal(p.foe.id, deckId(FULL)); });
t(() => assert.equal(challengePlan({ name: 'x', counts: A }).ok, false)); // 非 30 張拒絕、不補牌
t(() => assert.equal(challengePlan({ name: 'x', counts: null }).ok, false)); // 隨機不可挑戰
t(() => assert.equal(challengePlan({ name: 'x', counts: FULL, id: 'OMNI-DK-AAAAAAAA' }).ok, false)); // ID 不符拒絕
// 機制—劇情融合 + canon
for (const trend of ['rising', 'falling', 'flat', 'insufficient']) {
  const s = rankStory({ trend });
  t(() => assert.ok(s.fused.includes('機制：') && s.fused.includes('劇情：'), trend));
  t(() => assert.ok(!/Planeswalker|犧牲/.test(s.fused + s.fusedEn), trend));
}
t(() => assert.ok(rankStory({ trend: 'rising' }).fused.includes('Core Bastion')));
// arena 接線：趨勢/分析/挑戰 UI 在懶載 deck-id.js，不進首屏、不自動上傳
const lazy = readFileSync(new URL('../arena/deck-id.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
for (const s of ['勝率趨勢', '對手牌組分析', '一鍵挑戰', 'deckTrend', 'opponentAnalysis',
  'challengeDeck', 'data-dk-challenge', 'data-dk-foe', 'goBattlefield'])
  t(() => assert.ok(lazy.includes(s), s));
t(() => assert.ok(!html.includes('data-dk-challenge'))); // 首屏不加碼
t(() => assert.ok(!lazy.includes('fetch(') && !lazy.includes('sendBeacon')));
console.log(`test-deck-rank ${n} assertions PASS`);
