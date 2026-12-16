import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { createStore, parseSlot, migrateData, MIGRATIONS, BARE_KEYS } = require('../arena/save-store.js');
let n = 0; const t = (f) => { f(); n++; };
const mem = () => { const m = new Map(); return { getItem: (k) => m.has(k) ? m.get(k) : null,
  setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m }; };

/* 遷移鏈定義完整：0→1→2 連續 */
t(() => { assert.deepEqual(MIGRATIONS.map((m) => [m.from, m.to]), [[0, 1], [1, 2]]);
  assert.deepEqual(migrateData({ a: 1 }, 0).steps, ['0→1', '1→2']);
  assert.deepEqual(migrateData({ a: 1 }, 2).steps, []); });
/* v0 裸 JSON 與 v1 信封皆遷移至 v2 且資料不失 */
t(() => { const s = mem(), st = createStore(s);
  s.setItem('omnicard.rpg.v1', JSON.stringify({ version: 1, xp: 42 }));
  assert.equal(st.load('omnicard.rpg.v1').xp, 42);
  const env = JSON.parse(s.getItem('omnicard.rpg.v1'));
  assert.equal(env.schemaVersion, 2); assert.ok(env.checksum); });
t(() => { const s = mem(), st = createStore(s);
  s.setItem('omnicard.rpg.v1', JSON.stringify({ schemaVersion: 1, data: { version: 1, xp: 9 } }));
  assert.equal(st.load('omnicard.rpg.v1').xp, 9);
  assert.equal(JSON.parse(s.getItem('omnicard.rpg.v1')).schemaVersion, 2); });
/* 未來版本：只讀回資料、save 拒絕降級覆寫、原檔不動 */
t(() => { const s = mem(), st = createStore(s);
  const future = JSON.stringify({ schemaVersion: 99, data: { version: 9, xp: 1 } });
  s.setItem('omnicard.rpg.v1', future);
  assert.equal(parseSlot(future).future, true);
  assert.equal(st.load('omnicard.rpg.v1').version, 9);
  assert.equal(st.save('omnicard.rpg.v1', { version: 1 }), false);
  assert.equal(s.getItem('omnicard.rpg.v1'), future);
  assert.equal(st.diagnose('omnicard.rpg.v1').status, 'future'); });
/* 雙槽皆損毀：回 null 並隔離原樣至 .corrupt，不靜默丟棄 */
t(() => { const s = mem(), st = createStore(s);
  s.setItem('omnicard.campaign.v1', 'broken{');
  s.setItem('omnicard.campaign.v1.bak', 'also broken{');
  assert.equal(st.load('omnicard.campaign.v1'), null);
  assert.equal(s.getItem('omnicard.campaign.v1.corrupt'), 'broken{');
  assert.equal(s.getItem('omnicard.campaign.v1.bak.corrupt'), 'also broken{');
  const d = st.diagnose('omnicard.campaign.v1');
  assert.equal(d.status, 'corrupt'); assert.equal(d.quarantined, true); });
/* 主槽損毀、備槽完好：diagnose 報 recovered-from-bak，load 修復主槽 */
t(() => { const s = mem(), st = createStore(s);
  st.save('omnicard.collection.v1', { version: 1, owned: { a: 1 } });
  st.save('omnicard.collection.v1', { version: 1, owned: { a: 1, b: 1 } });
  s.setItem('omnicard.collection.v1', '{"schemaVersion":2,"checksum":"deadbeef","data":{}}');
  assert.equal(st.diagnose('omnicard.collection.v1').status, 'recovered-from-bak');
  assert.deepEqual(st.load('omnicard.collection.v1').owned, { a: 1 });
  assert.equal(st.diagnose('omnicard.collection.v1').status, 'ok'); });
/* 匯出包 v2 附 checksum；竄改即拒；validateBundle dry-run 不寫入 */
t(() => { const a = mem(), sa = createStore(a);
  sa.save('omnicard.campaign.v1', { version: 1, stars: { x: 3 } });
  const text = sa.exportAll(), bundle = JSON.parse(text);
  assert.equal(bundle.version, 2); assert.ok(bundle.checksum);
  const b = mem(), sb = createStore(b);
  const preview = sb.validateBundle(text);
  assert.equal(preview.entries, 1); assert.equal(b._m.size, 0);
  assert.throws(() => sb.importAll(text.replace('"x": 3', '"x": 99')), /校驗失敗/);
  assert.equal(b._m.size, 0);
  assert.equal(sb.importAll(text), 1);
  assert.equal(sb.load('omnicard.campaign.v1').stars.x, 3); });
