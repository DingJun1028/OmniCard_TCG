import assert from 'node:assert';
import fs from 'node:fs';
import { buildCatalog, addCard, removeCard, validateCounts, deckStats, filterCards, encodeDeckCode, decodeDeckCode, capFor } from '../src/decks/deck-builder.mjs';

let n = 0; const t = (f) => { f(); n++; };
// 以 arena 內嵌卡池為目錄來源（與 UI 同資料）
const html = fs.readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const poolOf = (name) => JSON.parse(html.match(new RegExp(`const ${name}=(\\[.*?\\]);`, 's'))[1]);
const catalog = buildCatalog([
  { pool: 'courier124', cards: poolOf('COURIER124_POOL') },
  { pool: 'omnicard68', cards: poolOf('OMNI68_POOL') },
]);
t(() => assert.equal(catalog.size, 181)); // 192 − 覺醒 11（獨立覺醒區）
t(() => assert.ok(catalog.has('courier:DC01-001') && catalog.has('omni:DC01-001'))); // 同號不碰撞
t(() => assert.equal(capFor(catalog.get('omni:OMNI-CORE-01')), 1)); // legendary 上限 1
t(() => assert.equal(capFor(catalog.get('courier:DC01-001')), 3));

let counts = {};
t(() => { const r = addCard(counts, 'omni:OMNI-CORE-01', catalog); assert.ok(r.ok); counts = r.counts; });
t(() => assert.equal(addCard(counts, 'omni:OMNI-CORE-01', catalog).ok, false)); // 傳說第 2 張擋下
t(() => assert.equal(addCard(counts, 'cc01:CC01-001', catalog).ok, false)); // 非 Standard 池未知
t(() => { for (let i = 0; i < 3; i++) counts = addCard(counts, 'courier:DC01-001', catalog).counts; assert.equal(counts['courier:DC01-001'], 3); });
t(() => assert.equal(addCard(counts, 'courier:DC01-001', catalog).ok, false)); // 同名上限 3
t(() => { counts = removeCard(counts, 'courier:DC01-001').counts; assert.equal(counts['courier:DC01-001'], 2); });

// 組滿合法 30 張
const legal = {};
for (const gid of catalog.keys()) {
  let r;
  while ((r = addCard(legal, gid, catalog)).ok) Object.assign(legal, r.counts);
  if (Object.values(legal).reduce((s, x) => s + x, 0) >= 30) break;
}
t(() => assert.equal(validateCounts(legal, catalog).ok, true));
t(() => assert.equal(validateCounts({ 'courier:DC01-001': 3 }, catalog).ok, false)); // 未滿 30
t(() => assert.ok(validateCounts({ 'dc01:DC01-001': 30 }, catalog).errors.length > 0)); // 未知/非合法

const stats = deckStats(legal, catalog);
t(() => assert.equal(stats.total, 30));
t(() => assert.equal(stats.curve.reduce((s, x) => s + x, 0), 30));
t(() => assert.ok(stats.avgCost > 0));

t(() => assert.ok(filterCards(catalog, { q: '荷米斯' }).length > 0));
t(() => assert.ok(filterCards(catalog, { pool: 'omnicard68' }).every((c) => c.pool === 'omnicard68')));
t(() => assert.ok(filterCards(catalog, { maxCost: 1 }).every((c) => c.cost <= 1)));

const code = encodeDeckCode('測試牌組', legal);
t(() => assert.ok(code.startsWith('OMNI-DECK-1.')));
t(() => assert.deepEqual(decodeDeckCode(code), { name: '測試牌組', counts: legal }));
t(() => assert.throws(() => decodeDeckCode('hello')));
t(() => assert.throws(() => decodeDeckCode('OMNI-DECK-1.!!!')));
t(() => assert.throws(() => decodeDeckCode(encodeDeckCode('x', { 'courier:DC01-001': 3, 'omni:DC01-001': 3, 'courier:DC01-002': 3, 'courier:DC01-003': 3, 'courier:DC01-004': 3, 'courier:DC01-006': 3, 'courier:DC01-007': 3, 'courier:DC01-008': 3, 'courier:DC01-009': 3, 'courier:DC01-010': 3, 'courier:DC01-011': 3 })))); // 33 張

// arena UI 接線
for (const s of ['panel-builder', 'renderBuilder', 'builderAdd', 'omnicard.decks.v1', 'OMNI-DECK-1.', 'customDeckCards']) {
  t(() => assert.ok(html.includes(s), `arena missing ${s}`));
}
console.log(`test-deck-builder ${n}/${n} PASS`);
