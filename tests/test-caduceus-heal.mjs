import assert from 'node:assert';
import fs from 'node:fs';
import { CADUCEUS_HEAL, applyEquipment, attackModifiers, passiveTriggerQueue } from '../src/equipment/equipment.mjs';
import { bodyPb, budgetBand, UNDERWATCH_VALUATIONS } from '../src/engine/pb-balance.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
// 定版值與 PB 推導
assert.equal(CADUCEUS_HEAL,2);
const card=JSON.parse(read('sets/omnicard-68/cards.json')).cards.find(c=>c.cardId==='DC01-021');
assert.deepEqual([card.cost,card.atkMod,card.hpMod],[2,2,1]);
assert.equal(bodyPb({atk:card.atkMod,hp:card.hpMod}),2.9);
assert.deepEqual(budgetBand(2),{low:4.4,high:5});
const val=UNDERWATCH_VALUATIONS.find(v=>v.pool==='68'&&v.id==='DC01-021');
assert.equal(val.verdict,'filled'); assert.equal(2.9+val.skillWeight,4.5);
// 核心結算：神器才觸發，跨池同號非神器不觸發
const u={id:'U',name:'持有者',type:'單位',atk:3,hp:4,curHp:4,kw:''};
applyEquipment(u,{id:'DC01-021',name:'神聖雙蛇杖',type:'神器',atkMod:2,hpMod:1});
assert.equal(attackModifiers(u,null).healAfter,2);
assert.equal(passiveTriggerQueue(u,'afterAttack')[0].effect,'healLowest2');
const u2={id:'U2',name:'跨池',type:'單位',atk:3,hp:4,curHp:4,kw:''};
applyEquipment(u2,{id:'DC01-021',name:'同號武器',type:'專屬武器',atkMod:2,hpMod:1});
assert.equal(attackModifiers(u2,null).healAfter,0);
// 全表面同步，無未定殘留
for(const p of ['arena/index.html','src/i18n/en.mjs','docs/EQUIPMENT.md','docs/OMNI68-NARRATIVE.md','src/cards/omni68-narrative.mjs']){
  const s=read(p); assert.ok(!/heal amount undecided|治療量卡面未定/.test(s),p);
}
assert.ok(read('arena/index.html').includes('heal the lowest-Health ally for 2'));
assert.ok(read('docs/EQUIPMENT.md').includes('CADUCEUS_HEAL'));
assert.ok(card.rules.includes('治療生命值最低的友軍 2 點'));
console.log('caduceus heal ok: 定版2 PB4.5 全表面同步');
