import assert from 'node:assert';
import { createEventQueue, createTurnMachine, resolveWithQueue, replay, EVENT_PRIORITY } from '../src/engine/event-queue.mjs';
let n = 0; const t = (f) => { f(); n++; };

// 優先級：陷阱先於效果、同優先級 FIFO
t(() => {
  const q = createEventQueue(); const order = [];
  for (const ty of ['effect', 'trap', 'trigger']) q.on(ty, () => order.push(ty));
  q.enqueue({ type: 'effect' }); q.enqueue({ type: 'trigger' }); q.enqueue({ type: 'trap' });
  q.drain({});
  assert.deepEqual(order, ['trap', 'trigger', 'effect']);
  assert.ok(EVENT_PRIORITY.trap < EVENT_PRIORITY.effect);
});
// 連鎖：handler 回傳事件自動 chainDepth+1 並續結算（覺醒連擊型）
t(() => {
  const q = createEventQueue(); const s = { hits: 0 };
  q.on('awakening', () => ({ type: 'trigger' }));
  q.on('trigger', (st) => { st.hits++; });
  q.enqueue({ type: 'awakening' }); q.drain(s);
  assert.equal(s.hits, 1);
  assert.equal(q.log[1].chainDepth, 1);
});
// 連鎖上限：無限自觸發被截斷且記入 dropped，不掛死
t(() => {
  const q = createEventQueue({ maxChain: 5 });
  q.on('trigger', () => ({ type: 'trigger' }));
  q.enqueue({ type: 'trigger' });
  const r = q.drain({});
  assert.equal(r.processed, 6); // depth 0..5
  assert.equal(q.dropped.length, 1);
});
// 條件觸發器：when 不符不執行（裝備被動型）
t(() => {
  const q = createEventQueue(); const s = { bonus: 0, equipped: false };
  q.addTrigger({ on: 'trigger', when: (st) => st.equipped, run: (st) => { st.bonus++; } });
  q.enqueue({ type: 'trigger' }); q.drain(s);
  assert.equal(s.bonus, 0);
  s.equipped = true; q.enqueue({ type: 'trigger' }); q.drain(s);
  assert.equal(s.bonus, 1);
});
// 勝負已定即停結算
t(() => {
  const q = createEventQueue(); const s = { winner: 0, hits: 0 };
  q.on('effect', (st) => { st.hits++; });
  q.enqueue({ type: 'effect' }); q.drain(s);
  assert.equal(s.hits, 0);
});
// 回合狀態機：合法路徑、跳戰鬥、戰鬥回主要、換手與回合遞增
t(() => {
  const m = createTurnMachine();
  assert.equal(m.phase, 'start'); assert.equal(m.can('play'), false);
  m.advance(); m.advance(); // draw → main
  assert.equal(m.can('play'), true); assert.equal(m.can('attack'), false);
  m.advance('combat'); assert.equal(m.can('attack'), true);
  m.advance('main'); m.advance('end'); m.advance(); // 交給玩家 1
  assert.equal(m.active, 1); assert.equal(m.turn, 1);
  m.advance(); m.advance(); m.advance('end'); m.advance();
  assert.equal(m.active, 0); assert.equal(m.turn, 2);
});
// 非法轉移被拒
t(() => {
  const m = createTurnMachine();
  assert.equal(m.advance('combat').ok, false);
  assert.equal(m.phase, 'start');
});
// FSM 六步整合：回應步先結算陷阱、結算步套用效果
t(() => {
  const q = createEventQueue(); const s = { log: [], hp: 10, winner: null };
  q.on('trap', (st) => { st.hp -= 2; });
  const steps = resolveWithQueue(s, q, {
    action: '攻擊', events: [{ type: 'trap' }],
    apply: (st) => { st.hp -= 3; },
  });
  assert.deepEqual(steps, ['declare', 'target', 'response', 'resolve', 'state-check', 'cleanup']);
  assert.equal(s.hp, 5);
});
// 確定性回放：同序列兩次結果與紀錄一致
t(() => {
  const reg = (q) => q.on('effect', (st, e) => { st.total += e.payload; });
  const evs = [{ type: 'effect', payload: 2 }, { type: 'effect', payload: 3 }];
  const a = replay({ total: 0, winner: null }, evs, reg);
  const b = replay({ total: 0, winner: null }, evs, reg);
  assert.equal(a.state.total, 5);
  assert.deepEqual(a.log, b.log);
});
console.log(`test-event-queue ${n}/${n} PASS`);
