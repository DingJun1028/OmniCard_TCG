import assert from 'node:assert';
import { readFileSync, existsSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { createStore, parseSlot } = require('../arena/save-store.js');
let n = 0; const t = (f) => { f(); n++; };
const mem = () => { const m = new Map(); return { getItem: (k) => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), _m: m }; };

t(() => { const s = mem(), st = createStore(s); st.save('omnicard.campaign.v1', { version: 1, cleared: ['a'] });
  const env = JSON.parse(s.getItem('omnicard.campaign.v1'));
  assert.equal(env.schemaVersion, 2); assert.ok(env.checksum && env.savedAt);
  assert.deepEqual(st.load('omnicard.campaign.v1'), { version: 1, cleared: ['a'] }); });
t(() => { const s = mem(), st = createStore(s); /* 舊版裸 JSON 自動遷移 */
  s.setItem('omnicard.rpg.v1', JSON.stringify({ version: 1, xp: 42 }));
  assert.equal(st.load('omnicard.rpg.v1').xp, 42);
  assert.equal(JSON.parse(s.getItem('omnicard.rpg.v1')).schemaVersion, 2); });
t(() => { const s = mem(), st = createStore(s); /* 主槽損毀回退備槽 */
  st.save('omnicard.collection.v1', { version: 1, owned: { a: 1 } });
  st.save('omnicard.collection.v1', { version: 1, owned: { a: 1, b: 1 } });
  s.setItem('omnicard.collection.v1', '{"schemaVersion":2,"checksum":"deadbeef","data":{}}');
  assert.deepEqual(st.load('omnicard.collection.v1').owned, { a: 1 }); });
t(() => { const a = mem(), b = mem(), sa = createStore(a), sb = createStore(b); /* 跨 origin 匯出入 */
  sa.save('omnicard.campaign.v1', { version: 1, cleared: ['x'], stars: { x: 3 } });
  a.setItem('omnicard.lang', 'en');
  assert.equal(sb.importAll(sa.exportAll()), 1);
  assert.equal(sb.load('omnicard.campaign.v1').stars.x, 3); assert.equal(b.getItem('omnicard.lang'), 'en'); });
t(() => { const st = createStore(mem());
  assert.throws(() => st.importAll('x'.repeat(2000001)));
  assert.throws(() => st.importAll(JSON.stringify({ format: 'omnicard-save-bundle', version: 1, entries: { 'evil.key': {} } })));
  assert.throws(() => st.importAll('{"format":"omnicard-save-bundle","version":1,"entries":{"__proto__":{}}}')); });
t(() => assert.equal(parseSlot('not json'), null));
t(() => { const wf = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
  assert.ok(wf.includes('node tools/ci-gate.mjs') && wf.includes('package-itchio') && wf.includes('upload-artifact')); });
t(() => { const idx = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
  assert.ok(idx.includes('save-store.js') && idx.includes('saveExport()') && idx.includes('OmniSave.load(COLL_KEY)')); });
t(() => { const out = join(mkdtempSync(join(tmpdir(), 'omni-pack-')), 'x.zip');
  const r = spawnSync(process.execPath, ['tools/package-itchio.mjs', '--out', out], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr); assert.ok(existsSync(out) && r.stdout.includes('sha256='));
  const v = spawnSync(process.execPath, ['tools/package-itchio.mjs', '--verify', out], { encoding: 'utf8' });
  assert.equal(v.status, 0, v.stderr); });
console.log(`test-ci-save-pack ${n}/${n} PASS`);
