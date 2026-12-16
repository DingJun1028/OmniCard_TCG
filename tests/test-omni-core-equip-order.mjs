import assert from 'node:assert';
import fs from 'node:fs';
import { omniCorePlusOne, OMNI_CORE_ID } from '../src/secret-arts/secret-arts.mjs';
import { applyEquipment, passiveTriggerQueue, attackModifiers, SLOT_ORDER } from '../src/equipment/equipment.mjs';

// 萬能元鑰核心 [+1] 檢索奧義
assert.equal(OMNI_CORE_ID, 'OMNI-CORE-01');
assert.equal(omniCorePlusOne({ masterInPlay: false, loyalty: 3 }, 'ART-1').ok, false);
assert.equal(omniCorePlusOne({ masterInPlay: true, activatedThisTurn: true, loyalty: 3 }, 'ART-1').ok, false);
let r = omniCorePlusOne({ masterInPlay: true, loyalty: 3, currentSecretId: 'ART-5' }, 'ART-6');
assert.equal(r.ok, true); assert.equal(r.loyalty, 4); assert.equal(r.searched.id, 'ART-6');
r = omniCorePlusOne({ masterInPlay: true, loyalty: 3, currentSecretId: 'ART-5' }, 'ART-9');
assert.equal(r.searched.id, 'ART-5'); // 無效選擇保留持有奧義
r = omniCorePlusOne({ masterInPlay: true, loyalty: 3, secretUsed: true }, 'ART-1');
assert.equal(r.ok, true); assert.equal(r.loyalty, 4); assert.equal(r.searched, null); // 已移出對局不可再檢索

// 裝備被動觸發順序：階段→槽位→卡號，不依裝上先後
assert.deepEqual(SLOT_ORDER, ['weapon', 'relic', 'treasure', 'armor', 'artifact']);
const u = { id: 'U', name: '信使', type: '隨從', atk: 3, hp: 5, curHp: 5, kw: '' };
// 逆序裝上：神器→防具→武器，佇列仍依階段/槽位
applyEquipment(u, { id: 'DC01-021', name: '神聖雙蛇杖', type: '神器', atkMod: 2, hpMod: 0 });
applyEquipment(u, { id: 'DC01-013', name: '埃癸斯全息神盾', type: '專屬防具', atk: 0, hp: 3 });
applyEquipment(u, { id: 'NS01-002', name: '永恆之槍：昆古尼爾軌道系統', type: '專屬武器', atkMod: 3, hpMod: 0 });
const q = passiveTriggerQueue(u);
assert.deepEqual(q.map(t => t.phase), ['equip', 'beforeAttack', 'onKill', 'afterAttack']);
assert.deepEqual(q.map(t => t.cardId), ['DC01-013', 'NS01-002', 'NS01-002', 'DC01-021']);
assert.ok(q.every(t => t.story.length > 4)); // 劇情敘述融合
assert.deepEqual(passiveTriggerQueue(u, 'onDeath'), []);
const prof = attackModifiers(u, { armor: 1, kw: '' }, [{}], 0);
assert.equal(prof.skipTrap, true); assert.equal(prof.bastionOnKill, 3); assert.equal(prof.healAfter, 2);
assert.deepEqual(prof.triggers.map(t => t.phase), ['beforeAttack', 'onKill', 'afterAttack']);
// 神器守衛：非神器同編號不觸發 artifactOnly 被動
const u2 = { id: 'U2', name: '信使', type: '隨從', atk: 3, hp: 5, curHp: 5, kw: '' };
applyEquipment(u2, { id: 'DC01-021', name: '同號非神器', type: '專屬武器', atkMod: 2, hpMod: 0 });
assert.deepEqual(passiveTriggerQueue(u2), []);

// arena 同步
const arena = fs.readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
for (const s of ['omniCorePlusOne', 'omniCorePlusOneUi', 'coreplusbtn', 'coresearch',
  'passiveTriggerQueue', '裝備被動觸發順序', '[+1] 檢索一張奧義卡；[-X] 奉獻換取神器'])
  assert.ok(arena.includes(s), s);
assert.ok(!arena.includes('犧牲換取'));
console.log('omni-core [+1] search + equipment passive order ok');
