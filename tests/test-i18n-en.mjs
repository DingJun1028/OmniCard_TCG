// English card faces: coverage + canon wording (2026-12-14)
import assert from 'node:assert';
import { CARD_EN, TYPE_EN, KW_EN, SECRET_ART_EN, cardEn } from '../src/i18n/en.mjs';

const byPool = {};
for (const k of Object.keys(CARD_EN)) byPool[k.split(':')[0]] = (byPool[k.split(':')[0]] || 0) + 1;
assert.deepEqual(byPool, { courier: 26, dc01: 31, omnicard68: 68, dc02: 9, dc03: 7, dc04: 6, dc05: 6, ns01: 16, eg01: 16, tk01: 16 });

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
// stage pools: 76 entries, spot-check each pool + canon terms
for (const [p, id] of [['dc02','DC02-002'],['dc03','DC03-002'],['dc04','DC04-002'],['dc05','DC05-005'],['ns01','NS01-008'],['eg01','EG01-007'],['tk01','TK01-008']])
  assert.ok(cardEn(p, id)?.name, p + ':' + id);
assert.match(cardEn('dc05', 'DC05-001').text, /Core Bastion/);
assert.equal(TYPE_EN['專屬聖物'], 'Signature Relic');
assert.equal(KW_EN['劍氣拔刀'], 'Drawn Blade');
console.log('test-i18n-en: all assertions passed (201 entries)');

// battle log bilingual (2026-12-14)
import { FSM_PHASE_EN, SLOT_EN, REWARD_EN, DECK_EN } from '../src/i18n/en.mjs';
assert.deepEqual(Object.values(FSM_PHASE_EN), ['Declare', 'Target', 'Response Window', 'Resolve', 'State Check', 'Cleanup']);
assert.equal(SLOT_EN.weapon, 'Weapon');
assert.equal(Object.keys(REWARD_EN).length, 18);
assert.equal(Object.keys(DECK_EN).length, 4);
for (const v of [...Object.values(REWARD_EN), ...Object.values(DECK_EN)]) assert.ok(!CJK.test(v), v);
console.log('test-i18n-en: battle log assertions passed');
