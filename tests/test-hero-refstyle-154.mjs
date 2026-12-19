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
// 其他角色大小鎖定（2026-12-20 DingJun：「請勿偷調整其他角色大小」）：
// 除第11阿努比斯外，其餘15位英雄圖檔 sha256 釘選（2026-12-20 DingJun 核准第9/11/13/14 再放大一點，9/13/14 釘選值已更新），
// 任何縮放/重出/換圖都會使本測試失敗，須經 DingJun 明確核准才可更新釘選值。
import { createHash } from 'node:crypto';
const PINNED = {
  'hero-01-hermes': '631fc2131148ac7be308bdd19be67cf4efb56890de19f1b614be45498e696f97',
  'hero-02-athena': '96f4c872cda8dbebed667df8075ae3fb51196957d257fb51f7143ca78df5818f',
  'hero-03-apollo': '1eba189001573ce1a3f8f59fffa3c5c8b85f8ff004db01263013f883713ef313',
  'hero-04-hades': '9f903932e55660d4bd39cce2d43ee0bac3979fff3c4a249adc700d22c69f83b4',
  'hero-05-ares': '179e076d32a0cae4e34d7a66a7266665938a147a4ec85d804b57e24a9d57bd49',
  'hero-06-poseidon': '0960617b4626622fc9464ad21ab804e1ee3efdf525a46bf4d9d43dcb5421f994',
  'hero-07-zeus': 'de7199973eef44055f12f00de060410d017a4bac5dca6bef4567595d2e56c977',
  'hero-08-hestia': '9148a04cfd5eff0d89e0288143c00c2e62b6c95ef694571f5da4c54e5bc64e22',
  'hero-09-ra': '00d6f6544b7c61e4610baba188ab94cc2f8e2cfd4ed573434cc8cd4b7036a8ec',
  'hero-10-horus': 'c83c43e96379ca9082ff4cc6b737b92fee84119c7da8fc5d8eb28e83e6493723',
  'hero-12-thoth': '329c025ada9b45fcdf7e1ec06f02d73cdab4e687bf9a8ff90df4b020af2fbc79',
  'hero-13-odin': 'a87ec940e7356cde103a06e647166edd501fb36a83bf05ef0549fec80306c91a',
  'hero-14-thor': 'c2e247510cba99af56b417ccb2b6ec65dda7936bddc1a50c992e745829d3bca9',
  'hero-15-amaterasu': 'fada67622f1f56e36f87c1f8b677563ddcf8c5f08b82fdf9add9e9650aa74731',
  'hero-16-susanoo': 'faa99b1cc540267dccb559d2afd48400407e1077a4e8bfc4393ab1333632dc44',
};
for (const [k, sha] of Object.entries(PINNED)) {
  const b = Buffer.from(globalThis.HERO_ART[k].split(',')[1], 'base64');
  assert.equal(createHash('sha256').update(b).digest('hex'), sha, `${k} 大小/圖檔被更動`);
}
console.log('test-hero-refstyle-154: PASS (hires >=476w, 其他15位大小釘選)');
