// 成就系統：對局/連勝/牌組/劇情成就與稱號劇情融合
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { analyzeAchievements, achievementMetrics, achievementTitle,
  ACHIEVEMENTS, ACHIEVEMENT_TITLES } from '../src/engine/achievements.mjs';
let n = 0; const t = (fn) => { fn(); n++; };
const rec = (win, id = 'OMNI-DK-AAAA0001', format = 'standard', name = '光輝特快') =>
  ({ own: { name, format, id }, win, turn: 8, at: '2026-12-17T00:00:00Z' });
// 空資料不捏造
const empty = analyzeAchievements({});
t(() => assert.equal(empty.unlocked, 0));
t(() => assert.equal(empty.total, 18));
t(() => assert.ok(empty.storyZh.includes('不捏造')));
t(() => assert.ok(empty.storyZh.includes('JunAiKey') && empty.storyZh.includes('Core Bastion')));
t(() => assert.equal(analyzeAchievements(null).unlocked, 0));
t(() => assert.equal(achievementMetrics({ records: [{ win: 'yes' }, null] }).games, 0));
t(() => assert.equal(empty.title.zh, '郵路新芽'));
t(() => assert.equal(empty.next.id, 'match-first')); // 進度皆 0 時剩餘最小者優先
// 對局＋連勝
const streak = analyzeAchievements({ records: [rec(true), rec(true), rec(true), rec(false), rec(true)] });
t(() => assert.equal(streak.metrics.games, 5));
t(() => assert.equal(streak.metrics.wins, 4));
t(() => assert.equal(streak.metrics.bestWinStreak, 3));
t(() => assert.ok(streak.list.find((a) => a.id === 'streak-3').unlocked));
t(() => assert.ok(!streak.list.find((a) => a.id === 'streak-5').unlocked));
t(() => assert.equal(streak.list.find((a) => a.id === 'streak-5').remain, 2));
t(() => assert.equal(streak.byCat.match.unlocked, 2));
t(() => assert.ok(streak.list.every((a) => a.reward === null))); // 不發獎勵
// 牌組：多樣性／雙賽制／本命／八槽
const decks = analyzeAchievements({
  records: [rec(true, 'OMNI-DK-1'), rec(true, 'OMNI-DK-2', 'legacy', '舊制'),
    rec(false, 'OMNI-DK-3'), ...Array.from({ length: 19 }, () => rec(true, 'OMNI-DK-1'))],
  deckSlots: Array.from({ length: 8 }, (_, i) => ({ name: `槽${i}`, id: `OMNI-DK-S${i}` })),
});
t(() => assert.equal(decks.metrics.distinctDecks, 3));
t(() => assert.equal(decks.metrics.formatsWon, 2));
t(() => assert.equal(decks.metrics.topDeckGames, 20));
t(() => assert.equal(decks.metrics.filledSlots, 8));
t(() => assert.ok(decks.list.find((a) => a.id === 'deck-formats').unlocked));
t(() => assert.ok(decks.list.find((a) => a.id === 'deck-loyal-20').unlocked));
t(() => assert.ok(decks.list.find((a) => a.id === 'deck-slots-8').unlocked));
t(() => assert.equal(achievementMetrics({ deckSlots: [null, {}, { name: 'x' }] }).filledSlots, 1));
// 劇情：星級夾值與上限
const story = analyzeAchievements({ campaign: { stars: { a: 3, b: 2, c: 9, d: 0, e: -1 } } });
t(() => assert.equal(story.metrics.stagesCleared, 3));
t(() => assert.equal(story.metrics.totalStars, 8)); // 9 夾為 3、負數夾為 0
t(() => assert.ok(story.list.find((a) => a.id === 'story-first').unlocked));
const full = analyzeAchievements({
  records: Array.from({ length: 100 }, () => rec(true)),
  campaign: { stars: Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`s${i}`, 3])) },
  deckSlots: Array.from({ length: 8 }, (_, i) => ({ name: `槽${i}`, id: `OMNI-DK-S${i}` })),
});
t(() => assert.equal(full.metrics.stagesCleared, 34)); // 上限 34
t(() => assert.equal(full.metrics.totalStars, 102)); // 上限 102
t(() => assert.ok(full.list.find((a) => a.id === 'story-34').unlocked));
t(() => assert.ok(full.list.find((a) => a.id === 'match-games-100').unlocked));
t(() => assert.ok(full.list.find((a) => a.id === 'streak-10').unlocked));
// 稱號階梯
t(() => assert.equal(ACHIEVEMENT_TITLES.length, 5));
t(() => assert.equal(achievementTitle(9).zh, '奉獻行者'));
t(() => assert.equal(achievementTitle(9).next.remain, 3));
t(() => assert.equal(achievementTitle(18).next, null));
t(() => assert.equal(ACHIEVEMENTS.length, 18));
t(() => assert.ok(full.storyZh.includes('封緘') && full.storyZh.includes('奉獻')));
t(() => assert.ok(full.storyEn.includes('Seal') && full.storyEn.includes('Devotion')));
t(() => assert.equal(full.valuesChanged, false));
t(() => assert.equal(achievementMetrics({ records: Array.from({ length: 250 }, () => rec(true)) }).games, 200));
// arena 同步與懶載鏈
const arena = readFileSync(new URL('../arena/achievements.js', import.meta.url), 'utf8');
const career = readFileSync(new URL('../arena/career.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
t(() => assert.ok(arena.includes('OmniAchievements') && arena.includes('achievebox')));
t(() => assert.ok(arena.includes('omnicard.campaign.v1') && arena.includes('omnicard.deckslots.v2')));
t(() => assert.ok(arena.includes('封緘') && arena.includes('奉獻') && arena.includes('Core Bastion')));
t(() => assert.ok(!arena.includes('Planeswalker') && !arena.includes('犧牲')));
t(() => assert.ok(career.includes('achievements.js')));
t(() => assert.ok(!html.includes('achievements.js'))); // 不進首屏 eager
console.log(`test-achievements ${n} assertions PASS`);