/* 舊版 v1 匯出包（無 checksum）仍可匯入 */
t(() => { const sb = createStore(mem());
  const v1 = JSON.stringify({ format: 'omnicard-save-bundle', version: 1,
    entries: { 'omnicard.campaign.v1': { version: 1, stars: { y: 2 } } }, raw: { 'omnicard.lang': 'en' } });
  assert.equal(sb.validateBundle(v1).version, 1);
  assert.equal(sb.importAll(v1), 1);
  assert.equal(sb.load('omnicard.campaign.v1').stars.y, 2); });
/* 裸鍵：匯出不遷移原檔、匯入寫裸 JSON，裸讀取器直接可讀 */
t(() => { assert.ok(BARE_KEYS.includes('omnicard.spirit.v1'));
  const a = mem(), sa = createStore(a);
  a.setItem('omnicard.spirit.v1', JSON.stringify({ version: 1, level: 5 }));
  const text = sa.exportAll();
  assert.equal(JSON.parse(a.getItem('omnicard.spirit.v1')).level, 5);
  assert.equal(JSON.parse(a.getItem('omnicard.spirit.v1')).schemaVersion, undefined);
  const b = mem(), sb = createStore(b);
  b.setItem('omnicard.spirit.v1', JSON.stringify({ version: 1, level: 1 }));
  assert.equal(sb.importAll(text), 1);
  assert.equal(JSON.parse(b.getItem('omnicard.spirit.v1')).level, 5);
  assert.equal(JSON.parse(b.getItem('omnicard.spirit.v1.bak')).level, 1); });
/* 匯入原子性：後段失敗（raw 不合法）全數回滾，含原本不存在的鍵被移除 */
t(() => { const s = mem(), st = createStore(s);
  st.save('omnicard.campaign.v1', { version: 1, stars: { keep: 1 } });
  const bad = JSON.stringify({ format: 'omnicard-save-bundle', version: 1,
    entries: { 'omnicard.campaign.v1': { version: 1, stars: { keep: 9 } },
               'omnicard.rpg.v1': { version: 1, xp: 99 } },
    raw: { 'omnicard.lang': 'x'.repeat(65) } });
  assert.throws(() => st.importAll(bad));
  assert.equal(st.load('omnicard.campaign.v1').stars.keep, 1);
  assert.equal(s.getItem('omnicard.rpg.v1'), null); });
/* 寫入中途失敗（storage 拋錯）亦回滾 */
t(() => { const base = mem(); let failAt = null;
  const flaky = { getItem: base.getItem, removeItem: base.removeItem,
    setItem: (k, v) => { if (k === failAt) throw new Error('quota'); base.setItem(k, v); } };
  const st = createStore(flaky);
  st.save('omnicard.campaign.v1', { version: 1, stars: { keep: 1 } });
  failAt = 'omnicard.rpg.v1';
  const bundle = JSON.stringify({ format: 'omnicard-save-bundle', version: 1,
    entries: { 'omnicard.campaign.v1': { version: 1, stars: { keep: 9 } },
               'omnicard.rpg.v1': { version: 1, xp: 1 } } });
  assert.throws(() => st.importAll(bundle));
  failAt = null;
  assert.equal(st.load('omnicard.campaign.v1').stars.keep, 1); });
/* diagnoseAll 涵蓋全部 DATA_KEYS，空存檔報 empty */
t(() => { const st = createStore(mem());
  const all = st.diagnoseAll();
  assert.equal(all.length, st.DATA_KEYS.length);
  assert.ok(all.every((d) => d.status === 'empty')); });
/* drill 演練全過且不碰真實存檔 */
t(() => { const s = mem(), st = createStore(s);
  st.save('omnicard.campaign.v1', { version: 1, stars: { real: 1 } });
  const before = s.getItem('omnicard.campaign.v1');
  const r = st.drill();
  assert.equal(r.pass, r.total, JSON.stringify(r.results));
  assert.ok(r.total >= 8);
  assert.equal(s.getItem('omnicard.campaign.v1'), before); });
/* arena 接線：演練按鈕＋匯入預覽驗證 */
t(() => { const idx = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
  assert.ok(idx.includes('saveDrill()') && idx.includes('OmniSave.drill()'));
  assert.ok(idx.includes('OmniSave.validateBundle(t)')); });
console.log(`test-save-migration ${n}/${n} PASS`);
