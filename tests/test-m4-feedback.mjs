import assert from 'node:assert';
import { aggregateFeedback, classifyFeedback, recruitmentCopy, M4_RECRUITMENT, M4_TARGET } from '../src/feedback/m4-feedback.mjs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS ' + m); };

ok(M4_TARGET === 30, 'target 30');
ok(classifyFeedback({ text: '無法結束回合，卡死' }).category === 'blocker', 'blocker classify');
ok(classifyFeedback({ text: '無法結束回合' }).severity === 'P0', 'blocker P0');
ok(classifyFeedback({ text: '這張太強，平衡有問題' }).category === 'balance', 'balance classify');
ok(classifyFeedback({ text: '教學看不懂' }).category === 'tutorial', 'tutorial classify');
ok(classifyFeedback({ text: '按鈕遮擋手牌' }).category === 'ux', 'ux classify');
ok(classifyFeedback({ text: '希望新增模式' }).category === 'wish', 'wish classify');
ok(classifyFeedback({ text: 'x', channel: 'LINE' }).channel === 'line', 'channel clean');
ok(classifyFeedback({ text: 'x', channel: 'evil' }).channel === 'direct', 'unknown channel direct');
ok(!classifyFeedback({ text: '聯絡 a@b.com anonId: a-123' }).excerpt.includes('a@b.com'), 'email stripped');
const agg = aggregateFeedback([
  { text: '無法開始', channel: 'line' }, { text: '無法開始', channel: 'threads' },
  { text: '太強', channel: 'threads' }, { text: '' }, null,
]);
ok(agg.total === 2 && agg.duplicates === 1, 'dedupe + empty skipped');
ok(agg.remaining === 28 && agg.reached === false, 'progress remaining');
ok(agg.byCategory.blocker === 1 && agg.bySeverity.P0 === 1, 'counts');
ok(agg.balanceSampleNote.includes('<30'), 'balance discipline <30');
ok(aggregateFeedback(Array.from({ length: 30 }, (_, i) => ({ text: '回饋' + i }))).reached === true, 'reached 30');
ok(M4_RECRUITMENT.build === '#136' && M4_RECRUITMENT.status === 'prepared-not-sent', 'recruitment #136 not sent');
for (const ch of ['line', 'threads', 'facebook-zh', 'facebook-en'])
  ok(recruitmentCopy(ch).includes('ref=' + ch), 'copy ref ' + ch);
ok(recruitmentCopy('facebook-en').includes('192-card'), 'en copy claim');
ok(recruitmentCopy('itch') === null, 'no copy unknown channel');
console.log(`test-m4-feedback: ${n} assertions PASS`);
