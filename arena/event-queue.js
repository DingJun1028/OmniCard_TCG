/* 事件佇列瀏覽器版（同步 src/engine/event-queue.mjs；docs/EVENT-QUEUE.md）
   arena 結算 fsm() 改走 resolveWithQueue：宣告→目標→回應窗口→結算→狀態檢查→清理，
   effect 事件於結算步後依優先級 drain 並記入 G.queueLog；陷阱/連攜已完整註冊 trigger 進佇列（OmniTriggers，同步 src/engine/trigger-registry.mjs），行為與數值不變。 */
(function (root) {
  'use strict';
  var EVENT_PRIORITY = {
    response: 10, trap: 20, 'state-check': 30, death: 30,
    trigger: 40, awakening: 40, effect: 50, move: 50, draw: 60, turn: 70,
  };
  var RESOLUTION_PHASES = ['declare', 'target', 'response', 'resolve', 'state-check', 'cleanup'];
  function createEventQueue(opts) {
    opts = opts || {};
    var maxChain = opts.maxChain == null ? 32 : opts.maxChain;
    var maxQueue = opts.maxQueue == null ? 512 : opts.maxQueue;
    var seq = 0, pending = [], handlers = {}, log = [], dropped = [];
    function enqueue(event) {
      if (!event || typeof event.type !== 'string' || !event.type) throw new Error('event.type 必填');
      var chainDepth = event.chainDepth == null ? 0 : event.chainDepth;
      if (chainDepth > maxChain) { dropped.push({ type: event.type, chainDepth: chainDepth, reason: '連鎖深度超過上限 ' + maxChain }); return null; }
      if (pending.length >= maxQueue) { dropped.push({ type: event.type, chainDepth: chainDepth, reason: '佇列長度超過上限 ' + maxQueue }); return null; }
      var e = Object.assign({}, event, {
        seq: ++seq, chainDepth: chainDepth,
        priority: event.priority == null
          ? (EVENT_PRIORITY[event.type] == null ? EVENT_PRIORITY.effect : EVENT_PRIORITY[event.type])
          : event.priority,
      });
      pending.push(e);
      return e;
    }
    function on(type, handler) {
      (handlers[type] = handlers[type] || []).push(handler);
      return function () {
        var arr = handlers[type], i = arr.indexOf(handler);
        if (i >= 0) arr.splice(i, 1);
      };
    }
    function drain(state, opts2) {
      opts2 = opts2 || {};
      var stopOnWinner = opts2.stopOnWinner !== false, processed = 0;
      while (pending.length) {
        if (stopOnWinner && state && state.winner !== null && state.winner !== undefined) break;
        pending.sort(function (a, b) { return a.priority - b.priority || a.seq - b.seq; });
        var event = pending.shift();
        var api = {
          enqueue: function (e) {
            return enqueue(Object.assign({}, e, {
              chainDepth: e.chainDepth == null ? event.chainDepth + 1 : e.chainDepth,
            }));
          },
          queue: apiSelf,
        };
        (handlers[event.type] || []).forEach(function (h) {
          var out = h(state, event, api);
          if (out) (Array.isArray(out) ? out : [out]).forEach(function (e) {
            if (e && typeof e.type === 'string')
              enqueue(Object.assign({}, e, {
                chainDepth: e.chainDepth == null ? event.chainDepth + 1 : e.chainDepth,
              }));
          });
        });
        log.push({ seq: event.seq, type: event.type, priority: event.priority,
                   chainDepth: event.chainDepth, source: event.source == null ? null : event.source });
        processed++;
        if (opts2.onEvent) opts2.onEvent(state, event);
      }
      return { processed: processed, remaining: pending.length, dropped: dropped.length };
    }
    function addTrigger(t) {
      if (!t || !t.on || typeof t.run !== 'function') throw new Error('trigger 需 on 與 run');
      return on(t.on, function (state, event, api) {
        if (t.when && !t.when(state, event)) return undefined;
        return t.run(state, event, Object.assign({}, api, { triggerId: t.id }));
      });
    }
    var apiSelf = { enqueue: enqueue, on: on, addTrigger: addTrigger, drain: drain,
      get pending() { return pending.length; },
      get log() { return log; },
      get dropped() { return dropped; } };
    return apiSelf;
  }
  function resolveWithQueue(state, queue, opts) {
    opts = opts || {};
    var action = opts.action, events = opts.events || [], apply = opts.apply,
        checkWinner = opts.checkWinner, onPhase = opts.onPhase, steps = [];
    function prio(x) {
      return x.priority == null
        ? (EVENT_PRIORITY[x.type] == null ? 50 : EVENT_PRIORITY[x.type]) : x.priority;
    }
    for (var i = 0; i < RESOLUTION_PHASES.length; i++) {
      var phase = RESOLUTION_PHASES[i];
      steps.push(phase);
      if (onPhase) onPhase(phase);
      else if (state && state.log) state.log.push('[FSM ' + phase + '] ' + action);
      if (phase === 'response') {
        events.filter(function (x) { return prio(x) < EVENT_PRIORITY.effect; })
          .forEach(function (e) { queue.enqueue(e); });
        queue.drain(state);
      }
      if (phase === 'resolve') {
        if (apply) apply(state);
        events.filter(function (x) { return prio(x) >= EVENT_PRIORITY.effect; })
          .forEach(function (e) { queue.enqueue(e); });
        queue.drain(state);
      }
      if (phase === 'state-check' && checkWinner) checkWinner(state);
      if (state && state.winner !== null && state.winner !== undefined && phase !== 'cleanup') {
        if (phase !== 'state-check' || steps[steps.length - 1] !== 'cleanup') {
          steps.push('cleanup');
          if (onPhase) onPhase('cleanup');
          else if (state.log) state.log.push('[FSM cleanup] ' + action);
        }
        break;
      }
    }
    return steps;
  }

  /* 完整觸發註冊（同步 src/engine/trigger-registry.mjs）：陷阱/連攜註冊為
     條件 trigger，遊戲事件入列依優先級結算，劇情句隨 fired 回報。 */
  function createTriggerRegistry(queue) {
    queue = queue || createEventQueue();
    var entries = [];
    function register(t) {
      if (!t || !t.id || !t.on || typeof t.run !== 'function') throw new Error('trigger 需 id/on/run');
      if (entries.some(function (e) { return e.id === t.id && e.active; }))
        throw new Error('trigger id 重複：' + t.id);
      var entry = { id: t.id, on: t.on, once: !!t.once, story: t.story || '', active: true, fired: 0 };
      var off = queue.addTrigger({ on: t.on, id: t.id,
        when: function (state, event) { return entry.active && (!t.when || t.when(state, event)); },
        run: function (state, event, api) {
          entry.fired++; if (entry.once) entry.active = false;
          (event.fired = event.fired || []).push({ id: t.id, story: entry.story });
          return t.run(state, event, api);
        } });
      entry.unregister = function () { entry.active = false; off(); };
      entries.push(entry); return entry;
    }
    function dispatch(state, type, payload, opts) {
      opts = opts || {};
      var event = queue.enqueue({ type: type, payload: payload || {}, source: opts.source == null ? null : opts.source,
        priority: opts.priority == null
          ? (type === 'game-event' ? EVENT_PRIORITY.trap
            : type === 'seal-applied' ? EVENT_PRIORITY.trigger : undefined)
          : opts.priority });
      if (!event) return { fired: [], dropped: queue.dropped.length };
      queue.drain(state, opts.drainOpts);
      return { fired: event.fired || [], event: event };
    }
    return { queue: queue, register: register, dispatch: dispatch,
      get entries() { return entries; } };
  }
  function registerTrapTriggers(registry, o) {
    return o.owner.traps.map(function (trap, i) {
      return registry.register({ id: 'trap:' + trap.id + ':' + i, on: 'game-event', once: true,
        story: o.storyOf ? o.storyOf(trap) : '陷阱「' + trap.name + '」自蓋放處翻開：' + (trap.text || ''),
        when: function (state, event) {
          return !event.trapFired && !(o.blocked && o.blocked())
            && o.owner.traps.indexOf(trap) >= 0 && o.trapTriggers(trap, event.payload);
        },
        run: function (state, event) {
          event.trapFired = trap.id;
          o.owner.traps.splice(o.owner.traps.indexOf(trap), 1);
          (o.owner.grave = o.owner.grave || []).push(trap);
          event.trapEffect = o.applyTrap(trap, o.trapEffect(trap), event.payload, state);
        } });
    });
  }
  function registerApolloCombo(registry, o) {
    return registry.register({ id: 'combo:DC01-018', on: 'seal-applied',
      story: '連攜・日珥信標：荷米斯封緘落印，阿波羅免費追擊 1 次（日輪審判不待回合）',
      when: function () { return o.player.units.some(function (u) {
        return u.id === 'DC01-018' && u.awakened && u.curHp > 0 && !u.comboUsedThisTurn; }); },
      run: function (state, event) { event.comboResult = o.applyCombo(); } });
  }
  var api = { EVENT_PRIORITY: EVENT_PRIORITY, RESOLUTION_PHASES: RESOLUTION_PHASES,
              createEventQueue: createEventQueue, resolveWithQueue: resolveWithQueue,
              createTriggerRegistry: createTriggerRegistry,
              registerTrapTriggers: registerTrapTriggers,
              registerApolloCombo: registerApolloCombo };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) { root.OmniQueue = api; root.OmniTriggers = api; }
})(typeof window !== 'undefined' ? window : null);
