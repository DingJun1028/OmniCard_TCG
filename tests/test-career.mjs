// 生涯戰績頁：總勝率／賽制分佈／連勝紀錄／常用牌組與劇情融合
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { analyzeCareer, streaks, formatSplit, favoriteDecks, careerTitle, CAREER_TITLES }
  from '../src/engine/career.mjs';
let n = 0; const t = (fn) => { fn(); n++; };
const rec = (win, name = '光輝特快', format = 'standard', turn = 8, id = 'OMNI-DK-AAAA0001') =>
  ({ own: { name, format, id }, foe: { name: '對手', format, id: 'OMNI-DK-BBBB0002' },
    win, turn, at: '2026-12-17T00:00:00Z' });
// 空記錄／樣本不足不下結論
const empty = analyzeCareer([]);
t(() => assert.equal(empty.games, 0));
t(() => assert.equal(empty.winRate, null));
t(() => assert.equal(empty.sample, 'empty'));
t(() => assert.ok(empty.storyZh.includes('JunAiKey') && empty.storyZh.includes('Core Bastion')));
t(() => assert.equal(analyzeCareer(null).games, 0));
t(() => assert.equal(analyzeCareer([{ win: 'yes' }, null, 3]).games, 0)); // 非法記錄不捏造
const few = analyzeCareer([rec(true), rec(true), rec(false)]);
t(() => assert.equal(few.sample, 'insufficient'));
t(() => assert.ok(few.storyZh.includes('樣本不足')));
t(() => assert.equal(few.winRate, 0.667));
// 連勝紀錄
const seq = [true, true, true, false, false, true, true].map((w) => rec(w));
t(() => assert.deepEqual(streaks(seq), { current: 2, bestWin: 3, bestLoss: 2 }));
t(() => assert.deepEqual(streaks([]), { current: 0, bestWin: 0, bestLoss: 0 }));
t(() => assert.equal(streaks([rec(false), rec(false)]).current, -2));
// 賽制分佈（含未記錄不猜測）
const mixed = [rec(true), rec(false), rec(true, '舊制', 'legacy'),
  { own: { name: '無賽制' }, win: true, turn: 9 }];
const split = formatSplit(mixed);
t(() => assert.equal(split.find((f) => f.format === 'standard').games, 2));
t(() => assert.equal(split.find((f) => f.format === 'standard').winRate, 0.5));
t(() => assert.equal(split.find((f) => f.format === 'legacy').share, 0.25));
t(() => assert.equal(split.find((f) => f.format === 'unknown').games, 1));
t(() => assert.equal(formatSplit([]).length, 0));
// 常用牌組
const favs = favoriteDecks([rec(true), rec(true), rec(false),
  rec(true, '瓦爾哈拉鍛爐', 'standard', 9, 'OMNI-DK-CCCC0003'),
  { own: { name: '隨機牌組', format: 'standard', id: null }, win: false }]);
t(() => assert.equal(favs[0].name, '光輝特快'));
t(() => assert.equal(favs[0].games, 3));
t(() => assert.equal(favs[0].winRate, 0.667));
t(() => assert.equal(favs[0].share, 0.6));
t(() => assert.equal(favs.find((d) => d.name === '隨機牌組').id, null));
t(() => assert.equal(favoriteDecks([], 5).length, 0));
// 稱號階梯
t(() => assert.equal(CAREER_TITLES.length, 6));
t(() => assert.equal(careerTitle(0).zh, '初行信使'));
t(() => assert.equal(careerTitle(35).zh, '封緘行者'));
t(() => assert.equal(careerTitle(35).next.remain, 25));
t(() => assert.equal(careerTitle(200).next, null));
// 完整生涯：近況趨勢／平均回合／主戰賽制
const career = analyzeCareer([
  ...Array.from({ length: 10 }, (_, i) => rec(i < 3, '光輝特快', 'standard', 10)),
  ...Array.from({ length: 10 }, (_, i) => rec(i < 8, '光輝特快', 'standard', 6)),
]);
t(() => assert.equal(career.games, 20));
t(() => assert.equal(career.wins, 11));
t(() => assert.equal(career.winRate, 0.55));
t(() => assert.equal(career.recentRate, 0.8));
t(() => assert.equal(career.prevRate, 0.3));
t(() => assert.equal(career.delta, 50));
t(() => assert.equal(career.avgTurn, 8));
t(() => assert.equal(career.sample, 'preliminary'));
t(() => assert.equal(career.mainFormat.format, 'standard'));
t(() => assert.equal(career.title.zh, '郵路熟手'));
t(() => assert.ok(career.storyZh.includes('封緘') && career.storyZh.includes('奉獻')));
t(() => assert.ok(career.storyEn.includes('Seal') && career.storyEn.includes('Devotion')));
t(() => assert.equal(career.valuesChanged, false));
t(() => assert.equal(analyzeCareer(Array.from({ length: 250 }, () => rec(true))).games, 200)); // 上限 200
// arena 同步與懶載鏈
const arena = readFileSync(new URL('../arena/career.js', import.meta.url), 'utf8');
const mr = readFileSync(new URL('../arena/match-result.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
t(() => assert.ok(arena.includes('OmniCareer') && arena.includes('careerbox')));
t(() => assert.ok(arena.includes('omnicard.deckrecords.v1')));
t(() => assert.ok(arena.includes('封緘') && arena.includes('奉獻') && arena.includes('Core Bastion')));
t(() => assert.ok(!arena.includes('Planeswalker') && !arena.includes('犧牲')));
t(() => assert.ok(mr.includes("career.js")));
t(() => assert.ok(!html.includes('career.js'))); // 不進首屏 eager
console.log(`test-career ${n} assertions PASS`);
