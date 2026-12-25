import assert from 'node:assert';
import fs from 'node:fs';
import { SECOND_PLAYER_TRIAL, applySecondPlayerTrial } from '../src/engine/second-player-trial.mjs';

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
assert.ok(arena.includes('applySecondPlayerTrial(G.e)'));
assert.ok(arena.includes('後手補償試行'));
assert.ok(arena.includes('G.e.shield=0')); // 首局腳本教學局重置，不吃試行補償
assert.ok(!arena.match(/主將|犧牲|鵬洛客|Planeswalker/));

// 平衡匯入判讀同步：試行已上線，不再寫「待裁決」
for (const rel of ['../arena/balance-import.js', '../src/engine/balance-import.mjs']) {
  const src = fs.readFileSync(new URL(rel, import.meta.url), 'utf8');
  assert.ok(src.includes('護盾+2＋抽1 試行'), rel);
  assert.ok(!src.includes('可小步試後手護盾+2 單一變量，待 DingJun 裁決'), rel);
}

console.log('second-player-trial ok shield+2/extra-draw1/trial-flag/arena-sync/tutorial-excluded');
