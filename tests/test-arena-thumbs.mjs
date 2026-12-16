// 競技場卡面縮圖覆蓋測試：分片懶載入、192+24 張齊全、卡池全對應、顯示不變形
import { readFileSync, readdirSync, statSync } from 'node:fs';
import assert from 'node:assert';

const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const loader = readFileSync(new URL('../arena/card-thumbs.js', import.meta.url), 'utf8');
// 首屏不再一次載入全部縮圖：載入器與主檔皆無 WebP data URI
assert.ok(!loader.includes('data:image/webp'), '載入器不內嵌縮圖');
assert.ok(loader.includes('ensureCardThumb') && loader.includes("thumbs/'+shard+'.js"), '懶載入器依片載入');
assert.ok(!arena.includes('card-thumbs-cc01.js'), 'CC01 已併入分片，不再整包載入');
assert.ok(arena.includes('ensureCardThumb(c.id)'), 'cardImg 按需觸發分片');
assert.ok(arena.includes('__onThumbsLoaded'), '分片到達後重繪');

const shardDir = new URL('../arena/thumbs/', import.meta.url);
const shardFiles = readdirSync(shardDir).filter(f => f.endsWith('.js'));
assert.ok(shardFiles.length >= 15, `分片數 ${shardFiles.length}`);
const thumbs = {};
for (const f of shardFiles) {
  const src = readFileSync(new URL(f, shardDir), 'utf8');
  assert.ok(statSync(new URL(f, shardDir)).size < 600_000, `${f} 單片 <600KB`);
  const m = src.match(/window\.__registerCardThumbs\((\{.*\})\);/s);
  assert.ok(m, `${f} 註冊格式`);
  Object.assign(thumbs, JSON.parse(m[1]));
}
const keys = Object.keys(thumbs).filter(k => k !== 'OMNI-CORE-01|萬用元鑰核心');
assert.strictEqual(keys.length, 192 + 24, `縮圖應 216 張，實際 ${keys.length}`);
for (const [k, v] of Object.entries(thumbs)) {
  assert.ok(v.startsWith('data:image/webp;base64,'), `${k} 為 WebP data URI`);
}
assert.ok(thumbs['OMNI-CORE-01|萬能元鑰核心'], '母牌萬能元鑰核心縮圖存在');
assert.strictEqual(thumbs['OMNI-CORE-01|萬用元鑰核心'], thumbs['OMNI-CORE-01|萬能元鑰核心'], '母牌別名指向同一縮圖');
assert.strictEqual(Object.keys(thumbs).filter(k => k.startsWith('CC01-')).length, 24, 'CC01 縮圖 24 張');

// 競技場所有卡池卡片皆能對應縮圖（卡號|正規化卡名）
const norm = s => String(s).replace(/[·・\-：: ]/g, '');
let total = 0;
for (const name of ['COURIER_POOL', 'OMNI68_POOL', 'DC01_POOL', 'STAGE_POOL_CARDS', 'COURIER124_POOL', 'CC01_POOL']) {
  const pm = arena.match(new RegExp('const ' + name + '=(\\[.*?\\]);\\n', 's'));
  assert.ok(pm, `${name} 存在`);
  const pool = JSON.parse(pm[1]);
  for (const c of pool) {
    total++;
    assert.ok(thumbs[c.id + '|' + norm(c.name)], `${name} ${c.id} ${c.name} 有縮圖`);
  }
}
assert.strictEqual(total, 26 + 68 + 31 + 76 + 124 + 24, '卡池總數');

// 不變形顯示鐵律與套入點
assert.ok(arena.includes('aspect-ratio:5/7;object-fit:contain'), 'CSS 5/7 contain 不變形');
assert.ok(arena.includes('<script src="card-thumbs.js"></script>'), '載入 card-thumbs.js 載入器');
assert.ok(arena.includes('${cardImg(c)}<b>${d.name}</b>'), 'cardHtml 套入縮圖');
assert.ok(arena.includes("claimDrop('${c.id}')\">${cardImg(c)}"), '掉落套入縮圖');
assert.ok(arena.includes(`st==='unseen'?'<span class="ph">？？？</span>':cardImg(c)`), '收藏冊套入縮圖（未見保持？？？）');
assert.ok(!arena.includes('Planeswalker') && !arena.includes('犧牲'), '正典用字');

console.log(`test-arena-thumbs ok: ${shardFiles.length} shards, 192+24 thumbs, ${total} pool cards covered`);
