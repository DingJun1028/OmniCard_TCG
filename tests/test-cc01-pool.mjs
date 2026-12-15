// CC01 低稀有度 24 張：卡池／arena 內嵌／英文一致
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { CC01_POOL } from '../src/pools/courier-commons.mjs';
import { cardEn } from '../src/i18n/en.mjs';
assert.equal(CC01_POOL.length, 24);
assert.equal(new Set(CC01_POOL.map(c=>c.id)).size, 24);
assert.equal(CC01_POOL.filter(c=>c.rarity==='C').length, 17);
assert.equal(CC01_POOL.filter(c=>c.rarity==='U').length, 7);
for (const c of CC01_POOL) {
  assert.ok(c.cost>=1 && c.cost<=3, c.id);
  assert.equal(c._pool, 'cc01');
  assert.ok(cardEn('cc01', c.id)?.name, c.id+' EN');
  assert.ok(!/犧牲|主將|鵬洛客/.test(c.name+c.text), c.id+' 正典');
}
const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const embedded = JSON.parse(arena.match(/const CC01_POOL=(\[.*?\]);\nconst POOLS/s)[1]);
assert.deepEqual(embedded, CC01_POOL);
assert.ok(arena.includes('value="cc01"') && arena.includes('cc01:CC01_POOL'));
assert.ok(arena.includes('ensureCardThumb(c.id)'), 'CC01 縮圖走分片懶載入（arena/thumbs/cc01.js）');
console.log('test-cc01-pool: all assertions passed (24 cards)');
