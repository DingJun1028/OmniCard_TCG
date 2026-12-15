import assert from 'node:assert';
import fs from 'node:fs';
import { gainShield, damageBastion, loseBastionLife } from '../src/engine/bastion-shield.mjs';

// 疊加、跨回合保留（無衰減呼叫即保留）、不設上限
const p = { hp: 30, shield: 0 };
assert.equal(gainShield(p, 4), 4); // 證據金庫
assert.equal(gainShield(p, 3), 7); // 機密公事包疊加
assert.equal(gainShield(p, 0), 7);

// 普通傷害先扣護盾、溢出扣生命
let r = damageBastion(p, 5);
assert.deepEqual(r, { absorbed: 5, hpDamage: 0, shield: 2, hp: 30 });
r = damageBastion(p, 5);
assert.deepEqual(r, { absorbed: 2, hpDamage: 3, shield: 0, hp: 27 });
r = damageBastion(p, 2); // 無護盾全扣生命
assert.deepEqual(r, { absorbed: 0, hpDamage: 2, shield: 0, hp: 25 });

// 真實傷害無視護盾
gainShield(p, 6);
r = damageBastion(p, 3, { trueDamage: true });
assert.deepEqual(r, { absorbed: 0, hpDamage: 3, shield: 6, hp: 22 });

// 失去生命無視護盾；護盾 >0 仍可致死（勝負看生命）
r = loseBastionLife(p, 5); // 六式・終始歸一
assert.deepEqual(r, { absorbed: 0, hpDamage: 5, shield: 6, hp: 17 });
const q = { hp: 2, shield: 10 };
damageBastion(q, 3, { trueDamage: true });
assert.ok(q.hp <= 0 && q.shield === 10);

// 競技場內嵌一致：統一入口、無舊簡化殘留
const arena = fs.readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
for (const fn of ['gainShield', 'damageBastion', 'bastionShield', 'deathShield', 'eshield', 'pshield'])
  assert.ok(arena.includes(fn), fn);
assert.ok(!arena.includes('bastionHeal') && !arena.includes('deathHeal'));
assert.ok(!arena.includes('護盾簡化') && !arena.includes('shield simplified'));
assert.ok(!/G\.[pe]\.hp-=|atkSide\.hp-=|pl\.hp-=2|foe\.hp-=5/.test(arena)); // 主堡傷害全走 damageBastion
assert.ok(arena.includes('裝備後：你的主堡獲得 4 點護盾'));
assert.ok(!arena.match(/主將|犧牲|鵬洛客|Planeswalker/));
console.log('bastion-shield ok stack/absorb-overflow/true-damage/life-loss/arena-sync');
