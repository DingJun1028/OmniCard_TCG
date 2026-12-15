import assert from 'node:assert';
import { readFileSync} from 'node:fs';
import { TRAP_IDS, trapTriggers, trapEffect, findTrap} from '../src/traps/traps.mjs';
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
ok(!arena.includes('damageUnit(u,2)'), 'old flat-2 removed');
ok(arena.includes('function checkTraps') && arena.includes('DC01-002'), 'arena engine + hermes block');
ok(!/犧牲|主將|鵬洛客/.test(arena.split('陷阱完整觸發結算')[1].split('function play')[0]), 'canon wording');
console.log(`test-traps: ${n} assertions passed`);
