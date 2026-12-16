// 完整觸發註冊（陷阱／連攜進事件佇列，2026-12-16）
// 陷阱不再於 apply 內即時硬接、連攜不再散落呼叫：皆註冊為條件 trigger，
// 遊戲事件入列後依優先級結算（trap 20 先於 trigger 40 先於 effect 50），
// 同優先級依註冊序（蓋放序）FIFO，確定性可回放。劇情與卡面敘述融合：
// 每筆觸發附 story 句（信物／機制意象），結算時隨 log 回報。
import { createEventQueue, EVENT_PRIORITY} from './event-queue.mjs';
import { trapTriggers, trapEffect} from '../traps/traps.mjs';
import { apolloCombo} from '../awakening/awakening.mjs';

export const GAME_EVENT = 'game-event'; // attack/play/draw/allyDeath/move
export const SEAL_EVENT = 'seal-applied'; // 荷米斯施加

// 觸發註冊表：register({id,on,when,run,once,story})；dispatch 入列+drain 回 fired。
export function createTriggerRegistry(queue = createEventQueue()) {
const entries = [];
function register({ id, on, when, run, once = false, story = ''} = {}) {
if (!id ||!on || typeof run!== 'function') throw new Error('trigger 需 id/on/run');
if (entries.some((e) => e.id === id && e.active)) throw new Error('trigger id 重複：' + id);
const entry = { id, on, once, story, active: true, fired: 0};
const off = queue.addTrigger({
on, id,
when: (state, event) => entry.active && (!when || when(state, event)),
run: (state, event, api) => {
entry.fired++;
if (once) entry.active = false;
event.fired = event.fired || [];
event.fired.push({ id, story});
return run(state, event, api);
},
});
entry.unregister = () => { entry.active = false; off();};
entries.push(entry);
return entry;
}
function dispatch(state, type, payload = {}, opts = {}) {
const event = queue.enqueue({ type, payload, source: opts.source?? null,
priority: opts.priority?? (type === GAME_EVENT? EVENT_PRIORITY.trap
: type === SEAL_EVENT? EVENT_PRIORITY.trigger: undefined)});
if (!event) return { fired: [], dropped: queue.dropped.length};
queue.drain(state, opts.drainOpts);
return { fired: event.fired || [], event};
}
return { queue, register, dispatch,
get entries() { return entries.map(({ id, on, once, story, active, fired}) =>
({ id, on, once, story, active, fired}));}};
}

// 陷阱註冊：def 持有方每張蓋放陷阱註冊 once trigger；單一遊戲事件只觸發
// 第一張符合條件者（蓋放序），觸發後移出陷阱區進墓地（applyTrap 套用效果）。
// blocked() 為真（DC01-002 零度潛行在觸發方場上）全數不觸發，陷阱保留。
export function registerTrapTriggers(registry, { owner, blocked = () => false,
applyTrap, storyOf = (t) => '陷阱「' + t.name + '」自蓋放處翻開：' + (t.text || '')} = {}) {
if (!owner ||!Array.isArray(owner.traps) || typeof applyTrap!== 'function')
throw new Error('registerTrapTriggers 需 owner.traps 與 applyTrap');
return owner.traps.map((trap, i) => registry.register({
id: 'trap:' + trap.id + ':' + i, on: GAME_EVENT, once: true, story: storyOf(trap),
when: (state, event) =>!event.trapFired &&!blocked()
&& owner.traps.includes(trap) && trapTriggers(trap, event.payload),
run: (state, event) => {
event.trapFired = trap.id;
owner.traps.splice(owner.traps.indexOf(trap), 1);
owner.grave = owner.grave || []; owner.grave.push(trap);
event.trapEffect = applyTrap(trap, trapEffect(trap), event.payload, state);
},
}));
}

// 連攜註冊：DC01-018 阿波羅於荷米斯施加（seal-applied）時觸發，
// 每回合限 1 次由 apolloCombo 本身守門；劇情：封緘落印即日輪審判。
export function registerApolloCombo(registry, { player, log = () => {}} = {}) {
return registry.register({
id: 'combo:DC01-018', on: SEAL_EVENT,
story: '連攜・日珥信標：荷米斯封緘落印，阿波羅免費追擊 1 次（日輪審判不待回合）',
when: () => player.units.some((u) => u.id === 'DC01-018' && u.awakened
&& u.curHp > 0 &&!u.comboUsedThisTurn),
run: (state, event) => { event.comboResult = apolloCombo(player, log);},
});
}
