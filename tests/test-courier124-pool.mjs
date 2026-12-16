// 維度信使 124 全池加入競技場可玩選單 (2026-12-14)
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { COURIER124_POOL } from '../src/pools/courier124.mjs';
import { cardEn, courier124Source } from '../src/i18n/en.mjs';

assert.equal(COURIER124_POOL.length, 124);
assert.equal(new Set(COURIER124_POOL.map(c => c.id)).size, 124);
for (const c of COURIER124_POOL) {
  assert.ok(c.name && c.type && c.text, c.id);
  assert.ok(Number.isFinite(c.cost) && Number.isFinite(c.atk) && Number.isFinite(c.hp), c.id);
  assert.equal(c._pool, courier124Source(c.id), c.id);
  assert.ok(cardEn(c._pool, c.id)?.name, `${c._pool}:${c.id} English face`);
  // 正典 0 違規（DC01-030 已定版「奉獻」，英譯 Devote）
  assert.ok(!/主將|犧牲|鵬洛客/.test(c.name + c.text), `canon ${c.id}`);
}
// 雙神合體／戰場環境在競技場分別以單位／環境結算
assert.equal(COURIER124_POOL.filter(c => c.type === '雙神合體').length, 6);
assert.equal(COURIER124_POOL.filter(c => c.type === '戰場環境').length, 10);
// 裝備修正值欄位齊全
for (const c of COURIER124_POOL.filter(c => ['專屬武器', '專屬聖物', '專屬寶具', '專屬防具'].includes(c.type)))
  assert.ok(Number.isFinite(c.atkMod) && Number.isFinite(c.hpMod), c.id);

const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
assert.ok(arena.includes('<option value="courier124">維度信使 124 全池'));
assert.ok(arena.includes('courier124:COURIER124_POOL'));
assert.ok(arena.includes("c.type.includes('合體'))?'unit'"));
assert.ok(arena.includes("c.type.includes('環境')?'environment'"));
// 競技場內嵌版與 src 同步（124 張、首尾一致）
// 內嵌池為單行 JSON；只抓該行，避免跨行抓到後續卡池（CC01/POOLS）造成 JSON 解析失敗
const m = arena.match(/const COURIER124_POOL=(\[.*\]);/);
assert.ok(m, 'arena embedded COURIER124_POOL');
const embedded = JSON.parse(m[1]);
assert.equal(embedded.length, 124);
assert.deepEqual(embedded[0], COURIER124_POOL[0]);
assert.deepEqual(embedded[123], COURIER124_POOL[123]);
console.log('test-courier124-pool: all assertions passed (124 cards)');
