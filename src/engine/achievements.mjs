// 成就系統（2026-12-17）：對局／連勝／牌組／劇情成就與稱號劇情融合。
// 純邏輯，arena 同步懶載副本 arena/achievements.js；只讀既有本機記錄
// （對局上限 200、戰役星級、8 套牌組槽），不改規則、數值、存檔，不發獎勵；
// 資料不足明示進度，不捏造未記錄的對局或關卡。
const clampInt = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v) || 0)));

export const ACHIEVEMENT_TITLES = [
  [0, '郵路新芽', 'Route Sprout'], [4, '封緘學徒', 'Seal Apprentice'],
  [8, '奉獻行者', 'Devotion Walker'], [12, 'JunAiKey 守望者', 'JunAiKey Warden'],
  [16, '郵路傳奇候補', 'Route Legend in Waiting'],
];
export function achievementTitle(unlocked) {
  let cur = ACHIEVEMENT_TITLES[0], next = null;
  for (const t of ACHIEVEMENT_TITLES) { if (unlocked >= t[0]) cur = t; else { next = t; break; } }
  return { zh: cur[1], en: cur[2], at: cur[0],
    next: next ? { zh: next[1], en: next[2], at: next[0], remain: next[0] - unlocked } : null };
}

// 成就定義：cat 分類、target 門檻、metric 對應彙總指標；reward 一律 null（不改經濟）。
export const ACHIEVEMENTS = [
  { id: 'match-first', cat: 'match', metric: 'games', target: 1, zh: '第一封信', en: 'First Letter' },
  { id: 'match-first-win', cat: 'match', metric: 'wins', target: 1, zh: '郵路首勝', en: 'First Route Victory' },
  { id: 'match-wins-10', cat: 'match', metric: 'wins', target: 10, zh: '十勝郵戳', en: 'Ten-Win Stamp' },
  { id: 'match-wins-50', cat: 'match', metric: 'wins', target: 50, zh: '五十勝郵戳', en: 'Fifty-Win Stamp' },
  { id: 'match-games-100', cat: 'match', metric: 'games', target: 100, zh: '百局信使', en: 'Hundred-Game Courier' },
  { id: 'streak-3', cat: 'streak', metric: 'bestWinStreak', target: 3, zh: '三連封緘', en: 'Triple Seal' },
  { id: 'streak-5', cat: 'streak', metric: 'bestWinStreak', target: 5, zh: '五連郵路', en: 'Five-Route Streak' },
  { id: 'streak-10', cat: 'streak', metric: 'bestWinStreak', target: 10, zh: '十連奉獻', en: 'Tenfold Devotion' },
  { id: 'deck-variety-3', cat: 'deck', metric: 'distinctDecks', target: 3, zh: '三套郵袋', en: 'Three Mailbags' },
  { id: 'deck-variety-5', cat: 'deck', metric: 'distinctDecks', target: 5, zh: '五套郵袋', en: 'Five Mailbags' },
  { id: 'deck-formats', cat: 'deck', metric: 'formatsWon', target: 2, zh: '雙賽制信使', en: 'Dual-Format Courier' },
  { id: 'deck-loyal-20', cat: 'deck', metric: 'topDeckGames', target: 20, zh: '本命牌組', en: 'Signature Deck' },
  { id: 'deck-slots-8', cat: 'deck', metric: 'filledSlots', target: 8, zh: '八槽滿載', en: 'Eight Slots Loaded' },
  { id: 'story-first', cat: 'story', metric: 'stagesCleared', target: 1, zh: '正傳啟程', en: 'Saga Begins' },
  { id: 'story-10', cat: 'story', metric: 'stagesCleared', target: 10, zh: '十關郵路', en: 'Ten-Stage Route' },
  { id: 'story-34', cat: 'story', metric: 'stagesCleared', target: 34, zh: '正傳全通', en: 'Saga Complete' },
  { id: 'story-stars-50', cat: 'story', metric: 'totalStars', target: 50, zh: '五十星郵戳', en: 'Fifty-Star Stamp' },
  { id: 'story-stars-102', cat: 'story', metric: 'totalStars', target: 102, zh: '滿星傳奇', en: 'Full-Star Legend' },
];

