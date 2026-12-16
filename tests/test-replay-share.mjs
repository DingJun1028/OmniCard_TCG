// 回放分享深化：v2 定點連結/舊連結相容/逐步機制劇情解說/亮點/arena 同步接線
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import {
  sanitizeReplaySteps, encodeReplayPayload, replayShareUrl, decodeReplayHash,
  stepCommentary, replayHighlights, replaySummary, replayShareText,
} from '../src/share/replay-share.mjs';
let n = 0; const t = (fn) => { fn(); n++; };

const U = (name, atk = 3, hp = 3) => ({ name, atk, hp });
const steps = [
  { turn: 1, php: 30, ehp: 30, pshield: 0, eshield: 0, cpu: '1/1', pUnits: [], eUnits: [], hand: 5, log: '開局', seed: 424242 },
  { turn: 1, php: 30, ehp: 30, pshield: 0, eshield: 0, cpu: '0/1', pUnits: [U('迅捷神使·荷米斯')], eUnits: [], hand: 4, log: '', seed: 424242 },
  { turn: 2, php: 30, ehp: 30, pshield: 2, eshield: 0, cpu: '2/2', pUnits: [U('迅捷神使·荷米斯')], eUnits: [U('潮汐守衛·礁盾', 2, 3)], hand: 5, log: '', seed: 424242 },
  { turn: 2, php: 30, ehp: 27, pshield: 2, eshield: 0, cpu: '0/2', pUnits: [U('迅捷神使·荷米斯')], eUnits: [], hand: 5, log: '', seed: 424242 },
  { turn: 3, php: 30, ehp: 0, pshield: 2, eshield: 0, cpu: '3/3', pUnits: [U('迅捷神使·荷米斯')], eUnits: [], hand: 6, log: '勝利', seed: 424242 },
];

// 清洗：壞欄位/個資欄位全丟、上限 500
t(() => assert.deepEqual(
  sanitizeReplaySteps([{ turn: 1, php: 30, ehp: 30, email: 'x@y.z', pUnits: [{ name: 'A', atk: 1, hp: 2, secret: 1 }] }]),
  [{ turn: 1, php: 30, ehp: 30, pshield: 0, eshield: 0, cpu: '', pUnits: [{ name: 'A', atk: 1, hp: 2 }], eUnits: [], hand: 0, log: '', seed: 0 }]));
t(() => assert.equal(sanitizeReplaySteps(Array.from({ length: 600 }, () => ({ turn: 1 }))).length, 500));
t(() => assert.deepEqual(sanitizeReplaySteps('nope'), []));

// v2 定點連結 round-trip（含中文單位名）
const url = replayShareUrl('https://dingjun1028.github.io/OmniCard_TCG/arena/', steps, { step: 3 });
t(() => assert.ok(url.includes('ref=replay') && url.includes('#replay=')));
t(() => {
  const d = decodeReplayHash(new URL(url).hash);
  assert.equal(d.version, 2); assert.equal(d.step, 3); assert.equal(d.seed, 424242);
  assert.equal(d.steps.length, 5); assert.equal(d.steps[1].pUnits[0].name, '迅捷神使·荷米斯');
});
t(() => assert.equal(decodeReplayHash('#replay=' + encodeReplayPayload(steps, { step: 99 })).step, 4)); // 定點夾限
// 舊版裸陣列連結相容
t(() => {
  const legacy = Buffer.from(JSON.stringify(steps), 'utf8').toString('base64url');
  const d = decodeReplayHash('#replay=' + legacy);
  assert.equal(d.version, 1); assert.equal(d.steps.length, 5); assert.equal(d.step, 0);
});
// 壞連結/未來版本不猜
t(() => assert.deepEqual(decodeReplayHash('#replay=!!!'), { steps: [], step: 0, seed: 0, version: 0 }));
t(() => assert.equal(decodeReplayHash('#replay=' + Buffer.from(JSON.stringify({ v: 99, steps })).toString('base64url')).steps.length, 0));
t(() => assert.equal(decodeReplayHash('#/log').steps.length, 0));

