// ShuffleKit CLI/API 測試：node tests/test-shufflekit.mjs
import assert from 'node:assert';
import { mkdtempSync, writeFileSync, readFileSync} from 'node:fs';
import { tmpdir} from 'node:os';
import { join} from 'node:path';
import { parseCsv, toCsv, validateCards, renderChecklist, createApiServer, SPEC} from '../tools/shufflekit/shufflekit.mjs';

const csv = '\uFEFFCard_ID,Card_Name,Card_Type,Subtype,Faction,Mana_Cost,Attack,Health,Rarity,Theme_Style,Keywords,Rules_Text,Flavor_Text\r\n' +
'DC01-001,標準特派·荷米斯,隨從,神使,光輝陣營,3,3,3,SSR,Platinum_Teal,,"進場時，封緘 1。",風味\r\n' +
'DC01-099,測試法術,戰術法術,,光輝陣營,2,,,R,Urban_Green,—,抽一張牌。,\r\n';
const cards = parseCsv(csv);
assert.equal(cards.length, 2);
assert.equal(cards[0].Rules_Text, '進場時，封緘 1。');
assert.equal(cards[1].Attack, '');

const out = toCsv(cards);
assert.ok(out.startsWith('\uFEFF'), 'export 須 UTF-8 BOM');
assert.deepEqual(parseCsv(out), cards, 'CSV roundtrip');
assert.ok(toCsv(cards, { withArtwork: true}).split('\r\n')[0].endsWith(',Artwork'));

const v = validateCards(cards);
assert.equal(v.ok, true, v.errors.join(';'));
assert.ok(v.warnings.some((w) => w.includes('Artwork')));
assert.equal(validateCards([...cards, cards[0]]).ok, false, '重複 ID 須報錯');
assert.equal(validateCards([{...cards[0], Theme_Style: 'Nope'}]).ok, false, '未知主題須報錯');
assert.equal(Object.keys(SPEC.themes).length, 9);
assert.equal(SPEC.sections.reduce((s, x) => s + x.heightPct, 0), 100);
assert.equal(SPEC.export.paper, '350gsm black-core', '紙材定版 350gsm 黑芯');
assert.deepEqual(SPEC.export.frameBreakRarities, ['legendary', 'mythic', 'cosmic'], '破框限傳說以上');

const list = renderChecklist(cards).join('\n');
assert.match(list, /750×1050/);
assert.match(list, /678×978/);
assert.match(list, /350gsm 黑芯/);
assert.match(list, /空值隱藏：1 張/);

// API smoke
const dir = mkdtempSync(join(tmpdir(), 'shufflekit-'));
const store = join(dir, 'cards.json');
writeFileSync(store, JSON.stringify(cards));
const server = createApiServer(store);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
try {
assert.equal((await (await fetch(`${base}/health`)).json()).total, 2);
assert.equal((await (await fetch(`${base}/cards?rarity=SSR`)).json()).length, 1);
assert.equal((await fetch(`${base}/cards/DC01-001`)).status, 200);
assert.equal((await fetch(`${base}/cards/NOPE`)).status, 404);
const created = await fetch(`${base}/cards`, { method: 'POST', headers: { 'Content-Type': 'application/json'},
body: JSON.stringify({...cards[1], Card_ID: 'DC01-100', Card_Name: '新卡'})});
assert.equal(created.status, 201);
const dup = await fetch(`${base}/cards`, { method: 'POST', body: JSON.stringify(cards[0])});
assert.equal(dup.status, 409);
const patched = await (await fetch(`${base}/cards/DC01-100`, { method: 'PATCH', body: JSON.stringify({ Mana_Cost: '4'})})).json();
assert.equal(patched.Mana_Cost, '4');
const csvBytes = new Uint8Array(await (await fetch(`${base}/export.csv`)).arrayBuffer());
  assert.deepEqual([...csvBytes.slice(0, 3)], [0xef, 0xbb, 0xbf], 'export.csv BOM');
assert.equal((await fetch(`${base}/cards/DC01-100`, { method: 'DELETE'})).status, 200);
assert.equal(JSON.parse(readFileSync(store, 'utf8')).length, 2, 'API 變更須落盤');
} finally { server.close();}

console.log('test-shufflekit: all passed');