export function achievementMetrics(input = {}) {
  if (!input || typeof input !== 'object') input = {};
  const records = (Array.isArray(input.records) ? input.records.slice(-200) : [])
    .filter((r) => r && typeof r === 'object' && typeof r.win === 'boolean');
  const games = records.length, wins = records.filter((r) => r.win).length;
  let run = 0, bestWinStreak = 0;
  const decks = new Map(), formatsWon = new Set();
  for (const r of records) {
    run = r.win ? run + 1 : 0; bestWinStreak = Math.max(bestWinStreak, run);
    if (r.own) {
      const key = r.own.id || `name:${r.own.name || '未命名牌組'}`;
      decks.set(key, (decks.get(key) || 0) + 1);
      if (r.win && (r.own.format === 'standard' || r.own.format === 'legacy'))
        formatsWon.add(r.own.format);
    }
  }
  const stars = input.campaign && typeof input.campaign === 'object'
    && input.campaign.stars && typeof input.campaign.stars === 'object'
    ? Object.values(input.campaign.stars) : [];
  const starVals = stars.map((v) => clampInt(v, 0, 3));
  const slots = Array.isArray(input.deckSlots) ? input.deckSlots.slice(0, 8) : [];
  return { games, wins, losses: games - wins, bestWinStreak,
    distinctDecks: decks.size,
    topDeckGames: decks.size ? Math.max(...decks.values()) : 0,
    formatsWon: formatsWon.size,
    filledSlots: slots.filter((s) => s && typeof s === 'object'
      && (s.id || s.name || (Array.isArray(s.cards) && s.cards.length))).length,
    stagesCleared: Math.min(34, starVals.filter((v) => v > 0).length),
    totalStars: Math.min(102, starVals.reduce((a, v) => a + v, 0)) };
}

export function analyzeAchievements(input = {}) {
  const metrics = achievementMetrics(input);
  const list = ACHIEVEMENTS.map((a) => {
    const value = metrics[a.metric] ?? 0;
    return { ...a, value, unlocked: value >= a.target,
      remain: Math.max(0, a.target - value),
      progress: +(Math.min(1, value / a.target)).toFixed(3), reward: null };
  });
  const unlocked = list.filter((a) => a.unlocked).length;
  const byCat = {};
  for (const a of list) {
    byCat[a.cat] ??= { total: 0, unlocked: 0 };
    byCat[a.cat].total++; if (a.unlocked) byCat[a.cat].unlocked++;
  }
  const next = list.filter((a) => !a.unlocked)
    .sort((x, y) => y.progress - x.progress || x.remain - y.remain)[0] || null;
  const title = achievementTitle(unlocked);
  const storyZh = `機制：成就 ${unlocked}/${list.length} 解鎖`
    + `（對局 ${byCat.match.unlocked}/${byCat.match.total}、連勝 ${byCat.streak.unlocked}/${byCat.streak.total}`
    + `、牌組 ${byCat.deck.unlocked}/${byCat.deck.total}、劇情 ${byCat.story.unlocked}/${byCat.story.total}）`
    + `，稱號「${title.zh}」`
    + (next ? `，最接近「${next.zh}」（${next.value}/${next.target}）` : '，全成就達成')
    + `。劇情：每一枚郵戳都是信使在 Core Bastion 前的見證——封緘 Seal 控節奏、奉獻 Devotion 換轉機，JunAiKey 把勝負與正傳星光一併收進郵袋。`
    + (metrics.games === 0 && metrics.stagesCleared === 0
      ? '尚無對局與關卡記錄，成就待第一封信送達後開始累積，不捏造進度。' : '');
  const storyEn = `Mechanic: ${unlocked}/${list.length} achievements unlocked`
    + ` (match ${byCat.match.unlocked}/${byCat.match.total}, streak ${byCat.streak.unlocked}/${byCat.streak.total}`
    + `, deck ${byCat.deck.unlocked}/${byCat.deck.total}, story ${byCat.story.unlocked}/${byCat.story.total})`
    + `, title "${title.en}"`
    + (next ? `, closest "${next.en}" (${next.value}/${next.target})` : ', all achievements complete')
    + `. Story: every stamp witnesses the courier before the Core Bastion — Seal sets the tempo, Devotion turns the route, and JunAiKey gathers wins and saga stars into one mailbag.`
    + (metrics.games === 0 && metrics.stagesCleared === 0
      ? ' No match or stage records yet; progress starts with the first letter.' : '');
  return { metrics, list, unlocked, total: list.length, byCat, next, title,
    storyZh, storyEn, valuesChanged: false };
}
