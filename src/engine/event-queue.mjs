// 萬能卡牌 TCG 事件佇列＋回合狀態機（P0-6，2026-12-16）
// 目的：取代覺醒連擊／漩渦啟動／橫移／裝備被動的 if-else 硬接，
// 以型別化事件＋優先級＋連鎖上限統一結算；人／CPU／回放共用同一 reducer 路徑。
// 純函式、零相依、確定性：相同事件序列＋相同初始狀態 ⇒ 相同結果與紀錄（黃金回放）。

// ── 事件型別與預設優先級（數字小先結算）──────────────────────────────
// 回應/陷阱最先（可在傷害前介入）→ 狀態檢查/死亡 → 觸發（進場/攻擊/覺醒連擊）
// → 一般效果 → 回合流程。呼叫端可覆寫 priority，但不建議跨層亂序。
export const EVENT_PRIORITY = {
  response: 10,      // 回應窗口、反制
  trap: 20,          // 陷阱觸發（地雷/漩渦取消攻擊等）
  'state-check': 30, // 死亡、主堡歸零、勝負判定
  death: 30,
  trigger: 40,       // 進場/攻擊/受傷/覺醒連擊/裝備被動
  awakening: 40,
  effect: 50,        // 法術/啟動技能結算
  move: 50,          // 移動/橫移/擊退
  draw: 60,
  turn: 70,          // 回合開始/結束流程
};
export const EVENT_TYPES = Object.keys(EVENT_PRIORITY);

export const DEFAULT_MAX_CHAIN = 32; // 連鎖深度上限：防無限觸發迴圈
export const DEFAULT_MAX_QUEUE = 512;

// ── 事件佇列 ──────────────────────────────────────────────────────────
// event: { type, priority?, source?, target?, payload?, chainDepth? }
// handler(state, event, api) 可回傳新事件（單一或陣列）或呼叫 api.enqueue，
// 新事件自動 chainDepth+1；超過 maxChain 的事件被丟棄並記入 dropped，不靜默消失。
export function createEventQueue({ maxChain = DEFAULT_MAX_CHAIN, maxQueue = DEFAULT_MAX_QUEUE } = {}) {
  let seq = 0;
  const pending = [];
  const handlers = new Map();
  const log = [];     // 已結算紀錄（回放/除錯用）：{seq,type,priority,chainDepth,source}
  const dropped = []; // 超上限被丟棄：{type,chainDepth,reason}

  function enqueue(event) {
    if (!event || typeof event.type !== 'string' || !event.type)
      throw new Error('event.type 必填');
    const chainDepth = event.chainDepth ?? 0;
    if (chainDepth > maxChain) {
      dropped.push({ type: event.type, chainDepth, reason: `連鎖深度超過上限 ${maxChain}` });
      return null;
    }
    if (pending.length >= maxQueue) {
      dropped.push({ type: event.type, chainDepth, reason: `佇列長度超過上限 ${maxQueue}` });
      return null;
    }
    const e = {
      ...event,
      seq: ++seq,
      chainDepth,
      priority: event.priority ?? EVENT_PRIORITY[event.type] ?? EVENT_PRIORITY.effect,
    };
    pending.push(e);
    return e;
  }

  function on(type, handler) {
    if (!handlers.has(type)) handlers.set(type, []);
    handlers.get(type).push(handler);
    return () => { // 解除註冊
      const arr = handlers.get(type);
      const i = arr.indexOf(handler);
      if (i >= 0) arr.splice(i, 1);
    };
  }

  // 條件觸發器：when(state,event) 為真才執行 run；覺醒連擊/裝備被動以此註冊，
  // 不再散落在各結算函式裡。回傳解除函式。
  function addTrigger({ on: type, when, run, id } = {}) {
    if (!type || typeof run !== 'function') throw new Error('trigger 需 on 與 run');
    return on(type, (state, event, api) => {
      if (when && !when(state, event)) return undefined;
      return run(state, event, { ...api, triggerId: id });
    });
  }

  const byOrder = (a, b) => a.priority - b.priority || a.seq - b.seq;

  // 結算佇列至空（或 state.winner 已定且 stopOnWinner）。opts.onEvent(state,event)
  // 於每事件結算後呼叫（狀態檢查/呈現層動畫佇列掛點）。
  function drain(state, { stopOnWinner = true, onEvent } = {}) {
    let processed = 0;
    while (pending.length) {
      if (stopOnWinner && state && state.winner !== null && state.winner !== undefined) break;
      pending.sort(byOrder);
      const event = pending.shift();
      const api = {
        enqueue: (e) => enqueue({ ...e, chainDepth: (e.chainDepth ?? event.chainDepth + 1) }),
        queue: api_self,
      };
      for (const h of handlers.get(event.type) || []) {
        const out = h(state, event, api);
        if (out) for (const e of Array.isArray(out) ? out : [out])
          if (e && typeof e.type === 'string')
            enqueue({ ...e, chainDepth: e.chainDepth ?? event.chainDepth + 1 });
      }
      log.push({ seq: event.seq, type: event.type, priority: event.priority,
                 chainDepth: event.chainDepth, source: event.source ?? null });
      processed++;
      if (onEvent) onEvent(state, event);
    }
    return { processed, remaining: pending.length, dropped: dropped.length };
  }

  const api_self = { enqueue, on, addTrigger, drain,
                     get pending() { return pending.length; },
                     get log() { return log; },
                     get dropped() { return dropped; } };
  return api_self;
}

