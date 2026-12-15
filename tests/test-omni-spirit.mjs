import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { SPIRIT_FACTIONS, SPIRIT_EQUIPMENT, INTEL_TIERS, TUTORIAL_STEPS, KEYWORD_GLOSSARY,
  spiritNew, spiritLevel, intelTier, toggleEquip, openingEffects, spiritGainXp, spiritEquipSlots,
  keywordsIn, spiritHints, cardScore } from '../src/spirit/omni-spirit.mjs';

let n = 0; const ok = (name, fn) => { fn(); n++; console.log('PASS ' + name); };

ok('five factions with token/style/perk', () => {
  assert.equal(SPIRIT_FACTIONS.length, 5);
  for (const f of SPIRIT_FACTIONS) { assert.ok(f.token && f.tokenName && f.color && f.style && f.perk.kind); }
  assert.deepEqual(SPIRIT_FACTIONS.map(f => f.name), ['奧林匹斯', '阿斯嘉', '太陽城', '高天原', '維度信使']);
});
ok('tutorial steps bilingual', () => {
  assert.equal(TUTORIAL_STEPS.length, 6);
  for (const s of TUTORIAL_STEPS) assert.ok(s.zh.length > 10 && s.en.length > 10);
});
ok('keyword glossary canon', () => {
  for (const k of ['速攻', '嘲諷', '封緘', '覺醒', '奧義', '護盾', '奉獻', 'JunAiKey', '主堡', 'CPU'])
    assert.ok(KEYWORD_GLOSSARY[k], k);
  assert.ok(KEYWORD_GLOSSARY['封緘'][1].includes('Seal'));
  assert.deepEqual(keywordsIn([{ kw: '速攻、嘲諷', text: '封緘對手', type: '單位' }]).sort(),
    ['嘲諷', '封緘', '速攻'].sort());
});
ok('level curve and xp gain', () => {
  assert.equal(spiritLevel(0).level, 1);
  assert.equal(spiritLevel(80).level, 2);
  const s = spiritNew(); const r = spiritGainXp(s, 80);
  assert.equal(r.level, 2); assert.equal(r.leveledUp, true);
});
ok('intel tier grows with level+games, lens boosts', () => {
  const s = spiritNew(); assert.equal(intelTier(s).tier, 1);
  s.xp = 80 + 160; s.games = 3; assert.equal(intelTier(s).tier, 2);
  s.equipped = ['truth-lens']; assert.equal(intelTier(s).tier, 3);
  s.xp = 100000; s.games = 99; assert.equal(intelTier(s).tier, 4);
  assert.equal(INTEL_TIERS.length, 4);
});
ok('equipment unlock and slot limit', () => {
  const s = spiritNew();
  assert.equal(toggleEquip(s, 'aegis-charm').ok, false); // Lv.1 未解鎖
  assert.equal(toggleEquip(s, 'truth-lens').ok, true);
  s.xp = 100000;
  assert.equal(toggleEquip(s, 'overclock-core').ok, true);
  assert.equal(toggleEquip(s, 'aegis-charm').ok, true);  // Lv.8 欄位 3
  assert.equal(toggleEquip(s, 'wing-boots').ok, false);   // 欄位滿 3
  assert.equal(toggleEquip(s, 'truth-lens').ok, true);   // 卸下
  assert.equal(toggleEquip(s, 'wing-boots').ok, true);
  assert.equal(SPIRIT_EQUIPMENT.length, 6);
});
ok('opening effects faction+equipment, toggle off', () => {
  const s = spiritNew(); // 維度信使：多抽 1
  assert.equal(openingEffects(s).draw, 1);
  s.faction = 'olympus'; s.xp = 100000; s.equipped = ['aegis-charm', 'overclock-core'];
  const fx = openingEffects(s);
  assert.equal(fx.shield, 4); assert.equal(fx.cpu, 1);
  s.battleEffects = false;
  assert.deepEqual(openingEffects(s), { shield: 0, cpu: 0, draw: 0, firstUnitHp: 0,
    firstUnitHaste: false, unseal: false, heals: [] });
  const s2 = spiritNew(); s2.faction = 'heliopolis';
  assert.deepEqual(openingEffects(s2).heals, [{ amount: 2, threshold: 15 }]);
});
const snap = { cpu: 3, hand: [{ name: '甲', cost: 3, atk: 3, hp: 3, kw: '速攻', type: '單位' },
    { name: '乙', cost: 1, atk: 1, hp: 1, kw: '', type: '單位' }],
  myUnits: [{ name: '丙', atk: 5, curHp: 2, sick: false, atkd: false, kw: '' }],
  foeUnits: [], foeHp: 5, foeShield: 0, foeTraps: 1, myHp: 20, secretReady: true, awakeningReady: false };
ok('hints tier gating: lethal/trap only from tier2', () => {
  const h1 = spiritHints(snap, 1);
  assert.ok(!h1.some(h => h.kind === 'lethal')); assert.ok(!h1.some(h => h.kind === 'trap'));
  assert.ok(h1.some(h => h.kind === 'play'));
  const h2 = spiritHints(snap, 2);
  assert.equal(h2[0].kind, 'lethal'); assert.ok(h2.some(h => h.kind === 'trap'));
  const h4 = spiritHints(snap, 4);
  assert.ok(h4.some(h => h.kind === 'eval')); assert.ok(h4.some(h => h.kind === 'secret'));
});
ok('hints wait when nothing playable; cardScore keywords', () => {
  const h = spiritHints({ ...snap, cpu: 0, myUnits: [] }, 1);
  assert.ok(h.some(x => x.kind === 'wait'));
  assert.ok(cardScore({ cost: 3, atk: 3, hp: 3, kw: '速攻' }) > cardScore({ cost: 3, atk: 3, hp: 3, kw: '' }));
});
ok('arena wiring: spirit.js loaded, save key, no alert', () => {
  const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
  const js = readFileSync(new URL('../arena/spirit.js', import.meta.url), 'utf8');
  assert.ok(html.includes('<script src="spirit.js"></script>'));
  assert.ok(js.includes('omnicard.spirit.v1'));
  assert.ok(!/(^|[^A-Za-z])alert\(/.test(js));
  for (const id of ['truth-lens', 'overclock-core', 'aegis-charm', 'wing-boots', 'seal-breaker', 'bastion-heart'])
    assert.ok(js.includes(id), id);
  assert.ok(js.includes('aspect-ratio:1/1')); // 信物圓鈕等比例不變形
});
ok('strengthened: Lv.8 equip slots 3, truth-lens skill point', () => {
  const hi = spiritNew(); hi.xp = 80 * (1+2+3+4+5+6+7); // Lv.8
  assert.equal(spiritLevel(hi.xp).level, 8);
  assert.equal(spiritEquipSlots(hi), 3);
  assert.equal(spiritEquipSlots(spiritNew()), 2);
  hi.equipped = ['truth-lens', 'overclock-core'];
  assert.equal(toggleEquip(hi, 'aegis-charm').ok, true, 'Lv.8 第三欄');
  assert.ok(SPIRIT_EQUIPMENT.find(e => e.id === 'truth-lens').text.includes('技能樹 +1 技能點'));
});
console.log('omni-spirit: ' + n + ' checks passed');
