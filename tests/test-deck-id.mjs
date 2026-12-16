// 牌組 ID：穩定雜湊／自組 8 槽／對手記錄／排行榜／一鍵分享（docs/DECK-ID.md）
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { deckId, isDeckId, normalizeSlots, setSlot, makeRecord, appendRecord,
  leaderboard, opponentHistory, shareText, MAX_SLOTS } from '../src/decks/deck-id.mjs';
let n = 0; const t = (fn) => { fn(); n++; };
const A = { 'courier:DC01-001': 2, 'omni:OMNI-CORE-01': 1 };
t(() => assert.ok(isDeckId(deckId(A))));
t(() => assert.equal(deckId(A), deckId({ 'omni:OMNI-CORE-01': 1, 'courier:DC01-001': 2 }))); // 順序無關
t(() => assert.notEqual(deckId(A), deckId({ ...A, 'courier:DC01-001': 3 }))); // 張數不同 ID 不同
t(() => assert.notEqual(deckId(A), deckId(A, 'legacy'))); // 賽制不同 ID 不同
t(() => assert.equal(deckId({}), null));
t(() => assert.equal(MAX_SLOTS, 8));
t(() => { const s = normalizeSlots({ 甲: A, 乙: { 'dc01:DC01-001': 3 } }); // 舊 slots 物件遷移
  assert.equal(s.length, 8); assert.equal(s[0].name, '甲'); assert.ok(isDeckId(s[0].id)); assert.equal(s[2], null); });
t(() => { const r = setSlot([], 7, '第八套', A); assert.ok(r.ok); assert.equal(r.slots[7].id, deckId(A)); });
t(() => assert.equal(setSlot([], 8, 'x', A).ok, false)); // 第 9 槽拒絕
t(() => { const r = setSlot(normalizeSlots([ { name: 'a', counts: A } ]), 0, '', null);
  assert.equal(r.slots[0], null); }); // 清空槽
const recs = appendRecord([], makeRecord({ own: { name: '我的牌組', counts: A },
  foe: { name: '奧林匹斯三神協同', counts: { 'dc01:DC01-001': 2 } }, win: true, turn: 9 }));
t(() => assert.equal(recs[0].own.id, deckId(A)));
t(() => assert.ok(isDeckId(recs[0].foe.id)));
t(() => { const r2 = appendRecord(recs, makeRecord({ own: { name: '我的牌組', counts: A },
  foe: { name: '隨機牌組', counts: null }, win: false }));
  const board = leaderboard(r2);
  assert.equal(board.length, 2); // 隨機牌組無 ID 不入榜
  assert.equal(board[0].id, deckId(A)); // 自己 1 勝/2 場勝率 50% 居首
  assert.equal(board[0].games, 2); assert.equal(board[1].id, recs[0].foe.id); });
t(() => { const h = opponentHistory(recs); assert.equal(h[0].name, '奧林匹斯三神協同'); assert.equal(h[0].win, true); });
t(() => { const txt = shareText({ name: '我的牌組', counts: A, code: 'OMNI-DECK-1.x', url: 'https://example/?deck=y' });
  assert.ok(txt.includes(deckId(A)) && txt.includes('OMNI-DECK-1.x')); });
// arena 接線：懶載 deck-id.js、deckMeta、8 槽 UI、排行榜/對手/分享
const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const lazy = readFileSync(new URL('../arena/deck-id.js', import.meta.url), 'utf8');
for (const s of ['deckidbox', 'deckMeta', "sc.src='deck-id.js'"]) t(() => assert.ok(html.includes(s), s));
for (const s of ['自組 8 套牌組', '排行榜牌組', '對手牌組記錄', '一鍵分享', 'navigator.share',
  'omnicard.deckslots.v2', 'omnicard.deckrecords.v1', 'OMNI-DK-']) t(() => assert.ok(lazy.includes(s), s));
t(() => assert.ok(!lazy.includes('fetch(') && !lazy.includes('sendBeacon'))); // 不自動上傳
console.log(`test-deck-id ${n} assertions PASS`);
