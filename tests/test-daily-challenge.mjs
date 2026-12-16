import assert from 'node:assert';
import fs from 'node:fs';
import {
  taipeiDateKey, dailySeed, mulberry32, dailyConfig, DAILY_CONFIGS,
  sanitizeDaily, recordDailyResult, streakOf, newDailyState,
} from '../src/daily/daily-challenge.mjs';
let n = 0; const t = (f) => { f(); n++; };
// 台北日期：UTC 16:30 = 台北隔日 00:30
t(() => assert.equal(taipeiDateKey(new Date('2026-12-16T16:30:00Z')), '2026-12-17'));
t(() => assert.equal(taipeiDateKey(new Date('2026-12-16T15:59:00Z')), '2026-12-16'));
// 同日同設定同種子（所有玩家一致），不同日輪替
t(() => assert.deepEqual(dailyConfig('2026-12-16'), dailyConfig('2026-12-16')));
t(() => assert.notEqual(dailySeed('2026-12-16'), dailySeed('2026-12-17')));
t(() => assert.ok(DAILY_CONFIGS.length >= 7 && DAILY_CONFIGS.every((c) => c.deck && c.enemyHp >= 25)));
const week = new Set([...Array(14)].map((_, i) => dailyConfig(`2026-12-${String(i + 1).padStart(2, '0')}`).id));
t(() => assert.ok(week.size >= 4, '14 天至少輪替 4 種挑戰'));
// 種子 RNG 可重現
const r1 = mulberry32(42), r2 = mulberry32(42);
t(() => assert.deepEqual([r1(), r1(), r1()], [r2(), r2(), r2()]));
// 首次結算計分發獎，同日重打不重複
let out = recordDailyResult(newDailyState(), '2026-12-16', { win: true, turn: 9, config: 'x' });
t(() => assert.ok(out.scored && out.reward.shards === 30 && out.state.bestWinTurn === 9));
out = recordDailyResult(out.state, '2026-12-16', { win: false, turn: 3, config: 'x' });
t(() => assert.ok(!out.scored && out.reward.shards === 0 && out.state.results['2026-12-16'].win === true));
t(() => assert.equal(out.state.attempts['2026-12-16'], 2));
// 連續 7 天：第 7 天卡包 +1，敗北也算完成連續
let s = newDailyState();
for (let i = 1; i <= 7; i++) {
  out = recordDailyResult(s, `2026-12-0${i}`, { win: i % 2 === 0, turn: 10, config: 'x' });
  s = out.state;
}
t(() => assert.equal(out.streak, 7) && assert.equal(out.reward.pack, 1));
t(() => assert.equal(streakOf(s, '2026-12-08'), 7)); // 今日未打，連續自昨日計
t(() => assert.equal(streakOf(s, '2026-12-09'), 0)); // 斷一天歸零
// 損壞存檔清洗
t(() => assert.deepEqual(sanitizeDaily({ version: 9 }), newDailyState()));
t(() => assert.deepEqual(Object.keys(sanitizeDaily({ version: 1, results: { bad: { win: 1 }, '2026-12-16': { win: 1, turn: 5 } } }).results), ['2026-12-16']));
// arena 接線
const html = fs.readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
for (const s2 of ['dailybox', 'startDaily', 'omnicard.daily.v1', '每日挑戰', "track('mode_enter',{panel:'daily'})"]) {
  t(() => assert.ok(html.includes(s2), `arena missing ${s2}`));
}
const saveStore = fs.readFileSync(new URL('../arena/save-store.js', import.meta.url), 'utf8');
t(() => assert.ok(saveStore.includes("'omnicard.daily.v1'"), 'daily key must be in save whitelist'));
console.log(`test-daily-challenge ${n}/${n} PASS`);
