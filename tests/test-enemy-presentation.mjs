import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { ENEMY_FX_SPEEDS, enemyFxDelay, summarizeEnemySteps, runEnemyPresentation } from '../src/engine/enemy-presentation.mjs';

let n = 0; const t = async (f) => { await f(); n++; };

await t(() => assert.equal(enemyFxDelay({}), ENEMY_FX_SPEEDS.normal));
await t(() => assert.equal(enemyFxDelay({ speed: ENEMY_FX_SPEEDS.fast }), 220));
await t(() => assert.equal(enemyFxDelay({ skip: true }), 0)); // 跳過只取消等待
await t(() => assert.equal(enemyFxDelay({ reducedMotion: true }), 0));
await t(() => assert.deepEqual(
  summarizeEnemySteps([{ kind: 'start', zh: '開始', en: 'Start' }, { kind: 'play', zh: '打出 A', en: 'Plays A' }]),
  [{ zh: '打出 A', en: 'Plays A' }]));
await t(async () => { // 佇列嚴格依序：出牌→覺醒→攻擊
  const order = [];
  const done = await runEnemyPresentation(
    ['play', 'awakening', 'attack'].map((kind) => ({ kind, run: () => order.push(kind) })),
    { wait: async () => order.push('wait') });
  assert.deepEqual(order, ['play', 'wait', 'awakening', 'wait', 'attack', 'wait']);
  assert.equal(done.length, 3);
});
await t(async () => { // 開新局中止舊佇列
  let live = true; const order = [];
  await runEnemyPresentation(
    [{ kind: 'play', run: () => { order.push('play'); live = false; } }, { kind: 'attack', run: () => order.push('attack') }],
    { shouldContinue: () => live });
  assert.deepEqual(order, ['play']);
});
await t(async () => { // run 回 false 的步驟不進摘要
  const done = await runEnemyPresentation([{ kind: 'play', run: () => false }, { kind: 'attack', run: () => {} }]);
  assert.deepEqual(done.map((s) => s.kind), ['attack']);
});

const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const modes = readFileSync(new URL('../arena/modes.js', import.meta.url), 'utf8');
const elements = readFileSync(new URL('../arena/elements.js', import.meta.url), 'utf8');
await t(() => assert.ok(arena.includes('id="enemyfx"') && arena.includes('enemyFxSkip()') && arena.includes('enemyFxToggleSpeed()')));
await t(() => assert.ok(arena.includes('async function endTurn()') && arena.includes("enemyFxStep(_fxToken,'play'")));
await t(() => assert.ok(arena.includes("enemyFxStep(_fxToken,'awakening'") && arena.includes("enemyFxStep(_fxToken,'secret'")));
await t(() => assert.ok(arena.includes("enemyFxStep(_fxToken,'starlight'") && arena.includes("enemyFxStep(_fxToken,'move'")));
await t(() => assert.ok(arena.includes("enemyFxStep(_fxToken,'attack'") && arena.includes('敵方上回合：')));
await t(() => assert.ok(arena.includes('ENEMY_FX.active') && arena.includes('body.enemyacting') && arena.includes('prefers-reduced-motion')));
await t(() => assert.ok(arena.includes('ENEMY_FX.token++') && arena.includes('陷阱觸發：'))); // 新局中止＋陷阱入摘要
await t(() => assert.ok(modes.includes('endTurn=async function(){await _e();'))); // 雙人輪替等演出完
await t(() => assert.ok(elements.includes('endTurn=async function()') && elements.includes('await _et();'))); // 回合後效果不提前
console.log(`test-enemy-presentation ${n}/${n} PASS`);
