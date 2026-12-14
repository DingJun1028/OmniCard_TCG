// English card faces: coverage + canon wording (2026-12-14)
import assert from 'node:assert';
import { CARD_EN, TYPE_EN, KW_EN, SECRET_ART_EN, cardEn } from '../src/i18n/en.mjs';

const byPool = {};
for (const k of Object.keys(CARD_EN)) byPool[k.split(':')[0]] = (byPool[k.split(':')[0]] || 0) + 1;
assert.deepEqual(byPool, { courier: 26, dc01: 31, omnicard68: 68 });

const CJK = /[\u4e00-\u9fff]/;
for (const [k, v] of Object.entries(CARD_EN)) {
  assert.ok(v.name && v.text, k);
  assert.ok(!CJK.test(v.name), `CJK in name ${k}`);
  assert.ok(!CJK.test(v.text), `CJK in text ${k}`);
  assert.ok(!/Planeswalker|Sacrifice/i.test(v.name + v.text), `canon ${k}`);
}
// master card canon
const core = cardEn('omnicard68', 'OMNI-CORE-01');
assert.match(core.text, /Devotion/);
assert.match(core.text, /Omni Finale/);
// same id, different pool, different card
assert.notEqual(cardEn('omnicard68', 'DC01-001').name, cardEn('dc01', 'DC01-001').name);
// secret arts finalized names
assert.deepEqual(Object.values(SECRET_ART_EN).map(x => x.name.split('· ')[1]),
  ['True Sight', 'Benevolent Bond', 'Hymn of Beauty', 'Covenant of Trust', 'Mastery of Connection', 'Unity of Beginning and End']);
assert.equal(TYPE_EN['單位'], 'Unit');
assert.equal(KW_EN['速攻'], 'Dash');
console.log('test-i18n-en: all assertions passed (125 entries)');
