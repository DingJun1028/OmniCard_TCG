// 平衡真人數據匯入：白名單清洗、先後手勝率、卡牌使用、樣本判讀、不改數值
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { sanitizeMatchEvent, aggregateVoluntaryBalance, BALANCE_SAMPLE } from '../src/engine/balance-import.mjs';
import { sanitizeEvent } from '../src/affiliate/affiliate-local.mjs';
let n = 0; const t = (fn) => { fn(); n++; };
// 清洗：個資全丟、壞欄位丟棄
t(() => assert.deepEqual(
  sanitizeMatchEvent({ e: 'match_complete', win: true, first: true, cards: ['EG01-001', 'bad id!', 'EG01-001'],
    mode: 'Courier', pool: 'courier124', turn: 9, anonId: 'a', email: 'x@y.z', deck: 'OMNI-DECK-1.a', hand: [1] }),
  { e: 'match_complete', win: true, first: true, cards: ['EG01-001', 'EG01-001'], mode: 'courier', pool: 'courier124', turn: 9 }));
t(() => assert.equal(sanitizeMatchEvent({ e: 'match_complete' }), null)); // 無 win 不猜
t(() => assert.equal(sanitizeMatchEvent({ e: 'page_view', win: true }), null));
t(() => assert.deepEqual(sanitizeMatchEvent({ e: 'match_complete', win: false, turn: 999 }),
  { e: 'match_complete', win: false }));
// 聯盟匯出清洗保留平衡欄位、仍丟個資
t(() => assert.deepEqual(
  sanitizeEvent({ e: 'match_complete', ref: 'line', win: true, first: false, cards: ['DC01-005'], turn: 7, email: 'x@y.z' }),
  { e: 'match_complete', ref: 'line', win: true, first: false, cards: ['DC01-005'], turn: 7 }));
// 彙總：先後手分離、舊匯出未知不猜、卡牌局數/張數/勝率
const ev = [
  { e: 'match_complete', win: true, first: true, cards: ['A-1', 'A-1', 'B-2'], mode: 'courier', turn: 8 },
  { e: 'match_complete', win: false, first: true, cards: ['A-1'], mode: 'courier', turn: 10 },
  { e: 'match_complete', win: true, first: false, cards: ['B-2'], mode: 'omnicard', turn: 12 },
  { e: 'match_complete', win: true, cards: ['C-3'] }, // 舊版無 first
  { e: 'page_view' },
];
const agg = aggregateVoluntaryBalance([
  { voluntary: true, events: ev, summary: { anonId: 'secret' } },
  JSON.stringify({ voluntary: true, events: [{ e: 'match_complete', win: false, first: false, cards: ['A-1'], email: 'x@y.z' }] }),
  { voluntary: false, events: ev }, 'not json', { events: ev },
]);
t(() => assert.deepEqual(agg.files, { accepted: 2, rejected: 3, total: 5 }));
t(() => assert.equal(agg.matches, 5) && assert.equal(agg.playerWinRate, 60));
t(() => assert.deepEqual(agg.asFirst, { matches: 2, wins: 1, winRate: 50 }));
t(() => assert.deepEqual(agg.asSecond, { matches: 2, wins: 1, winRate: 50 }));
t(() => assert.equal(agg.firstUnknown, 1) && assert.equal(agg.firstKnown, 4));
t(() => assert.equal(agg.firstPlayerWinRate, 50)); // 先手方勝：先手勝1＋後手敗1 /4
t(() => assert.equal(agg.avgTurns, 10));
t(() => assert.equal(agg.byMode.courier.winRate, 50) && assert.equal(agg.byMode.omnicard.matches, 1));
const a1 = agg.cards.find((c) => c.id === 'A-1');
t(() => assert.deepEqual([a1.matches, a1.copies, a1.wins, a1.winRate, a1.playRate], [3, 4, 1, 33.3, 60]));
t(() => assert.equal(agg.cards[0].id, 'A-1')); // 依出現局數排序
t(() => assert.ok(!JSON.stringify(agg).includes('secret') && !JSON.stringify(agg).includes('x@y.z')));
t(() => assert.equal(agg.valuesChanged, false) && assert.equal(agg.autoUpload, false) && assert.equal(agg.personalData, false));
t(() => assert.equal(agg.sample, 'insufficient') && agg.assessment.includes('不足判讀'));
// 樣本判讀門檻：30 初步、100 可行動；>52% 只建議不調值
const mk = (count, firstWins) => ({ voluntary: true, events: Array.from({ length: count },
  (_, i) => ({ e: 'match_complete', win: i < firstWins, first: true })) });
t(() => assert.equal(aggregateVoluntaryBalance([mk(BALANCE_SAMPLE.preliminary, 15)]).sample, 'preliminary'));
const big = aggregateVoluntaryBalance([mk(100, 60)]);
t(() => assert.equal(big.sample, 'actionable') && big.firstPlayerWinRate === 60 && big.assessment.includes('後手護盾+2'));
t(() => assert.ok(aggregateVoluntaryBalance([mk(100, 50)]).assessment.includes('不調先後手補償')));
t(() => assert.ok(aggregateVoluntaryBalance([mk(100, 40)]).assessment.includes('低於目標')));
// arena 接入＋追蹤欄位＋不上傳
const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const mirror = readFileSync(new URL('../arena/balance-import.js', import.meta.url), 'utf8');
for (const x of ['balance-import.js', 'OmniBalanceImport', 'data-balance-import', 'data-balance-export',
  'data-balance-aggregate', 'aggregateVoluntaryBalance', 'playedCards', "first:true"])
  t(() => assert.ok(html.includes(x), `arena missing ${x}`));
t(() => assert.ok(!mirror.includes('fetch(') && !mirror.includes('sendBeacon') && !mirror.includes('XMLHttpRequest')));
const docs = readFileSync(new URL('../docs/BALANCE-IMPORT.md', import.meta.url), 'utf8');
t(() => assert.ok(docs.includes('不自動上傳') && docs.includes('不改任何數值')));
console.log(`test-balance-import ${n}/${n} PASS`);
