import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const OmniQueue = require('../arena/event-queue.js');
const { createStore } = require('../arena/save-store.js');
let n = 0; const t = (f) => { f(); n++; };
const idx = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');

// 瀏覽器版佇列：優先級與 FSM 六步（onPhase 雙語 log 掛點）
t(() => {
  const q = OmniQueue.createEventQueue(); const order = [];
  for (const ty of ['effect', 'trap', 'trigger']) q.on(ty, () => order.push(ty));
  q.enqueue({ type: 'effect' }); q.enqueue({ type: 'trigger' }); q.enqueue({ type: 'trap' });
  q.drain({});
  assert.deepEqual(order, ['trap', 'trigger', 'effect']);
});
t(() => {
  const q = OmniQueue.createEventQueue();
  const s = { hp: 10, winner: null, queueLog: [] };
  q.on('effect', (st, ev) => st.queueLog.push(ev.source));
  const phases = [];
  const steps = OmniQueue.resolveWithQueue(s, q, {
    action: '攻擊', events: [{ type: 'effect', source: '攻擊' }],
    apply: (st) => { st.hp -= 3; },
    checkWinner: (st) => { if (st.hp <= 0) st.winner = 'x'; },
    onPhase: (p) => phases.push(p),
  });
  assert.deepEqual(steps, OmniQueue.RESOLUTION_PHASES);
  assert.deepEqual(phases, OmniQueue.RESOLUTION_PHASES);
  assert.equal(s.hp, 7);
  assert.deepEqual(s.queueLog, ['攻擊']);
});
t(() => { // 勝負於狀態檢查步定案後仍補清理步 log
  const q = OmniQueue.createEventQueue();
  const s = { hp: 3, winner: null };
  const phases = [];
  OmniQueue.resolveWithQueue(s, q, {
    action: '攻擊', apply: (st) => { st.hp = 0; },
    checkWinner: (st) => { if (st.hp <= 0) st.winner = '你獲勝！'; },
    onPhase: (p) => phases.push(p),
  });
  assert.equal(phases[phases.length - 1], 'cleanup');
  assert.equal(s.winner, '你獲勝！');
});

// arena 接線：載入模組、fsm 走 resolveWithQueue、種子驅動洗牌
t(() => {
  assert.ok(idx.includes('<script src="event-queue.js"></script>'));
  assert.ok(idx.includes('window.OmniQueue.resolveWithQueue(G,ARENA_QUEUE'));
  assert.ok(idx.includes("events:[{type:'effect',source:a}]"));
  assert.ok(idx.includes('function mulberry32(seed)'));
  assert.ok(idx.includes('GAME_RNG=mulberry32(GAME_SEED)'));
  assert.ok(!idx.includes('sh=a=>a.sort(()=>Math.random()'), '洗牌不得再用未種子化 sort');
  assert.ok(idx.includes('newGame(cfg.seed,{pinTrialOff:true})'), '每日挑戰以固定種子開局');
  assert.ok(idx.includes('_newGameOrig(seed,opts)') && idx.includes('_newGameShare(seed,opts)'),
    'newGame 包裝層須透傳種子');
});

// replay seed 入存檔白名單且可匯出入
t(() => {
  const mem = () => { const m = new Map(); return {
    getItem: (k) => m.has(k) ? m.get(k) : null,
    setItem: (k, v) => m.set(k, String(v)) }; };
  const a = mem(), b = mem(), sa = createStore(a), sb = createStore(b);
  assert.ok(sa.DATA_KEYS.includes('omnicard.replaySeed.v1'));
  sa.save('omnicard.replaySeed.v1', { version: 1, seed: 123456789 });
  assert.equal(sb.importAll(sa.exportAll()), 1);
  assert.equal(sb.load('omnicard.replaySeed.v1').seed, 123456789);
  assert.ok(idx.includes("OmniSave.save('omnicard.replaySeed.v1'"));
  assert.ok(idx.includes('seed:(G.replaySeed>>>0)'), '每步回放紀錄含種子');
  assert.ok(idx.includes('seed:num(x.seed)>>>0'), '回放 sanitize 保留種子');
});
console.log(`test-arena-queue-seed ${n}/${n} PASS`);
