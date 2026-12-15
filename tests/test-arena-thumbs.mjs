// 競技場卡面縮圖覆蓋測試：192 張縮圖、所有競技場卡池卡片皆有對應、顯示不變形
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const thumbsSrc = readFileSync(new URL('../arena/card-thumbs.js', import.meta.url), 'utf8');
const thumbsCc01Src = readFileSync(new URL('../arena/card-thumbs-cc01.js', import.meta.url), 'utf8');
const thumbsCc01 = JSON.parse(thumbsCc01Src.match(/const CARD_THUMBS_CC01=(\{.*\});/s)[1]);
assert.strictEqual(Object.keys(thumbsCc01).length, 24, 'CC01 縮圖 24 張');
for (const [k,v] of Object.entries(thumbsCc01)) assert.ok(v.startsWith('data:image/webp;base64,'), k);

const m = thumbsSrc.match(/const CARD_THUMBS=(\{.*\});/s);
assert.ok(m, 'CARD_THUMBS 存在');
const thumbs = JSON.parse(m[1]);
const keys = Object.keys(thumbs).filter(k => k !== 'OMNI-CORE-01|萬用元鑰核心');
assert.strictEqual(keys.length, 192, `縮圖應 192 張，實際 ${keys.length}`);
for (const [k, v] of Object.entries(thumbs)) {
  assert.ok(v.startsWith('data:image/webp;base64,'), `${k} 為 WebP data URI`);
}
Object.assign(thumbs, thumbsCc01);
assert.ok(thumbs['OMNI-CORE-01|萬能元鑰核心'], '母牌萬能元鑰核心縮圖存在');
assert.strictEqual(thumbs['OMNI-CORE-01|萬用元鑰核心'], thumbs['OMNI-CORE-01|萬能元鑰核心'], '母牌別名指向同一縮圖');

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
assert.ok(arena.includes('<script src="card-thumbs.js"></script>'), '載入 card-thumbs.js');
assert.ok(arena.includes('${cardImg(c)}<b>${d.name}</b>'), 'cardHtml 套入縮圖');
assert.ok(arena.includes("claimDrop('${c.id}')\">${cardImg(c)}"), '掉落套入縮圖');
assert.ok(arena.includes("st==='unseen'?'':cardImg(c)"), '收藏冊套入縮圖（未見保持？？？）');
assert.ok(!arena.includes('Planeswalker') && !arena.includes('犧牲'), '正典用字');

console.log(`test-arena-thumbs ok: 192+24 thumbs, ${total} pool cards covered`);
