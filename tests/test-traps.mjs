import assert from 'node:assert';
import { readFileSync} from 'node:fs';
import { TRAP_IDS, trapTriggers, trapEffect, findTrap, moveUnit, applySubmerged, tickSubmerged, spendStarlight, STARLIGHT_COST} from '../src/traps/traps.mjs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++;};
const T = id => ({ id});
ok(TRAP_IDS.length === 16, '16 traps');
// 觸發條件：只在自身條件成立時觸發
ok(trapTriggers(T('DC01-041'), { type: 'attack'}), 'zero seal on attack');
ok(!trapTriggers(T('DC01-010'), { type: 'attack', targetType: 'unit'}), 'decoy not on unit attack');
ok(trapTriggers(T('DC01-010'), { type: 'attack', targetType: 'bastion'}), 'decoy on bastion');
ok(!trapTriggers(T('DC01-031'), { type: 'attack', attackIndexThisTurn: 1}), 'wraith not 1st attack');
ok(trapTriggers(T('DC01-031'), { type: 'attack', attackIndexThisTurn: 2}), 'wraith 2nd attack');
ok(trapTriggers(T('DC01-035'), { type: 'play', card: { type: '隨從', kw: '\u901f\u653b'}}), 'speed unit');
ok(!trapTriggers(T('DC01-035'), { type: 'play', card: { type: '隨從', kw: '—'}}), 'non-speed no');
ok(trapTriggers(T('DC01-036'), { type: 'play', card: { type: '法術', cost: 4}}), 'big spell');
ok(!trapTriggers(T('DC01-036'), { type: 'play', card: { type: '法術', cost: 3}}), 'small spell no');
ok(trapTriggers(T('DC04-006'), { type: 'play', playedCountThisTurn: 3}), '3rd card');
ok(!trapTriggers(T('DC04-006'), { type: 'play', playedCountThisTurn: 2}), '2nd card no');
ok(trapTriggers(T('TK01-012'), { type: 'draw', drawsThisTurn: 2}), 'draw 2');
ok(trapTriggers(T('NS01-016'), { type: 'allyDeath'}), 'ally death');
ok(trapTriggers(T('OM01-012'), { type: 'play', card: { type: '法術', text: '全場清場'}}), 'board wipe');
ok(!trapTriggers(T('UNKNOWN'), { type: 'attack'}), 'unknown never');
// 效果描述
ok(trapEffect(T('DC01-041')).cancelAttack && trapEffect(T('DC01-041')).freezeAttacker === 1, 'freeze');
ok(trapEffect(T('DC01-031')).destroyAttacker && trapEffect(T('DC01-031')).summon.hp === 3, 'wraith summon');
ok(trapEffect(T('DC01-016')).halveAndReflect, 'reflect');
ok(trapEffect(T('DC04-006')).cpuZeroAttackerSide, 'cpu zero');
// findTrap 找第一張符合者，非第一張
const found = findTrap([T('DC01-031'), T('DC01-041')], { type: 'attack', attackIndexThisTurn: 1});
ok(found && found.trap.id === 'DC01-041' && found.index === 1, 'skip non-matching');
// arena 同步：舊簡化 2 傷已移除、新引擎在場
const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
ok(!arena.split('陷阱完整觸發結算')[1].split('function play')[0].includes('damageUnit(u,2)'), 'old flat-2 removed from traps');
ok(arena.includes('function checkTraps') && arena.includes('DC01-002'), 'arena engine + hermes block');
ok(!/犧牲|主將|鵬洛客/.test(arena.split('陷阱完整觸發結算')[1].split('function play')[0]), 'canon wording');

// DC02-006 移動事件：換位產生 move 事件並觸發地雷
const mu={id:'A'}, mv={id:'B'}, units=[mu,mv];
const mr=moveUnit(units,mu,1);
ok(mr&&mr.from===0&&mr.to===1&&units[0]===mv&&units[1]===mu,'move swaps slots');
ok(trapTriggers(T('DC02-006'),mr.event),'mine triggers on move');
ok(trapEffect(T('DC02-006')).damageAttacker===3&&trapEffect(T('DC02-006')).cannotAttackThisTurn,'mine effect');
ok(moveUnit(units,mu,1)===null,'edge cannot move');
// DC03-007 淹沒：施加後攻擊觸發、不可移動、fresh 撐一回合後消退
const su={id:'C',atk:4}; applySubmerged(su);
ok(su.submerged===1&&trapTriggers(T('DC03-007'),{type:'attack',attacker:su}),'vortex triggers submerged attack');
ok(!trapTriggers(T('DC03-007'),{type:'attack',attacker:{id:'D'}}),'vortex not on dry attack');
ok(moveUnit([su,{id:'E'}],su,1)===null,'submerged cannot move');
ok(tickSubmerged(su)===1&&tickSubmerged(su)===0,'submerged lasts one owner turn');
ok(trapEffect(T('DC03-007')).cancelAttack&&trapEffect(T('DC03-007')).exileAttacker===1,'vortex effect');
ok(trapEffect(T('DC01-010')).knockback===1,'decoy knockback');
// 星輝用途：3 兌換抽1+護盾2，不足不可兌換
const sp={starlight:5}; const sr=spendStarlight(sp);
ok(STARLIGHT_COST===3&&sr.draw===1&&sr.bastionShield===2&&sp.starlight===2,'starlight spend');
ok(spendStarlight(sp)===null&&sp.starlight===2,'starlight insufficient');
// arena 同步：移動/淹沒/星輝 UI 與事件在場
ok(arena.includes('function moveSelected')&&arena.includes("type:'move'"),'arena move event');
ok(arena.includes('entryEffects')&&arena.includes('DC03-001')&&arena.includes('submergedFresh'),'arena submerged source');
ok(arena.includes('spendStarlightUi')&&arena.includes('pstarlight'),'arena starlight ui');
console.log(`test-traps: ${n} assertions passed`);
