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

// campaign stage titles/objectives bilingual (2026-12-14)
import { STAGE_EN, STAGE_ARC_EN} from '../src/i18n/en.mjs';
import { CAMPAIGN_STAGES} from '../src/campaign/campaign.mjs';
assert.equal(Object.keys(STAGE_EN).length, 34);
assert.deepEqual(Object.keys(STAGE_EN).sort(), CAMPAIGN_STAGES.map(s => s.id).sort());
for (const st of CAMPAIGN_STAGES) {
const e = STAGE_EN[st.id];
assert.ok(e.title && e.objective, st.id);
assert.ok(!CJK.test(e.title), `CJK in stage title ${st.id}`);
assert.ok(!CJK.test(e.objective), `CJK in stage objective ${st.id}`);
assert.ok(!/Planeswalker|Sacrifice/i.test(e.title + e.objective), `canon ${st.id}`);
assert.ok(e.objective.includes('Core Bastion (' + st.enemyHp + ' Health)'), st.id);
assert.ok(STAGE_ARC_EN[st.arc] &&!CJK.test(STAGE_ARC_EN[st.arc]), st.arc);
}
assert.match(STAGE_EN['main-prologue'].title, /First Letter Between Dimensions/);
assert.match(STAGE_EN['continue-25'].title, /Genesis Bell Tolls/);
console.log('test-i18n-en: campaign stage assertions passed (34 stages)');

// collection reward wall + alerts bilingual (2026-12-14)
import { TIER_EN, TITLE_EN, COLLECTION_UI_EN, ALERT_EN } from '../src/i18n/en.mjs';
assert.equal(Object.keys(TIER_EN).length, 5);
assert.equal(Object.keys(TITLE_EN).length, 4);
assert.equal(TITLE_EN['第一建築師之友'], 'Friend of the First Architect');
assert.equal(COLLECTION_UI_EN.heading, 'Collection Album');
assert.match(COLLECTION_UI_EN.note, /53 cards/);
assert.match(ALERT_EN.junaikeyNotTargetable, /Core Bastion|JunAiKey/);
for (const v of [...Object.values(TIER_EN), ...Object.values(TITLE_EN), ...Object.values(COLLECTION_UI_EN), ...Object.values(ALERT_EN)]) {
  assert.ok(!CJK.test(v), v);
  assert.ok(!/Planeswalker|Sacrifice/i.test(v), v);
}
console.log('test-i18n-en: collection reward wall + alert assertions passed');
