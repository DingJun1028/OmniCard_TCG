import assert from 'node:assert';
import fs from 'node:fs';
import { SECOND_PLAYER_TRIAL, SECOND_PLAYER_TRIAL_VARIANTS, resolveSecondPlayerTrial, applySecondPlayerTrial } from '../src/engine/second-player-trial.mjs';

// 試行定版值：護盾+2、額外抽1、明標 trial
assert.equal(SECOND_PLAYER_TRIAL.shield, 2);
assert.equal(SECOND_PLAYER_TRIAL.extraDraw, 1);
assert.equal(SECOND_PLAYER_TRIAL.status, 'trial');

// 後手開局：起手 5 → 6、護盾 0 → 2、牌庫 -1
const second = { hp: 30, shield: 0, hand: ['a', 'b', 'c', 'd', 'e'], deck: ['x', 'y', 'z'] };
const summary = applySecondPlayerTrial(second);
assert.equal(second.shield, 2);
assert.equal(second.hand.length, 6);
assert.equal(second.deck.length, 2);
assert.deepEqual(summary, {
  id: SECOND_PLAYER_TRIAL.id, status: 'trial', shield: 2, drawn: 1, handSize: 6,
});

// 護盾疊加不覆寫（既有護盾保留）
const stacked = { hp: 30, shield: 3, hand: [], deck: ['x'] };
applySecondPlayerTrial(stacked);
assert.equal(stacked.shield, 5);

// 牌庫空時不爆、不假抽
const empty = { hp: 30, shield: 0, hand: [], deck: [] };
assert.equal(applySecondPlayerTrial(empty).drawn, 0);
assert.equal(empty.shield, 2);

// 壞輸入丟錯
assert.throws(() => applySecondPlayerTrial(null), TypeError);
assert.throws(() => applySecondPlayerTrial({ hand: [] }), TypeError);

// 競技場內嵌同步：套用於後手（敵方）、log 明標試行、教學局重置排除
const arena = fs.readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
assert.ok(arena.includes('SECOND_PLAYER_TRIAL'));
assert.ok(arena.includes('applySecondPlayerTrial(G.e,secondTrial)'));
assert.ok(arena.includes('resolveSecondPlayerTrial'));
assert.ok(arena.includes('後手補償試行'));
assert.ok(arena.includes('G.e.shield=0')); // 首局腳本教學局重置，不吃試行補償
assert.ok(!arena.match(/主將|犧牲|鵬洛客|Planeswalker/));

// 平衡匯入判讀同步：試行已上線，不再寫「待裁決」
for (const rel of ['../arena/balance-import.js', '../src/engine/balance-import.mjs']) {
  const src = fs.readFileSync(new URL(rel, import.meta.url), 'utf8');
  assert.ok(src.includes('護盾+2＋抽1 試行'), rel);
  assert.ok(!src.includes('可小步試後手護盾+2 單一變量，待 DingJun 裁決'), rel);
}

// 非正典進帶試驗：預設關閉＝現行 #170；兩組可切換、取代不疊加
assert.equal(resolveSecondPlayerTrial(undefined), SECOND_PLAYER_TRIAL);
assert.equal(resolveSecondPlayerTrial('off'), SECOND_PLAYER_TRIAL);
assert.equal(resolveSecondPlayerTrial('unknown'), SECOND_PLAYER_TRIAL);
for (const k of ['constructor','toString','__proto__','hasOwnProperty']) assert.equal(resolveSecondPlayerTrial(k), SECOND_PLAYER_TRIAL, k);
assert.ok(arena.includes('pinTrialOff:true')); // Daily Challenge 釘現行組別
assert.ok(arena.includes('G.secondTrial.id')); // 匯出帶 trial ID
for (const [key, shield, extraDraw, hand] of [['shield6-draw2', 6, 2, 7], ['shield10-draw1', 10, 1, 6]]) {
  const trial = resolveSecondPlayerTrial(key);
  assert.equal(trial, SECOND_PLAYER_TRIAL_VARIANTS[key]);
  assert.equal(trial.status, 'trial-variant');
  const p = { hp: 30, shield: 0, hand: ['a', 'b', 'c', 'd', 'e'], deck: ['x', 'y', 'z'] };
  const sum = applySecondPlayerTrial(p, trial);
  assert.equal(p.shield, shield); // 取代現行 +2，不疊加成 shield+2
  assert.equal(p.hand.length, hand);
  assert.equal(sum.drawn, extraDraw);
  assert.ok(arena.includes(key), key);
}
assert.ok(arena.includes('secondTrial=shield6-draw2'));

console.log('second-player-trial ok shield+2/extra-draw1/trial-flag/arena-sync/tutorial-excluded/variants-default-off');
