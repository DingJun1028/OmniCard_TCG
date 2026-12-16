import assert from 'node:assert';
import fs from 'node:fs';
import { buildCatalog, addCard, removeCard, validateCounts, deckStats, filterCards, encodeDeckCode, decodeDeckCode, capFor, KEYWORDS, copyPrecon, previewDeckCode } from '../src/decks/deck-builder.mjs';
import { OFFICIAL_STARTERS } from '../src/decks/starter-decks.mjs';
import { COURIER124_DECKS } from '../src/decks/courier124-decks.mjs';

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

// 官方入門 3 套：Standard 合法、30 張、平均費用入門曲線
t(() => assert.equal(OFFICIAL_STARTERS.length, 3));
for (const d of OFFICIAL_STARTERS) {
  t(() => assert.equal(validateCounts(d.main, catalog).ok, true, d.id));
  t(() => { const st = deckStats(d.main, catalog); assert.equal(st.total, 30); assert.ok(st.avgCost >= 2 && st.avgCost <= 3.2, d.id + ' avg ' + st.avgCost); });
  t(() => assert.ok(Object.values(d.main).every((n) => n <= 2), d.id + ' 同名≤2'));
}
// 預組複製：124 預組裸卡號轉 courier: 全域 ID 且合法
for (const d of COURIER124_DECKS) {
  const c = copyPrecon(d);
  t(() => assert.equal(validateCounts(c.counts, catalog).ok, true, d.id));
  t(() => assert.ok(Object.keys(c.counts).every((g) => g.startsWith('courier:'))));
}
// 匯入預覽：合法 / 缺卡 / 非法超上限 / 未滿 30 / 損毀碼，皆不拋錯
t(() => { const pv = previewDeckCode(code, catalog); assert.ok(pv.ok); assert.equal(pv.total, 30); assert.deepEqual(pv.known, legal); });
t(() => { const pv = previewDeckCode(encodeDeckCode('缺卡', { 'courier:NOPE-999': 3, ...legal }), catalog);
  assert.equal(pv.ok, false); assert.deepEqual(pv.missing, ['courier:NOPE-999']); });
t(() => { const pv = previewDeckCode(encodeDeckCode('超限', { 'omni:OMNI-CORE-01': 2 }), catalog);
  assert.equal(pv.ok, false); assert.ok(pv.illegal.some((e) => e.includes('上限'))); });
t(() => { const pv = previewDeckCode(encodeDeckCode('未滿', { 'courier:DC01-001': 3 }), catalog);
  assert.equal(pv.ok, false); assert.ok(pv.illegal.some((e) => e.includes('30'))); });
t(() => { const pv = previewDeckCode('hello', catalog); assert.equal(pv.ok, false); assert.ok(pv.illegal.length > 0); });
// 關鍵字篩選
t(() => assert.ok(KEYWORDS.includes('速攻') && KEYWORDS.includes('嘲諷')));
t(() => { const r = filterCards(catalog, { keyword: '速攻' });
  assert.ok(r.length > 0 && r.every((c) => String(c.kw || '').includes('速攻'))); });
t(() => assert.ok(filterCards(catalog, { keyword: '嘲諷', pool: 'omnicard68' }).every((c) => c.pool === 'omnicard68')));

// arena UI 接線
for (const s of ['panel-builder', 'renderBuilder', 'builderAdd', 'omnicard.decks.v1', 'OMNI-DECK-1.', 'customDeckCards', 'bstarter', 'builderCopySource', 'bpreview', 'builderConfirmImport', 'bkw', 'starter-courier-express', 'starter-omni-core']) {
  t(() => assert.ok(html.includes(s), `arena missing ${s}`));
}
console.log(`test-deck-builder ${n}/${n} PASS`);
