import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';
import {
  WEEKLY_GOALS, STREAK_MILESTONES, DAILY_STORY, DAILY_CONFIGS,
  weekStartOf, weeklyProgress, streakMilestone, dailyStoryOf,
  recordDailyResult, newDailyState,
} from '../src/daily/daily-challenge.mjs';
let n = 0; const t = (f) => { f(); n++; };
// 週一為週始（2026-12-14 週一、12-17 週四、12-20 週日、12-21 下週一）
t(() => assert.equal(weekStartOf('2026-12-17'), '2026-12-14'));
t(() => assert.equal(weekStartOf('2026-12-20'), '2026-12-14'));
t(() => assert.equal(weekStartOf('2026-12-21'), '2026-12-21'));
t(() => assert.equal(weekStartOf('bad'), null) && assert.equal(weeklyProgress(newDailyState(), 'bad'), null));
// 週目標：只算本週、勝敗皆計完成、不同預組計 variety、無經濟獎勵
let s = newDailyState(), out;
const week = [
  ['2026-12-14', true, 'olympus-triad'], ['2026-12-15', false, 'aegis-express'],
  ['2026-12-16', true, 'solar-beacon'], ['2026-12-13', true, 'styx-ferry'], // 上週日不計
];
for (const [d, win, config] of week) { out = recordDailyResult(s, d, { win, turn: 8, config }); s = out.state; }
const wp = weeklyProgress(s, '2026-12-17');
t(() => assert.deepEqual([wp.weekStart, wp.weekEnd, wp.completions, wp.wins, wp.variety], ['2026-12-14', '2026-12-20', 3, 2, 3]));
t(() => assert.equal(wp.doneCount, 3) && assert.equal(wp.nextGoal.id, 'week-complete-5'));
t(() => assert.ok(wp.goals.every((g) => g.reward === null), '週目標不發經濟獎勵'));
t(() => assert.ok(WEEKLY_GOALS.every((g) => g.title && g.titleEn && g.mechanic && g.mechanicEn && g.story && g.storyEn)));
// 跨週歸零
t(() => assert.equal(weeklyProgress(s, '2026-12-21').completions, 0));
// 經濟不變：勝30/敗10、連續7天卡包+1、同日重打不重複
t(() => assert.equal(recordDailyResult(newDailyState(), '2026-12-17', { win: true, turn: 9, config: 'x' }).reward.shards, 30));
t(() => assert.equal(recordDailyResult(newDailyState(), '2026-12-17', { win: false, turn: 9, config: 'x' }).reward.shards, 10));
let s7 = newDailyState();
for (let i = 14; i <= 20; i++) { out = recordDailyResult(s7, `2026-12-${i}`, { win: true, turn: 7, config: 'x' }); s7 = out.state; }
t(() => assert.equal(out.reward.pack, 1) && assert.equal(out.milestone.reached.days, 7) && assert.equal(out.weekly.completions, 7));
out = recordDailyResult(s7, '2026-12-20', { win: true, turn: 7, config: 'x' });
t(() => assert.ok(!out.scored && out.reward.shards === 0 && out.reward.pack === 0));
// 連勝里程碑
t(() => assert.deepEqual([streakMilestone(0).reached, streakMilestone(0).next.days, streakMilestone(0).toNext], [null, 3, 3]));
t(() => assert.equal(streakMilestone(3).reached.title, '三日連郵') && assert.equal(streakMilestone(13).toNext, 1));
t(() => assert.equal(streakMilestone(30).next, null) && assert.equal(streakMilestone(99).reached.days, 30));
t(() => assert.ok(STREAK_MILESTONES.every((m) => m.mechanic.includes('連續') && m.story && m.storyEn && !/犧牲|Planeswalker/.test(m.mechanic + m.story))));
// 機制劇情融合：8 套全覆蓋、正典用字（封緘/奉獻/Core Bastion）
t(() => assert.deepEqual(Object.keys(DAILY_STORY).sort(), DAILY_CONFIGS.map((c) => c.id).sort()));
t(() => assert.ok(Object.values(DAILY_STORY).every((v) => v.mechanic && v.mechanicEn && v.story && v.storyEn)));
t(() => assert.ok(dailyStoryOf('styx-ferry').mechanic.includes('奉獻') && dailyStoryOf('olympus-triad').mechanic.includes('封緘')));
t(() => assert.equal(dailyStoryOf('nope'), null));
// arena 懶載接線＋同步副本一致（vm 實跑 daily-deep.js）
const html = fs.readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
for (const k of ['dailydeep', 'daily-deep.js', 'loadDeep']) t(() => assert.ok(html.includes(k), `arena missing ${k}`));
const deep = fs.readFileSync(new URL('../arena/daily-deep.js', import.meta.url), 'utf8');
const ctx = { window: {}, console };
vm.createContext(ctx); vm.runInContext(deep, ctx);
const api = ctx.window.OmniDailyDeep;
t(() => assert.ok(api && api.weekStartOf('2026-12-17') === '2026-12-14'));
t(() => assert.deepEqual(api.WEEKLY_GOALS.map((g) => g.id), WEEKLY_GOALS.map((g) => g.id)));
t(() => assert.deepEqual(api.STREAK_MILESTONES.map((m) => m.days), STREAK_MILESTONES.map((m) => m.days)));
const box = { innerHTML: '' };
api.render(box, { state: s, today: '2026-12-17', configId: 'solar-beacon', streak: 3, en: false });
t(() => assert.ok(box.innerHTML.includes('週目標') && box.innerHTML.includes('機制：') && box.innerHTML.includes('三日連郵')));
api.render(box, { state: s, today: '2026-12-17', configId: 'solar-beacon', streak: 3, en: true });
t(() => assert.ok(box.innerHTML.includes('Weekly goals') && !/[一-鿿]/.test(box.innerHTML), '英文呈現無中文殘留'));
console.log(`test-daily-deep ${n}/${n} PASS`);
