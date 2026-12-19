// 英雄美術參照附件正確風格：象牙紙底新藝術全身立繪，contain 不裁頭腳
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
globalThis.window=globalThis;
const hero = readFileSync(new URL('../arena/hero-ui.js', import.meta.url), 'utf8');
assert.ok(hero.includes('object-fit:contain!important'), 'hero art contain');
assert.ok(hero.includes('background:#f7f0dc!important'), 'ivory parchment');
for (const shard of ['olympus','heliopolis','valhalla','takamagahara'])
  eval(readFileSync(new URL('../arena/hero-art/'+shard+'.js', import.meta.url), 'utf8'));
const keys = Object.keys(globalThis.HERO_ART).filter(k=>k.startsWith('hero-'));
assert.equal(keys.length, 16, '16 heroes');
for (const k of keys) assert.ok(globalThis.HERO_ART[k].startsWith('data:image/webp;base64,'), k);
// 高解析守門（2026-12-20 真機回饋）：28 張直式圖寬 >=476（舊 240），WebP VP8 尺寸欄位實測
const allKeys = Object.keys(globalThis.HERO_ART);
assert.equal(allKeys.length, 28, '28 hero/realm/map/scene');
for (const k of allKeys) {
  const b = Buffer.from(globalThis.HERO_ART[k].split(',')[1], 'base64');
  const w = b.readUInt16LE(26) & 0x3fff, h = b.readUInt16LE(28) & 0x3fff;
  assert.ok(w >= 476 && h >= 668, `${k} hires ${w}x${h}`);
}
console.log('test-hero-refstyle-154: PASS (hires >=476w)');
