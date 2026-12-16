// English Starter P1: 24 CC01 English cards + fixed 30-card starter deck.
import assert from 'node:assert';
import fs from 'node:fs';
import { ENGLISH_STARTER_CARDS, ENGLISH_STARTER_DECK, ENGLISH_STARTER_GUIDE }
  from '../src/decks/english-starter.mjs';
import { CC01_POOL } from '../src/pools/courier-commons.mjs';
import { cardEn } from '../src/i18n/en.mjs';

const CJK = /[\u4e00-\u9fff]/;
assert.equal(ENGLISH_STARTER_CARDS.length, 24);
assert.deepEqual(ENGLISH_STARTER_CARDS, CC01_POOL.map(c => c.id));
for (const id of ENGLISH_STARTER_CARDS) {
  const e = cardEn('cc01', id);
  assert.ok(e?.name && e?.text, id);
  assert.ok(!CJK.test(e.name + e.text), id);
  assert.ok(!/Planeswalker|Sacrifice/i.test(e.name + e.text), id);
}
const main = ENGLISH_STARTER_DECK.main;
const total = Object.values(main).reduce((a, b) => a + b, 0);
assert.equal(total, 30);
const byId = Object.fromEntries(CC01_POOL.map(c => [c.id, c]));
let costSum = 0;
for (const [id, n] of Object.entries(main)) {
  assert.ok(byId[id], id);
  assert.ok(n >= 1 && n <= 3, id);
  costSum += byId[id].cost * n;
}
assert.ok(costSum / total <= 1.8, 'starter curve stays low: ' + costSum / total);
assert.equal(ENGLISH_STARTER_DECK.pool, 'cc01');
assert.ok(ENGLISH_STARTER_GUIDE.length >= 5);
for (const line of ENGLISH_STARTER_GUIDE) assert.ok(!CJK.test(line), line);
assert.match(ENGLISH_STARTER_GUIDE.join(' '), /Core Bastion/);

// arena embedded sync: option, preset, cc01 mkDeck/foe/mode, lang+deck deep link
const arena = fs.readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
assert.match(arena, /value="english-starter"/);
assert.match(arena, /ALL_DECKS\.push\(\{"id": "english-starter"/);
assert.match(arena, /preset\.pool==='cc01'\?CC01_POOL/);
assert.match(arena, /preset\.pool==='cc01'\?preset:/);
assert.match(arena, /preset\.pool==='cc01'\?'omnicard':'courier'/);
assert.match(arena, /URLSearchParams\(location\.search\)\.get\('lang'\)/);
assert.match(arena, /q\.get\('deck'\)==='english-starter'/);
assert.match(arena, /'英文入門':'English Starter'/);
for (const [id, n] of Object.entries(main))
  assert.ok(arena.includes(`"${id}": ${n}`), 'arena deck sync ' + id);
console.log('test-english-starter: all assertions passed (24 cards, 30-card deck, avg cost ' +
  (costSum / total).toFixed(2) + ')');
