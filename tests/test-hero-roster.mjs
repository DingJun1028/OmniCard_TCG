import assert from 'node:assert/strict';
import { HERO_ROSTER, HERO_SET_META, getHero, heroesByPantheon, validateHeroRoster } from '../src/heroes/hero-roster.mjs';

let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`ok - ${name}`); };

check('16 heroes, meta aligned', () => {
  assert.equal(HERO_ROSTER.length, 16);
  assert.equal(HERO_SET_META.size, 16);
  assert.equal(HERO_SET_META.standardLegal, false);
});
check('validateHeroRoster clean', () => assert.deepEqual(validateHeroRoster(), { ok: true, errors: [] }));
check('four pantheons 8/4/2/2', () => {
  assert.equal(heroesByPantheon('奧林匹斯').length, 8);
  assert.equal(heroesByPantheon('赫利奧波利斯').length, 4);
  assert.equal(heroesByPantheon('瓦爾哈拉').length, 2);
  assert.equal(heroesByPantheon('高天原').length, 2);
});
check('Hermes is protagonist with top citations', () => {
  const h = getHero('hero:HERO-01');
  assert.match(h.nameZh, /荷米斯/);
  assert.equal(h.citeCount, 54);
  assert.equal(Math.max(...HERO_ROSTER.map((x) => x.citeCount)), 54);
});
check('base stats match canon cards (spot checks)', () => {
  assert.deepEqual([getHero('HERO-02').cost, getHero('HERO-02').atk, getHero('HERO-02').hp], [5, 2, 8]); // DC01-011 雅典娜
  assert.deepEqual([getHero('HERO-03').cost, getHero('HERO-03').atk, getHero('HERO-03').hp], [4, 6, 2]); // DC01-017 阿波羅
  assert.deepEqual([getHero('HERO-07').cost, getHero('HERO-07').atk, getHero('HERO-07').hp], [7, 5, 7]); // DC04-001 宙斯
});
check('canon wording: Seal / 奉獻, no forbidden terms', () => {
  const text = JSON.stringify(HERO_ROSTER);
  assert.ok(!text.includes('犧牲') && !text.includes('鵬洛客') && !text.includes('Planeswalker'));
  assert.ok(!text.includes('萬用元鑰'));
});
check('awakening card numbers assigned, mechanic fused', () => {
  assert.ok(HERO_ROSTER.every((h) => h.awakeningCard && h.standardLegal === false));
  assert.equal(new Set(HERO_ROSTER.map((h) => h.awakeningCard)).size, 16);
  assert.deepEqual(['HERO-10','HERO-11','HERO-12','HERO-13','HERO-14','HERO-16'].map((c) => getHero(c).awakeningCard.split(' ')[0]),
    ['EG01-017','EG01-018','EG01-019','NS01-017','NS01-018','TK01-017']);
  for (const h of HERO_ROSTER.filter((x) => x.awakeningNarrative)) {
    assert.ok(h.awakeningNarrative.mechanic?.keyword && h.awakeningNarrative.mechanic?.effectZh && h.awakeningNarrative.mechanic?.fusedZh);
    assert.ok(!h.profileZh.includes('待補敘事'));
  }
  assert.equal(getHero('HERO-10').awakeningNarrative.nameZh, '蒼穹之眼·完全體荷魯斯');
  assert.match(getHero('HERO-03').profileZh, /組成日珥信標連攜/);
});
check('every hero has novel refs, relations, unique token', () => {
  assert.equal(new Set(HERO_ROSTER.map((h) => h.token)).size, 16);
  for (const h of HERO_ROSTER) { assert.ok(h.novelRefs.length >= 1); assert.ok(h.relations.length >= 1); }
});

console.log(`test-hero-roster: ${pass}/8 PASS`);
