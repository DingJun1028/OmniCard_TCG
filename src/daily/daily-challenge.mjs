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
  if (s.results[dateKey]) return { state: s, scored: false, reward: { shards: 0, pack: 0 }, streak: streakOf(s, dateKey) };
  s.results[dateKey] = { win: !!win, turn: Math.max(1, turn | 0 || 1), config: String(config || '').slice(0, 40) };
  if (win && (s.bestWinTurn === null || turn < s.bestWinTurn)) s.bestWinTurn = Math.max(1, turn | 0 || 1);
  const streak = streakOf(s, dateKey);
  const reward = { shards: win ? 30 : 10, pack: streak > 0 && streak % 7 === 0 ? 1 : 0 };
  return { state: s, scored: true, reward, streak };
}