// ── 回合狀態機 ────────────────────────────────────────────────────────
// 階段：start（回復/CPU成長）→ draw（抽牌，空抽即敗由引擎判定）→ main（出牌/裝備/覺醒）
// → combat（攻擊/移動）→ end（清理/陷阱結算）→ 下一位 start。
// 合法轉移表外一律拒絕並回錯誤，不靜默跳階段。
export const TURN_PHASES = ['start', 'draw', 'main', 'combat', 'end'];
export const TURN_PHASE_LABEL = { start: '回合開始', draw: '抽牌', main: '主要', combat: '戰鬥', end: '結束' };
const TRANSITIONS = {
  start: ['draw'],
  draw: ['main'],
  main: ['combat', 'end'],   // 可跳過戰鬥直接結束
  combat: ['main', 'end'],   // 戰鬥後可回主要階段（LoR 式攻防後續出牌）
  end: ['start'],            // 交給下一位玩家
};
// 各階段允許的行動型別（呈現層據此啟用/停用按鈕，引擎據此驗證）
export const PHASE_ACTIONS = {
  start: [],
  draw: [],
  main: ['play', 'equip', 'awaken', 'secret-art', 'environment', 'trap', 'move', 'activate'],
  combat: ['attack', 'move', 'activate'],
  end: [],
};

export function createTurnMachine({ players = 2 } = {}) {
  let phase = 'start', active = 0, turn = 1;
  const history = [{ turn, active, phase }];
  function can(action) { return (PHASE_ACTIONS[phase] || []).includes(action); }
  function advance(to) {
    const next = to ?? TRANSITIONS[phase][0];
    if (!TRANSITIONS[phase].includes(next))
      return { ok: false, error: `非法階段轉移：${phase} → ${next}` };
    if (phase === 'end' && next === 'start') {
      active = (active + 1) % players;
      if (active === 0) turn++;
    }
    phase = next;
    history.push({ turn, active, phase });
    return { ok: true, phase, active, turn };
  }
  return {
    get phase() { return phase; },
    get active() { return active; },
    get turn() { return turn; },
    get history() { return history; },
    can, advance,
  };
}

// ── FSM 六步結算 × 事件佇列整合 ───────────────────────────────────────
// 與 battlefield.mjs 的 PHASE_ORDER 對齊：宣告→目標→回應窗口→結算→狀態檢查→清理。
// 回應窗口與結算步把事件入列並 drain，陷阱/觸發依優先級介入；狀態檢查步後若已分勝負即停。
export const RESOLUTION_PHASES = ['declare', 'target', 'response', 'resolve', 'state-check', 'cleanup'];

export function resolveWithQueue(state, queue, { action, events = [], apply, checkWinner, onPhase } = {}) {
  const steps = [];
  for (const phase of RESOLUTION_PHASES) {
    steps.push(phase);
    if (onPhase) onPhase(phase);
    else if (state.log) state.log.push(`[FSM ${phase}] ${action}`);
    if (phase === 'response') {
      for (const e of events.filter((x) => (x.priority ?? EVENT_PRIORITY[x.type] ?? 50) < EVENT_PRIORITY.effect))
        queue.enqueue(e);
      queue.drain(state);
    }
    if (phase === 'resolve') {
      if (apply) apply(state);
      for (const e of events.filter((x) => (x.priority ?? EVENT_PRIORITY[x.type] ?? 50) >= EVENT_PRIORITY.effect))
        queue.enqueue(e);
      queue.drain(state);
    }
    if (phase === 'state-check' && checkWinner) checkWinner(state);
    if (state.winner !== null && state.winner !== undefined && phase !== 'cleanup') {
      steps.push('cleanup');
      if (onPhase) onPhase('cleanup');
      break;
    }
  }
  return steps;
}

// ── 確定性回放 ────────────────────────────────────────────────────────
// 以相同初始狀態＋相同事件序列重跑；回傳最終狀態與結算紀錄，
// 供黃金回放測試逐格比對（種子洗牌由呼叫端以固定種子產生牌序後傳入）。
export function replay(initialState, events, register) {
  const state = structuredClone(initialState);
  const queue = createEventQueue();
  if (register) register(queue);
  for (const e of events) queue.enqueue(structuredClone(e));
  queue.drain(state);
  return { state, log: queue.log, dropped: queue.dropped };
}
