import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { mulberry32, openingHand, selectiveMulligan, recommendMulligan, handQuality, simulateOpening } from '../src/engine/mulligan.mjs';
let n = 0; const t = (f) => { f(); n++; };
const deck30 = [0,1,1,1,1,1,1,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,4,4,4,4,5,5,6,6]; // 平均 2.70 費代表曲線

t(() => { const { hand, deck } = openingHand(deck30, { rng: mulberry32(1) }); assert.equal(hand.length, 5); assert.equal(deck.length, 25); });
t(() => { const a = openingHand(deck30, { rng: mulberry32(7) }).hand; const b = openingHand(deck30, { rng: mulberry32(7) }).hand; assert.deepEqual(a, b); }); // 種子可重現
t(() => { const { hand, deck, replaced } = selectiveMulligan([1,2,6,6,3], deck30.slice(5), [2,3], mulberry32(3)); assert.equal(hand.length, 5); assert.equal(deck.length, 25); assert.equal(replaced, 2); assert.deepEqual(hand.slice(0,3), [1,2,3]); }); // 保留未標記者
t(() => assert.equal(selectiveMulligan([1,2], [3,4], [], mulberry32(1)).replaced, 0));
t(() => assert.throws(() => selectiveMulligan([1,2], [3], [5]), RangeError));
t(() => assert.deepEqual(recommendMulligan([1,2,4,5,6]), [2,3,4])); // ≥5 全換；4 費且低費≥2 才換
t(() => assert.deepEqual(recommendMulligan([4,4,5,3,3]), [2])); // 低費不足保留 4 費曲線
t(() => assert.equal(handQuality([4,5,6,3,3]).brick, true));
t(() => assert.equal(handQuality([2,5,6,3,3]).brick, false));
const sim = simulateOpening({ deck: deck30, games: 20000 });
t(() => assert.ok(sim.first.brickRate < sim.brickRateNoMulligan)); // 調度降低斷檔率
t(() => assert.ok(sim.first.brickRate < 2)); // 目標：前兩回合無牌可打 <2%（專家門檻 <10%）
t(() => assert.ok(sim.first.turn1PlayableRate > 75));
t(() => assert.ok(Math.abs(sim.firstCurveLead) < 0.6)); // 先後手曲線差在代理容忍帶內，不疊加補償
t(() => assert.equal(simulateOpening({ deck: deck30, games: 500 }).first.brickRate, simulateOpening({ deck: deck30, games: 500 }).first.brickRate)); // 確定性

const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
t(() => assert.ok(arena.includes('id="mulliganbar"') && arena.includes('function confirmMulligan') && arena.includes('function toggleMulligan')));
t(() => assert.ok(arena.includes('G.mulligan={pending:true') && arena.includes('aiMulligan()'))); // 雙方各一次
t(() => assert.ok((arena.match(/先完成起手調度/g) || []).length >= 3)); // play/endTurn/doAttack 守衛
t(() => assert.ok(arena.includes('startTurn(G.p,true);render()}'))); // 確認後才進第一回合
t(() => assert.ok(arena.includes('#mulliganbar.on{display:flex;position:sticky') && arena.includes('z-index:70'))); // 調度列 sticky 置頂安全區，不被 dock/導覽遮住（#154 真機）
t(() => assert.ok(arena.includes("handzone.scrollIntoView()"))); // 新對局捲到手牌區，保留/更換同屏可見
console.log(`test-mulligan ${n}/${n} PASS brick ${sim.brickRateNoMulligan}%→${sim.first.brickRate}% firstLead ${sim.firstCurveLead}`);
