import assert from 'node:assert';
import fs from 'node:fs';
import {isEquipment,equipSlot,equipMods,applyEquipment,removeEquipment,collectEquipment,attackModifiers,effAtkOf,effMaxHpOf,canEquip} from '../src/equipment/equipment.mjs';

const pool=JSON.parse(fs.readFileSync(new URL('../sets/stage-pools/cards.json',import.meta.url),'utf8')).cards;
const eq=pool.filter(isEquipment);
assert.equal(eq.length,14);
const bySlot={};for(const c of eq)bySlot[equipSlot(c)]=(bySlot[equipSlot(c)]||0)+1;
assert.deepEqual(bySlot,{weapon:6,relic:2,treasure:6});
assert.deepEqual(equipMods(eq.find(c=>c.id==='EG01-015')),{atk:0,hp:0}); // 缺欄預設
assert.deepEqual(equipMods({type:'專屬武器',atk:2,hp:1}),{atk:2,hp:1}); // DC01 以 atk/hp 保存修正值
assert.ok(!JSON.stringify(eq).match(/主將|犧牲|鵬洛客|Planeswalker/));

const unit={id:'U1',name:'測試單位',type:'隨從',atk:3,hp:4,curHp:4,kw:''};
const spear=eq.find(c=>c.id==='DC02-003'), gun=eq.find(c=>c.id==='NS01-002'), lamp=eq.find(c=>c.id==='DC05-003');
let r=applyEquipment(unit,spear);
assert.equal(r.slot,'weapon');assert.equal(effAtkOf(unit),5);assert.equal(effMaxHpOf(unit),5);assert.equal(unit.curHp,5);
applyEquipment(unit,lamp); // 不同槽可並存
assert.equal(effAtkOf(unit),5);assert.equal(effMaxHpOf(unit),7);assert.equal(unit.curHp,7);
unit.curHp=2;
r=applyEquipment(unit,gun); // 同槽更換：舊武器回收、生命同步（卸裝 HP 至少 1，2026-12-15 定版）
assert.equal(r.replaced.id,'DC02-003');assert.equal(effAtkOf(unit),6);assert.equal(unit.curHp,1);
const uFloor={id:'UF',name:'卸裝單位',type:'隨從',atk:3,hp:4,curHp:4,kw:''};
applyEquipment(uFloor,{id:'DC01-013',name:'埃癸斯全息神盾',type:'專屬防具',atk:0,hp:3});
uFloor.curHp=2;
assert.equal(removeEquipment(uFloor,'armor').id,'DC01-013');
assert.equal(uFloor.curHp,1);assert.equal(uFloor.armor,0); // 卸裝 HP 至少 1、不致死（定版）
assert.equal(canEquip({type:'JunAiKey'},spear).ok,false);
assert.equal(canEquip(null,spear).ok,false);

// 攻擊觸發
const u2={id:'U2',name:'攻擊者',type:'隨從',atk:3,hp:4,curHp:4,kw:''};
applyEquipment(u2,spear);
let prof=attackModifiers(u2,{armor:2,kw:''},[{},{},{}],1);
assert.equal(prof.atk,10);assert.equal(prof.ignoreArmor,true); // 破甲倍擊 (3+2)*2
prof=attackModifiers(u2,{armor:0,kw:''},[{}],0);
assert.equal(prof.atk,5);assert.equal(prof.ignoreArmor,false);
const u3={id:'U3',name:'槍手',type:'隨從',atk:2,hp:3,curHp:3,kw:''};
applyEquipment(u3,gun);
prof=attackModifiers(u3,{armor:0,kw:''},[{}],0);
assert.equal(prof.skipTrap,true);assert.equal(prof.bastionOnKill,3);
const u4={id:'U4',name:'海神',type:'隨從',atk:4,hp:7,curHp:7,kw:''};
applyEquipment(u4,eq.find(c=>c.id==='DC03-003'));
prof=attackModifiers(u4,{armor:0,kw:''},[{},{},{}],1);
assert.deepEqual(prof.splashIndices,[0,2]);assert.equal(prof.splashDamage,2);
const u5={id:'U5',name:'死神',type:'隨從',atk:5,hp:4,curHp:4,kw:''};
applyEquipment(u5,{id:'DC01-027',name:'冥河雙叉戟',type:'專屬武器',atk:2,hp:1});
assert.equal(attackModifiers(u5,{armor:0,kw:''},[{}],0).debuffTarget,-2);

// 陣亡回收＋遺物移交
const u6={id:'U6',name:'信使',type:'隨從',atk:3,hp:3,curHp:0,kw:''};
applyEquipment(u6,{id:'DC01-006',name:'機密公事包',type:'專屬寶具',atk:0,hp:0});
applyEquipment(u6,{id:'DC01-013',name:'埃癸斯全息神盾',type:'專屬防具',atk:0,hp:3});
assert.equal(u6.armor,3);assert.equal(effMaxHpOf(u6),6);
const dead=collectEquipment(u6);
assert.equal(dead.cards.length,2);assert.equal(dead.deathDraw,2);assert.equal(dead.deathShield,3);

// 競技場內嵌一致
const arena=fs.readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
for(const fn of ['applyEquipment','collectEquipment','attackModifiers','equipTo','equipTarget','pendingEquip','effMaxHp'])
assert.ok(arena.includes(fn),fn);
assert.ok(arena.includes('"專屬聖物": "Signature Relic"'));
for(const c of eq)assert.ok(arena.includes(`"id": "${c.id}"`),c.id);
assert.ok(!arena.includes("kind(c)==='equipment'?'spell'"));
assert.ok(arena.includes('unit.curHp=Math.max(1,(unit.curHp??unit.hp)-(replaced?equipMods(replaced).hp:0)+equipMods(card).hp)')); // 競技場卸裝 HP 至少 1
// 68 神器轉裝備（2026-12-15 定版，第五槽 artifact）
const pool68=JSON.parse(fs.readFileSync(new URL('../sets/omnicard-68/cards.json',import.meta.url),'utf8')).cards;
const artifacts=pool68.filter(c=>c.type==='神器');
assert.equal(artifacts.length,3);
for(const c of artifacts){assert.ok(isEquipment(c),c.cardId);assert.equal(equipSlot(c),'artifact')}
const ua={id:'UA',name:'持有者',type:'單位',atk:3,hp:4,curHp:4,kw:''};
let ra=applyEquipment(ua,{id:'DC01-021',name:'神聖雙蛇杖',type:'神器',atkMod:2,hpMod:0});
assert.equal(ra.slot,'artifact');assert.equal(effAtkOf(ua),5);assert.equal(ra.bastionShield,0);
ra=applyEquipment(ua,{id:'DC01-014',name:'證據金庫',type:'神器',atkMod:0,hpMod:0});
assert.equal(ra.replaced.id,'DC01-021');assert.equal(ra.bastionShield,4);assert.equal(effAtkOf(ua),3);
applyEquipment(ua,{id:'DC01-022',name:'封印公事包·機密',type:'神器',atkMod:0,hpMod:0});
const deadA=collectEquipment(ua);
assert.equal(deadA.deathSummon,true);assert.equal(deadA.cards.length,1);
assert.ok(arena.includes("'神器':'artifact'"));assert.ok(arena.includes('deathSummon'));
console.log('equipment ok 14 stage + DC01 slots/triggers + 68 artifacts');
