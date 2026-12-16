// 每日挑戰 P1（docs/DAILY-CHALLENGE.md）：台北日期固定種子＋固定預組，
// 每日首次結算計分發獎，之後可練習重打不計分。純邏輯，arena 內嵌同步。
export const DAILY_KEY = 'omnicard.daily.v1';
export const DAILY_CONFIGS = [
  { id: 'olympus-triad', deck: 'olympus-triad', enemyHp: 28, title: '奧林匹斯三神協同', titleEn: 'Olympus Triad' },
  { id: 'aegis-express', deck: 'aegis-express', enemyHp: 26, title: '鐵壁特快', titleEn: 'Aegis Express' },
  { id: 'solar-beacon', deck: 'solar-beacon', enemyHp: 27, title: '日珥信標', titleEn: 'Solar Beacon' },
  { id: 'styx-ferry', deck: 'styx-ferry', enemyHp: 29, title: '冥河引渡', titleEn: 'Styx Ferry' },
  { id: 'olympus-124', deck: 'olympus-124', enemyHp: 30, title: '奧林匹斯全神協同', titleEn: 'Olympus 124' },
  { id: 'valhalla-124', deck: 'valhalla-124', enemyHp: 31, title: '瓦爾哈拉諸神黃昏', titleEn: 'Valhalla 124' },
  { id: 'heliopolis-124', deck: 'heliopolis-124', enemyHp: 30, title: '赫利奧波利斯審判', titleEn: 'Heliopolis 124' },
  { id: 'takamagahara-124', deck: 'takamagahara-124', enemyHp: 32, title: '高天原霓虹幕府', titleEn: 'Takamagahara 124' },
];

