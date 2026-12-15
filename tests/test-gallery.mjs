// 圖鑑測試：首頁只帶 metadata（懶載入分片）、192 張分片齊全、不變形
import { readFileSync, readdirSync, statSync } from 'node:fs';
import assert from 'node:assert';
const html = readFileSync(new URL('../gallery/index.html', import.meta.url), 'utf8');
assert.ok(!html.includes('data:image/webp'), '圖鑑首頁不內嵌縮圖');
assert.ok(html.length < 100_000, `圖鑑首頁輕量（${html.length} bytes）`);
assert.ok(html.includes('IntersectionObserver'), '進視窗才載入分片');
assert.ok(html.includes('aspect-ratio:5/7;object-fit:contain'), 'CSS 5/7 contain 不變形');
const m = html.match(/const CARDS=(\[.*?\]);\n\/\*/s); assert(m, 'CARDS metadata');
const cards = JSON.parse(m[1]); assert.equal(cards.length, 192);
assert.equal(new Set(cards.map(c => c.file)).size, 192);
assert.ok(cards.every(c => !('thumb' in c)), 'metadata 不含 thumb');
assert.ok(cards.some(c => c.file.includes('萬能元鑰核心')));

const shardDir = new URL('../gallery/thumbs/', import.meta.url);
const shardFiles = readdirSync(shardDir).filter(f => f.endsWith('.js'));
assert.ok(shardFiles.length >= 15, `分片數 ${shardFiles.length}`);
const thumbs = {};
for (const f of shardFiles) {
  assert.ok(statSync(new URL(f, shardDir)).size < 600_000, `${f} 單片 <600KB`);
  const src = readFileSync(new URL(f, shardDir), 'utf8');
  const sm = src.match(/window\.__registerGalleryThumbs\((\{.*\})\);/s);
  assert.ok(sm, `${f} 註冊格式`);
  Object.assign(thumbs, JSON.parse(sm[1]));
}
assert.equal(Object.keys(thumbs).length, 192, '分片縮圖 192 張');
for (const c of cards) assert.ok(thumbs[c.title]?.startsWith('data:image/webp;base64,'), `${c.title} 有縮圖`);
console.log(`gallery ok 192 (${shardFiles.length} shards lazy)`);
