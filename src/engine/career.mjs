// 生涯戰績頁（2026-12-17）：總勝率／賽制分佈／連勝紀錄／常用牌組與劇情融合。
// 純邏輯，arena 同步懶載副本 arena/career.js；只彙總既有對局記錄（上限 200），
// 不改規則、數值或存檔；樣本不足明示，不下結論、不捏造未記錄的對局。
const rate = (w, g) => (g ? +(w / g).toFixed(3) : null);
const pct = (r) => (r === null ? '—' : `${Math.round(r * 100)}%`);

export const CAREER_TITLES = [
  [0, '初行信使', 'Novice Courier'], [10, '郵路熟手', 'Route Adept'],
  [30, '封緘行者', 'Seal Walker'], [60, '奉獻守望者', 'Devotion Warden'],
  [100, 'JunAiKey 信使', 'JunAiKey Courier'], [200, '郵路傳奇', 'Legend of the Route'],
];
export function careerTitle(games) {
  let cur = CAREER_TITLES[0], next = null;
  for (const t of CAREER_TITLES) { if (games >= t[0]) cur = t; else { next = t; break; } }
  return { zh: cur[1], en: cur[2], at: cur[0],
    next: next ? { zh: next[1], en: next[2], at: next[0], remain: next[0] - games } : null };
}

export function streaks(records) {
  let cur = 0, bestWin = 0, bestLoss = 0, run = 0;
  for (const r of records) {
    run = r.win ? (run > 0 ? run + 1 : 1) : (run < 0 ? run - 1 : -1);
    bestWin = Math.max(bestWin, run); bestLoss = Math.max(bestLoss, -run);
  }
  cur = records.length ? run : 0;
  return { current: cur, bestWin, bestLoss };
}

export function formatSplit(records) {
  const map = { standard: { games: 0, wins: 0 }, legacy: { games: 0, wins: 0 },
    unknown: { games: 0, wins: 0 } };
  for (const r of records) {
    const f = r.own?.format === 'legacy' ? 'legacy'
      : r.own?.format === 'standard' ? 'standard' : 'unknown';
    map[f].games++; if (r.win) map[f].wins++;
  }
  return Object.entries(map).map(([format, v]) => ({ format, ...v,
    losses: v.games - v.wins, winRate: rate(v.wins, v.games),
    share: records.length ? +(v.games / records.length).toFixed(3) : 0 }))
    .filter((x) => x.games > 0);
}

export function favoriteDecks(records, limit = 5) {
  const map = new Map();
  for (const r of records) {
    if (!r.own) continue;
    const key = r.own.id || `name:${r.own.name || '未命名牌組'}`;
    const d = map.get(key) || { id: r.own.id || null,
      name: String(r.own.name || '未命名牌組').slice(0, 40),
      format: r.own.format === 'legacy' ? 'legacy' : 'standard', games: 0, wins: 0, lastAt: null };
    d.games++; if (r.win) d.wins++; d.name = String(r.own.name || d.name).slice(0, 40);
    if (r.at) d.lastAt = r.at;
    map.set(key, d);
  }
  return [...map.values()].map((d) => ({ ...d, losses: d.games - d.wins,
    winRate: rate(d.wins, d.games),
    share: records.length ? +(d.games / records.length).toFixed(3) : 0 }))
    .sort((a, b) => b.games - a.games || b.wins - a.wins || a.name.localeCompare(b.name))
    .slice(0, limit);
}

export function analyzeCareer(input) {
  const records = (Array.isArray(input) ? input.slice(-200) : [])
    .filter((r) => r && typeof r === 'object' && typeof r.win === 'boolean');
  const games = records.length, wins = records.filter((r) => r.win).length;
  const losses = games - wins, winRate = rate(wins, games);
  const recent = records.slice(-10), recentWins = recent.filter((r) => r.win).length;
  const prev = records.slice(-20, -10), prevWins = prev.filter((r) => r.win).length;
  const recentRate = rate(recentWins, recent.length), prevRate = rate(prevWins, prev.length);
  const delta = recentRate !== null && prevRate !== null
    ? +((recentRate - prevRate) * 100).toFixed(1) : null;
  const turns = records.filter((r) => Number.isFinite(r.turn) && r.turn > 0);
  const avgTurn = turns.length
    ? +(turns.reduce((a, r) => a + r.turn, 0) / turns.length).toFixed(1) : null;
  const st = streaks(records), formats = formatSplit(records);
  const favorites = favoriteDecks(records), title = careerTitle(games);
  const sample = games === 0 ? 'empty' : games < 10 ? 'insufficient' : games < 30 ? 'preliminary' : 'enough';
  const mainFormat = formats.length
    ? [...formats].sort((a, b) => b.games - a.games)[0] : null;
  const storyZh = games === 0
    ? '機制：尚無對局記錄，生涯頁待第一局完成後產生。劇情：郵袋已備好，信使尚未啟程，JunAiKey 在 Core Bastion 前等第一封信。'
    : `機制：生涯 ${games} 場 ${wins} 勝 ${losses} 敗，勝率 ${pct(winRate)}`
      + (mainFormat ? `，主戰賽制 ${mainFormat.format === 'legacy' ? 'Legacy DC01' : mainFormat.format === 'standard' ? 'Standard' : '未記錄'}（${mainFormat.games} 場）` : '')
      + `，最佳 ${st.bestWin} 連勝，目前${st.current > 0 ? `${st.current} 連勝` : st.current < 0 ? `${-st.current} 連敗` : '無連勝'}`
      + (favorites[0] ? `，常用牌組「${favorites[0].name}」（${favorites[0].games} 場）` : '')
      + `，稱號「${title.zh}」。劇情：信使的郵路以封緘控節奏、以奉獻換轉機，每一場都寫進 JunAiKey 的生涯郵戳，Core Bastion 見證勝負。`
      + (sample === 'insufficient' ? '樣本不足（<10 場），勝率僅供參考，不下結論。' : '');
  const storyEn = games === 0
    ? 'Mechanic: no match records yet; the career page appears after your first game. Story: the mailbag is ready and JunAiKey waits at the Core Bastion for the first letter.'
    : `Mechanic: ${games} career games, ${wins} wins, ${losses} losses, ${pct(winRate)} win rate`
      + `, best ${st.bestWin}-win streak, title "${title.en}"`
      + (favorites[0] ? `, most-played deck "${favorites[0].name}" (${favorites[0].games} games)` : '')
      + `. Story: Seal sets the tempo and Devotion turns the route; every game is stamped into the JunAiKey career record before the Core Bastion.`
      + (sample === 'insufficient' ? ' Sample under 10 games — win rate is indicative only.' : '');
  return { games, wins, losses, winRate, recentGames: recent.length, recentWins,
    recentRate, prevRate, delta, avgTurn, turnGames: turns.length,
    streaks: st, formats, mainFormat, favorites, title, sample,
    firstAt: records[0]?.at || null, lastAt: records[games - 1]?.at || null,
    storyZh, storyEn, valuesChanged: false };
}