export function taipeiDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function dailySeed(dateKey, configId = '') {
  let h = 0x811c9dc5;
  const s = `omnicard-daily:${dateKey}:${configId}`;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dailyConfig(dateKey) {
  const cfg = DAILY_CONFIGS[dailySeed(dateKey) % DAILY_CONFIGS.length];
  return { ...cfg, date: dateKey, seed: dailySeed(dateKey, cfg.id) };
}

export function newDailyState() {
  return { version: 1, results: {}, attempts: {}, bestWinTurn: null, updatedAt: null };
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export function sanitizeDaily(d) {
  const s = newDailyState();
  if (!d || typeof d !== 'object' || d.version !== 1) return s;
  if (d.results && typeof d.results === 'object') {
    for (const [k, v] of Object.entries(d.results).slice(-400)) {
      if (!DATE_RE.test(k) || !v || typeof v !== 'object') continue;
      s.results[k] = {
        win: !!v.win,
        turn: Math.max(1, Math.min(999, v.turn | 0 || 1)),
        config: String(v.config || '').slice(0, 40),
      };
    }
  }
  if (d.attempts && typeof d.attempts === 'object') {
    for (const [k, v] of Object.entries(d.attempts).slice(-400)) {
      if (DATE_RE.test(k)) s.attempts[k] = Math.max(0, Math.min(9999, v | 0));
    }
  }
  if (Number.isFinite(d.bestWinTurn) && d.bestWinTurn > 0) s.bestWinTurn = Math.min(999, d.bestWinTurn | 0);
  return s;
}

function shiftDate(dateKey, days) {
  const d = new Date(`${dateKey}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function streakOf(state, todayKey) {
  let cursor = state.results[todayKey] ? todayKey : shiftDate(todayKey, -1);
  let streak = 0;
  while (state.results[cursor]) { streak++; cursor = shiftDate(cursor, -1); }
  return streak;
}

// 每日首次結算計分：勝 +30 碎片／敗 +10；連續完成每 7 天卡包 +1。
// 同日重打只記 attempts，不改結果、不重複發獎（防刷）。
export function recordDailyResult(state, dateKey, { win, turn, config }) {
  const s = sanitizeDaily(state);
  s.attempts[dateKey] = (s.attempts[dateKey] || 0) + 1;
  if (s.results[dateKey]) { const st = streakOf(s, dateKey); return { state: s, scored: false, reward: { shards: 0, pack: 0 }, streak: st, weekly: weeklyProgress(s, dateKey), milestone: streakMilestone(st) }; }
  s.results[dateKey] = { win: !!win, turn: Math.max(1, turn | 0 || 1), config: String(config || '').slice(0, 40) };
  if (win && (s.bestWinTurn === null || turn < s.bestWinTurn)) s.bestWinTurn = Math.max(1, turn | 0 || 1);
  const streak = streakOf(s, dateKey);
  const reward = { shards: win ? 30 : 10, pack: streak > 0 && streak % 7 === 0 ? 1 : 0 };
  return { state: s, scored: true, reward, streak, weekly: weeklyProgress(s, dateKey), milestone: streakMilestone(streak) };
}

// ── 每日挑戰深化：週目標／連勝里程碑／機制劇情融合 ──
// 週目標與里程碑只給稱號與劇情回饋，不發碎片/卡包，經濟數值不變
// （既有每日勝30/敗10、連續7天卡包+1 維持原樣）。
export const WEEKLY_GOALS = [
  { id: 'week-complete-3', metric: 'completions', goal: 3, title: '三日郵路', titleEn: 'Three-Day Route',
    mechanic: '完成 3 天每日挑戰（勝敗皆計）', mechanicEn: 'Finish the daily challenge on 3 days (win or defeat)',
    story: '信使連跑三日，郵路的封緘逐漸鬆動。', storyEn: 'Three days on the route, and the Seal on the mail road loosens.' },
  { id: 'week-win-2', metric: 'wins', goal: 2, title: '雙捷信標', titleEn: 'Twin Beacons',
    mechanic: '本週每日挑戰勝 2 場', mechanicEn: 'Win 2 daily challenges this week',
    story: '兩座日珥信標亮起，標記後的追擊有了方向。', storyEn: 'Two solar beacons lit; the marked pursuit finds its bearing.' },
  { id: 'week-variety-3', metric: 'variety', goal: 3, title: '三域巡郵', titleEn: 'Three-Realm Courier',
    mechanic: '本週完成 3 種不同挑戰預組', mechanicEn: 'Finish 3 different daily decks this week',
    story: '奧林匹斯、冥河、高天原——信使跨域而不迷路。', storyEn: 'Olympus, the Styx, Takamagahara — the courier crosses realms unlost.' },
  { id: 'week-complete-5', metric: 'completions', goal: 5, title: '五日鐵壁', titleEn: 'Five-Day Aegis',
    mechanic: '完成 5 天每日挑戰（勝敗皆計）', mechanicEn: 'Finish the daily challenge on 5 days (win or defeat)',
    story: '鐵壁站場五日，屏障後的特快件準時送達。', storyEn: 'Five days behind the Aegis; the express parcel arrives on time.' },
  { id: 'week-win-4', metric: 'wins', goal: 4, title: '四神週冠', titleEn: 'Four-God Week',
    mechanic: '本週每日挑戰勝 4 場', mechanicEn: 'Win 4 daily challenges this week',
    story: '四神協同收尾，本週的郵路以勝利封緘。', storyEn: 'The four gods close the week, sealing the route in victory.' },
];

export const STREAK_MILESTONES = [
  { days: 3, title: '三日連郵', titleEn: 'Three-Day Streak',
    mechanic: '連續完成 3 天', mechanicEn: 'Complete 3 days in a row',
    story: '偵察鋪場成形，郵路開始認得你的腳步。', storyEn: 'Scouts hold the field; the route learns your step.' },
  { days: 7, title: '七日封緘', titleEn: 'Seven-Day Seal',
    mechanic: '連續完成 7 天（既有卡包 +1 不變）', mechanicEn: 'Complete 7 days in a row (existing +1 pack unchanged)',
    story: '封緘控費一週，荷米斯親手在郵戳上落印。', storyEn: 'A week of Seal-bound tempo; Hermes stamps the postmark himself.' },
  { days: 14, title: '雙週冥河', titleEn: 'Two-Week Styx',
    mechanic: '連續完成 14 天', mechanicEn: 'Complete 14 days in a row',
    story: '奉獻與回收之間，冥河引渡從未誤點。', storyEn: 'Between Devotion and recovery, the Styx ferry never runs late.' },
  { days: 30, title: '月郵主堡', titleEn: 'Monthly Core Bastion',
    mechanic: '連續完成 30 天', mechanicEn: 'Complete 30 days in a row',
    story: '主堡護盾疊滿一個月，信使之名刻上郵路碑。', storyEn: 'A month of stacked Core Bastion shield; your name is carved on the route stone.' },
];

// 每套挑戰的機制—劇情融合（與預組打法/卡面功能相應，docs/LEGACY-DC01.md、COURIER124-DECKS.md）
export const DAILY_STORY = {
  'olympus-triad': { mechanic: '封緘控費／鐵壁站場／日珥點殺／冥河回收', mechanicEn: 'Seal tempo / Aegis wall / solar sniping / Styx recovery',
    story: '三神協同送件：荷米斯落印、雅典娜守線、阿波羅追擊、黑帝斯回收。', storyEn: 'The triad delivers together: Hermes seals, Athena holds, Apollo pursues, Hades recovers.' },
  'aegis-express': { mechanic: '偵察鋪場／嘲諷屏障／協議覆寫收尾', mechanicEn: 'Scout swarm / taunt barrier / protocol-overwrite finish',
    story: '鐵壁特快不靠蠻力，靠屏障拖住回合，把收尾送到站。', storyEn: 'The Aegis Express wins by barrier tempo, delivering the finish on schedule.' },
  'solar-beacon': { mechanic: '信標標記／封緘連攜／覺醒追擊', mechanicEn: 'Beacon marking / Seal combo / awakening pursuit',
    story: '日珥信標先標記獵物，封緘落下，阿波羅的追擊免費而至。', storyEn: 'The beacon marks the prey, the Seal falls, and Apollo pursues for free.' },
  'styx-ferry': { mechanic: '奉獻換牌／墓地回收／暗網封鎖', mechanicEn: 'Devotion exchange / graveyard recovery / dark-net lockdown',
    story: '冥河引渡以奉獻換取神器，亡者亦是下一程的乘客。', storyEn: 'The Styx ferry trades Devotion for artifacts; the dead ride to the next leg.' },
  'olympus-124': { mechanic: '三神骨幹＋四神覺醒／雙神合體收尾', mechanicEn: 'Triad core + four-god awakenings / dual-god fusion finish',
    story: '全神協同壓軸，宙斯律法與雙神合體為郵路開道。', storyEn: 'The full pantheon closes: Zeus law and dual-god fusion clear the route.' },
  'valhalla-124': { mechanic: '昆古尼爾站場／女武神壓場／跨神域覺醒', mechanicEn: 'Gungnir board / Valkyrie pressure / cross-realm awakenings',
    story: '諸神黃昏將至，英靈殿的信件必須在黃昏前送達。', storyEn: 'Ragnarok approaches; Valhalla mail must land before dusk.' },
  'heliopolis-124': { mechanic: '護衛陷阱拖回合／太陽船覺醒／星輝兌換', mechanicEn: 'Guard-and-trap stall / solar barque awakening / starlight exchange',
    story: '赫利奧波利斯審判以星輝結晶計程，太陽船載著判決啟航。', storyEn: 'Heliopolis judges by starlight crystal; the solar barque sails with the verdict.' },
  'takamagahara-124': { mechanic: '居合反擊／式神鋪場／日輪神樂爆發', mechanicEn: 'Iaido counters / shikigami swarm / solar kagura burst',
    story: '霓虹幕府快攻連攜，千本鳥居下式神如櫻吹雪。', storyEn: 'The neon shogunate chains fast attacks; shikigami fall like sakura under the torii.' },
};

export function dailyStoryOf(configId) {
  return DAILY_STORY[configId] || null;
}

// 週一為週始（台北日期鍵已是台北日曆日）
export function weekStartOf(dateKey) {
  if (!DATE_RE.test(dateKey || '')) return null;
  const d = new Date(`${dateKey}T12:00:00Z`);
  const mondayOffset = (d.getUTCDay() + 6) % 7;
  return shiftDate(dateKey, -mondayOffset);
}

export function weeklyProgress(state, dateKey) {
  const s = sanitizeDaily(state);
  const weekStart = weekStartOf(dateKey);
  if (!weekStart) return null;
  const weekEnd = shiftDate(weekStart, 6);
  let completions = 0, wins = 0, bestTurn = null;
  const configs = new Set();
  for (let i = 0; i < 7; i++) {
    const r = s.results[shiftDate(weekStart, i)];
    if (!r) continue;
    completions++;
    if (r.win) { wins++; if (bestTurn === null || r.turn < bestTurn) bestTurn = r.turn; }
    if (r.config) configs.add(r.config);
  }
  const metrics = { completions, wins, variety: configs.size };
  const goals = WEEKLY_GOALS.map((g) => ({
    ...g, progress: Math.min(metrics[g.metric], g.goal),
    done: metrics[g.metric] >= g.goal, reward: null, // 無經濟獎勵，不改數值
  }));
  return {
    weekStart, weekEnd, completions, wins, variety: configs.size, bestTurn,
    goals, doneCount: goals.filter((g) => g.done).length,
    nextGoal: goals.find((g) => !g.done) || null,
  };
}

export function streakMilestone(streak) {
  const n = Math.max(0, streak | 0);
  const reached = [...STREAK_MILESTONES].reverse().find((m) => n >= m.days) || null;
  const next = STREAK_MILESTONES.find((m) => n < m.days) || null;
  return { streak: n, reached, next, toNext: next ? next.days - n : 0 };
}