// 逐步解說：分類＋機制劇情融合＋正典用字
t(() => { const c = stepCommentary(steps, 0, 'zh'); assert.equal(c.kind, 'opening'); assert.ok(c.zh.includes('機制：') && c.zh.includes('劇情：') && c.zh.includes('種子 424242')); });
t(() => { const c = stepCommentary(steps, 1, 'zh'); assert.equal(c.kind, 'summon'); assert.ok(c.zh.includes('迅捷神使·荷米斯') && c.zh.includes('召喚失調') && c.zh.includes('封緘')); });
t(() => { const c = stepCommentary(steps, 2, 'zh'); assert.equal(c.kind, 'summon'); }); // 敵單位進場優先於護盾
t(() => { const c = stepCommentary(steps, 3, 'zh'); assert.equal(c.kind, 'bastion-hit'); assert.ok(c.zh.includes('30→27') && c.zh.includes('真傷無視護盾')); });
t(() => { const c = stepCommentary(steps, 4, 'zh'); assert.equal(c.kind, 'finale'); assert.ok(c.zh.includes('斬殺成立')); });
t(() => { const c = stepCommentary(steps, 3, 'en'); assert.ok(c.text.startsWith('Mechanic:') && c.text.includes('Core Bastion') === false || c.text.includes('Bastion')); assert.ok(!/[\u4e00-\u9fff]/.test(c.en.replace(/迅捷神使·荷米斯/g, ''))); });
t(() => assert.equal(stepCommentary([], 0).kind, 'empty'));
// 退場/護盾/回合/持平分類
const clash = [steps[1], { ...steps[1], pUnits: [] }];
t(() => { const c = stepCommentary(clash, 1, 'zh'); assert.equal(c.kind, 'clash'); assert.ok(c.zh.includes('奉獻')); });
t(() => assert.equal(stepCommentary([steps[0], { ...steps[0], pshield: 4 }], 1).kind, 'shield'));
t(() => assert.equal(stepCommentary([steps[0], { ...steps[0], turn: 2 }], 1).kind, 'turn'));
t(() => assert.equal(stepCommentary([steps[0], { ...steps[0] }], 1).kind, 'quiet'));

// 亮點與摘要
t(() => assert.deepEqual(replayHighlights(steps).map((h) => [h.step, h.kind]), [[3, 'first-blood'], [4, 'finale']]));
t(() => assert.deepEqual(replaySummary(steps), {
  steps: 5, turns: 3, seed: 424242, result: 'win',
  highlights: replayHighlights(steps),
}));
t(() => assert.equal(replaySummary(steps.slice(0, 3)).result, 'unfinished'));
t(() => assert.equal(replaySummary([{ ...steps[0], php: 0 }]).result, 'lose'));

// 分享文字含定點解說與連結
t(() => {
  const pack = replayShareText('https://example.invalid/arena/', steps, { step: 3 });
  assert.ok(pack.text.includes('5 步') && pack.text.includes('定點第 4 步') && pack.text.includes('機制：') && pack.text.includes(pack.url));
});

// arena 同步副本：同輸入同輸出
const arenaSrc = readFileSync(new URL('../arena/replay-share.js', import.meta.url), 'utf8');
const sandbox = { window: {}, TextEncoder, TextDecoder, btoa, atob, URL };
vm.createContext(sandbox); vm.runInContext(arenaSrc, sandbox);
const A = sandbox.window.OmniReplayShare;
t(() => assert.ok(A && typeof A.stepCommentary === 'function'));
t(() => assert.equal(A.encodeReplayPayload(steps, { step: 3 }), encodeReplayPayload(steps, { step: 3 })));
t(() => assert.equal(A.stepCommentary(steps, 3, 'zh').zh, stepCommentary(steps, 3, 'zh').zh));
t(() => assert.deepEqual(JSON.parse(JSON.stringify(A.replayHighlights(steps))), replayHighlights(steps)));

// arena 接線：載入、定點分享、解說/亮點 UI、落地保留分享回放不被開局清空
const idx = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
t(() => assert.ok(idx.includes("sc.src='replay-share.js'") && !idx.includes('<script src="replay-share.js">'))); // 懶載不進首屏
t(() => assert.ok(idx.includes('id="replaycommentary"') && idx.includes('id="replayhighlights"') && idx.includes('replayStepBy(-1)') && idx.includes('replayStepBy(1)')));
t(() => assert.ok(idx.includes('OmniReplayShare.replayShareText') && idx.includes('OmniReplayShare.decodeReplayHash')));
t(() => assert.ok(idx.includes('replayLocked=true') && idx.includes('if(!G||replayLocked)return')));
t(() => assert.ok(idx.includes('loadReplayShare(()=>{const d=OmniReplayShare.decodeReplayHash(keepHash)')));
t(() => assert.ok(!idx.includes('Planeswalker') && !idx.includes('犧牲')));

console.log(`test-replay-share: ${n} assertions PASS`);
