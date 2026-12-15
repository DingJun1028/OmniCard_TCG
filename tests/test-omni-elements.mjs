import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { ELEMENTS, elementById, chainDraws, reversePostage, sealEchoShield,
  heartbeatHeals, footprintBonus, alphaOmegaReady, applyActive } from '../src/elements/omni-elements.mjs';

/* 恰好 20 種、id 唯一、9 自動＋11 主動、中英齊全 */
assert.equal(ELEMENTS.length, 20);
assert.equal(new Set(ELEMENTS.map((e) => e.id)).size, 20);
assert.equal(ELEMENTS.filter((e) => e.kind === 'auto').length, 9);
assert.equal(ELEMENTS.filter((e) => e.kind === 'active').length, 11);
for (const e of ELEMENTS) { assert.ok(e.name && e.en && e.text && e.textEn && e.icon, e.id); }
assert.ok(elementById('alpha-omega'));

/* 自動判定 */
assert.equal(chainDraws(3, false), true); assert.equal(chainDraws(3, true), false);
assert.equal(chainDraws(2, false), false);
assert.equal(reversePostage(0), true); assert.equal(reversePostage(1), false);
assert.equal(sealEchoShield(5), 3); assert.equal(sealEchoShield(2), 2); assert.equal(sealEchoShield(0), 0);
assert.equal(heartbeatHeals(10), true); assert.equal(heartbeatHeals(11), false); assert.equal(heartbeatHeals(0), false);
assert.equal(footprintBonus(3), 1); assert.equal(footprintBonus(2), 0);
assert.equal(alphaOmegaReady(15), true); assert.equal(alphaOmegaReady(16), false);

/* 主動結算 */
const mk = () => ({
  p: { cpu: 10, hp: 12, shield: 0, hand: [{ id: 'A', name: '甲', cost: 5 }, { id: 'B', name: '乙', cost: 1 }],
       deck: [{ id: 'C', name: '丙', cost: 2 }, { id: 'D', name: '丁', cost: 3 }],
       units: [{ id: 'U', name: '單位', atk: 2, hp: 3, curHp: 3, sick: true }], grave: [{ id: 'E', name: '戊', cost: 4 }], traps: [] },
  e: { cpu: 5, hp: 20, shield: 0, hand: [{ id: 'F', name: '己', cost: 6 }], deck: [],
       units: [{ id: 'V', name: '敵', atk: 2, hp: 2, curHp: 2 }], grave: [], traps: [{ id: 'T', name: '陷阱', cost: 1 }] },
});
let s = mk(); let r = applyActive(s, 'devotion-spark');
assert.ok(r.ok && s.p.hand.length === 3 && s.p.grave.some((c) => c.id === 'A'));
s = mk(); r = applyActive(s, 'keyhole');
assert.ok(r.ok && s.e.hand[0].sealed && s.p.cpu === 8);
s = mk(); r = applyActive(s, 'time-mailbox', { rng: () => 0 });
assert.ok(r.ok && s.p.hand.length === 2 && s.p.deck.some((c) => c.id === 'A'));
s = mk(); r = applyActive(s, 'twin-envelope');
assert.ok(r.ok && s.p.hand.filter((c) => c.id === 'B').length === 2 && s.p.cpu === 7);
s = mk(); r = applyActive(s, 'reverse-postmark');
assert.ok(r.ok && s.foeCpuPenalty === 1);
s = mk(); r = applyActive(s, 'shield-stamp');
assert.ok(r.ok && s.p.shield === 3 && s.p.cpu === 9);
s = mk(); r = applyActive(s, 'tailwind-route');
assert.ok(r.ok && s.p.units[0].sick === false);
s = mk(); s.p.units[0].sick = false; r = applyActive(s, 'tailwind-route');
assert.equal(r.ok, false); assert.equal(s.p.cpu, 10, '失敗不扣費');
s = mk(); r = applyActive(s, 'silent-postmark');
assert.ok(r.ok && s.e.traps.length === 0 && s.e.grave.length === 1);
s = mk(); r = applyActive(s, 'return-address');
assert.ok(r.ok && s.p.hand.some((c) => c.id === 'E'));
s = mk(); r = applyActive(s, 'rift-mailbox', { rng: () => 0 });
assert.ok(r.ok && s.e.units.length === 0, '2 傷擊殺 2 血敵單位');
s = mk(); r = applyActive(s, 'alpha-omega');
assert.ok(r.ok && s.p.shield === 5 && s.p.hand.length === 4 && s.p.units[0].tempAtk === 1 && s.p.cpu === 5);
s = mk(); s.p.hp = 20; r = applyActive(s, 'alpha-omega');
assert.equal(r.ok, false); assert.equal(s.p.cpu, 10);
s = mk(); s.p.cpu = 1; r = applyActive(s, 'twin-envelope');
assert.equal(r.reason, 'cpu');
assert.equal(applyActive(mk(), 'postmark-chain').ok, false, '自動元素不可主動施放');

/* 競技場內嵌版與核心同步：20 id 全在、掛鉤存在、index 已載入 */
const arena = readFileSync(new URL('../arena/elements.js', import.meta.url), 'utf8');
for (const e of ELEMENTS) assert.ok(arena.includes(`'${e.id}'`), `arena 缺 ${e.id}`);
for (const hook of ['newGame', 'play', 'endTurn', 'render', 'OmniElements', 'omnicard.elements.v1'])
  assert.ok(arena.includes(hook), `arena 缺掛鉤 ${hook}`);
assert.ok(!/alert\(/.test(arena), '不得使用彈窗 alert');
const index = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
assert.ok(index.includes('<script src="elements.js"></script>'), 'index 未載入 elements.js');
assert.ok(index.indexOf('elements.js') > index.indexOf('spirit.js'), 'elements 應在 spirit 之後載入');

console.log('test-omni-elements: 20 elements OK');
