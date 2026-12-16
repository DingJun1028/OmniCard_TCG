import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createTriggerRegistry, registerTrapTriggers, registerApolloCombo,
  GAME_EVENT, SEAL_EVENT } from '../src/engine/trigger-registry.mjs';
import { EVENT_PRIORITY } from '../src/engine/event-queue.mjs';
const require = createRequire(import.meta.url);
const Arena = require('../arena/event-queue.js');
let n = 0; const t = (f) => { f(); n++; };
const trap = (id, name, text) => ({ id, name, text, type: '符文陷阱' });

// 陷阱註冊：蓋放序第一張符合者觸發、once 進墓地、其餘保留、劇情句附卡面敘述
t(() => {
  const def = { traps: [trap('DC01-010', '水星全息殘影', '攻擊主堡時取消攻擊'),
    trap('DC01-041', '零度封閉網', '對手攻擊時凍結攻擊單位 1 回合')], grave: [] };
  const reg = createTriggerRegistry(); const applied = [];
  registerTrapTriggers(reg, { owner: def, applyTrap: (tr, eff) => { applied.push(tr.id); return eff; } });
  const r = reg.dispatch({ winner: null }, GAME_EVENT,
    { type: 'attack', targetType: 'bastion', attacker: { id: 'X' } });
  assert.deepEqual(applied, ['DC01-010']);
  assert.equal(def.traps.length, 1); assert.equal(def.grave[0].id, 'DC01-010');
  assert.ok(r.fired[0].story.includes('水星全息殘影'));
  assert.equal(reg.queue.log[0].priority, EVENT_PRIORITY.trap);
  // 再次攻擊：剩下的零度封閉網觸發
  reg.dispatch({ winner: null }, GAME_EVENT, { type: 'attack', targetType: 'unit', attacker: {} });
  assert.deepEqual(applied, ['DC01-010', 'DC01-041']);
  assert.equal(def.traps.length, 0);
});
// 條件不符不觸發；blocked（DC01-002）全數保留
t(() => {
  const def = { traps: [trap('DC02-006', '烈焰反衝地雷', '移動時 3 傷')], grave: [] };
  const reg = createTriggerRegistry();
  registerTrapTriggers(reg, { owner: def, blocked: () => true, applyTrap: () => ({}) });
  assert.equal(reg.dispatch({ winner: null }, GAME_EVENT, { type: 'move', attacker: {} }).fired.length, 0);
  assert.equal(def.traps.length, 1);
  const reg2 = createTriggerRegistry();
  registerTrapTriggers(reg2, { owner: def, applyTrap: () => ({}) });
  assert.equal(reg2.dispatch({ winner: null }, GAME_EVENT, { type: 'attack', attacker: {} }).fired.length, 0);
  assert.equal(reg2.dispatch({ winner: null }, GAME_EVENT, { type: 'move', attacker: {} }).fired.length, 1);
});
// 連攜註冊：seal-applied 觸發、每回合限 1 次、劇情融合
t(() => {
  const apollo = { id: 'DC01-018', awakened: true, curHp: 5, attacksLeft: 0, atkd: true };
  const pl = { units: [apollo] }; const logs = [];
  const reg = createTriggerRegistry();
  registerApolloCombo(reg, { player: pl, log: (m) => logs.push(m) });
  const r = reg.dispatch({ winner: null }, SEAL_EVENT, { source: 'DC01-001' });
  assert.equal(r.fired.length, 1); assert.ok(r.fired[0].story.includes('日珥信標'));
  assert.equal(apollo.attacksLeft, 1); assert.equal(apollo.atkd, false);
  assert.equal(reg.dispatch({ winner: null }, SEAL_EVENT, {}).fired.length, 0);
  assert.equal(logs.length, 1);
});
// 優先級：同一佇列 trap 先於 trigger 先於 effect；重複 id 拒絕；unregister 生效
t(() => {
  const reg = createTriggerRegistry(); const order = [];
  reg.register({ id: 'e', on: 'x', run: () => order.push('effect') });
  reg.register({ id: 't', on: 'x', run: () => order.push('trap') });
  reg.queue.enqueue({ type: 'x', priority: EVENT_PRIORITY.effect });
  // 以 dispatch 兩筆不同優先級事件驗證排序
  const reg2 = createTriggerRegistry(); const o2 = [];
  reg2.register({ id: 'a', on: 'effect', run: () => o2.push('effect') });
  reg2.register({ id: 'b', on: GAME_EVENT, run: () => o2.push('trap') });
  reg2.queue.enqueue({ type: 'effect' });
  reg2.queue.enqueue({ type: GAME_EVENT, priority: EVENT_PRIORITY.trap });
  reg2.queue.drain({ winner: null });
  assert.deepEqual(o2, ['trap', 'effect']);
  assert.throws(() => reg.register({ id: 'e', on: 'x', run: () => {} }), /重複/);
  const e = reg.register({ id: 'u', on: 'y', run: () => order.push('u') });
  e.unregister(); reg.dispatch({ winner: null }, 'y', {});
  assert.ok(!order.includes('u'));
});
// arena 鏡像：OmniTriggers 同行為 + index 接線
t(() => {
  const def = { traps: [trap('DC01-041', '零度封閉網', '凍結')], grave: [] };
  const reg = Arena.createTriggerRegistry(Arena.createEventQueue());
  Arena.registerTrapTriggers(reg, { owner: def,
    trapTriggers: (tr, ev) => ev.type === 'attack', trapEffect: () => ({ cancelAttack: true }),
    applyTrap: (tr, eff) => eff });
  const r = reg.dispatch({ winner: null }, 'game-event', { type: 'attack' });
  assert.equal(r.fired.length, 1); assert.equal(r.event.trapEffect.cancelAttack, true);
  assert.equal(def.grave.length, 1);
  const idx = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
  for (const s of ['OmniTriggers.createTriggerRegistry', 'registerTrapTriggers',
    'registerApolloCombo', 'applyTrapEffect', "'seal-applied'", "'game-event'"])
    assert.ok(idx.includes(s), 'arena 接線 ' + s);
});
console.log(`test-trigger-registry ${n}/${n} PASS`);
