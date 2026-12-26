// 平衡儀表板真人數據匯入（docs/BALANCE-IMPORT.md）：彙總玩家自願匯出的
// match_complete 事件，先後手勝率＋卡牌使用；純本機、不自動上傳、不蒐個資、
// 不改任何卡牌/規則數值——只出判讀，調值仍待 DingJun 裁決。
export const CARD_ID_RE = /^[A-Za-z0-9:_-]{1,40}$/;
export const BALANCE_SAMPLE = { preliminary: 30, actionable: 100 };
const rate = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const cleanTag = (v) => { v = String(v || '').toLowerCase().trim(); return /^[a-z0-9_-]{1,32}$/.test(v) ? v : ''; };

// 白名單清洗單筆 match_complete：丟棄 anonId/email/name/ip/deck/hand 等一切非白名單欄位。
export function sanitizeMatchEvent(e = {}) {
  if (!e || typeof e !== 'object' || e.e !== 'match_complete' || typeof e.win !== 'boolean') return null;
  const out = { e: 'match_complete', win: e.win };
  if (typeof e.first === 'boolean') out.first = e.first; // 玩家是否先手；舊匯出無此欄位＝未知，不猜
  const cards = (Array.isArray(e.cards) ? e.cards : [])
    .filter((c) => typeof c === 'string' && CARD_ID_RE.test(c)).slice(0, 60);
  if (cards.length) out.cards = cards; // 本局玩家實際打出的卡 id（含重複張數）
  const TRIAL_IDS = ['second-shield2-draw1-20261225','second-shield6-draw2-trial-20261226','second-shield10-draw1-trial-20261226'];
  if (TRIAL_IDS.includes(e.trial)) out.trial = e.trial;
  const mode = cleanTag(e.mode); if (mode) out.mode = mode;
  const pool = cleanTag(e.pool); if (pool) out.pool = pool;
  const turn = Math.floor(Number(e.turn) || 0);
  if (turn > 0 && turn <= 200) out.turn = turn;
  return out;
}
export function sanitizeMatchEvents(events = []) {
  return (Array.isArray(events) ? events : []).map(sanitizeMatchEvent).filter(Boolean);
}

function bucket() { return { matches: 0, wins: 0, winRate: 0 }; }
function finish(b) { b.winRate = rate(b.wins, b.matches); return b; }

// 自願匯出彙總：只接受 voluntary:true；非自願/壞檔計 rejected，不猜、不補。
export function aggregateVoluntaryBalance(exportsList = []) {
  const list = Array.isArray(exportsList) ? exportsList : [exportsList];
  let accepted = 0, rejected = 0; const matches = [];
  for (const item of list) {
    let obj = item;
    if (typeof item === 'string') { try { obj = JSON.parse(item); } catch { rejected++; continue; } }
    if (!obj || typeof obj !== 'object' || obj.voluntary !== true || !Array.isArray(obj.events)) { rejected++; continue; }
    accepted++; matches.push(...sanitizeMatchEvents(obj.events));
  }
  const overall = bucket(), asFirst = bucket(), asSecond = bucket();
  let firstUnknown = 0, firstSideWins = 0, firstKnown = 0, turnSum = 0, turnCount = 0;
  const byMode = {}, byPool = {}, byTrial = {}, cardMap = new Map();
  const bumpTag = (map, key, win) => { if (!key) return; const b = map[key] || (map[key] = bucket()); b.matches++; if (win) b.wins++; };
  for (const m of matches) {
    overall.matches++; if (m.win) overall.wins++;
    if (m.first === true) { asFirst.matches++; if (m.win) asFirst.wins++; }
    else if (m.first === false) { asSecond.matches++; if (m.win) asSecond.wins++; }
    else firstUnknown++;
    if (typeof m.first === 'boolean') { firstKnown++; if (m.first === m.win) firstSideWins++; }
    if (m.turn) { turnSum += m.turn; turnCount++; }
    bumpTag(byMode, m.mode, m.win); bumpTag(byPool, m.pool, m.win); bumpTag(byTrial, m.trial, m.win);
    const seen = new Set();
    for (const id of m.cards || []) {
      const c = cardMap.get(id) || { id, matches: 0, copies: 0, wins: 0, winRate: 0, playRate: 0 };
      c.copies++; if (!seen.has(id)) { seen.add(id); c.matches++; if (m.win) c.wins++; }
      cardMap.set(id, c);
    }
  }
  const cards = [...cardMap.values()]
    .map((c) => ({ ...c, winRate: rate(c.wins, c.matches), playRate: rate(c.matches, overall.matches) }))
    .sort((a, b) => b.matches - a.matches || b.copies - a.copies || a.id.localeCompare(b.id));
  for (const map of [byMode, byPool, byTrial]) for (const k of Object.keys(map)) finish(map[k]);
  const firstPlayerWinRate = rate(firstSideWins, firstKnown);
  const sample = firstKnown >= BALANCE_SAMPLE.actionable ? 'actionable'
    : firstKnown >= BALANCE_SAMPLE.preliminary ? 'preliminary' : 'insufficient';
  // 判讀只給方向：樣本不足不下結論；達標才對照 48–52% 目標，仍不自動調值。
  const assessment = sample === 'insufficient'
    ? `先後手已知樣本 ${firstKnown} 局 < ${BALANCE_SAMPLE.preliminary}，不足判讀，先累積真人匯出。`
    : sample === 'preliminary'
      ? `先手勝率 ${firstPlayerWinRate}%（${firstKnown} 局，初步訊號）；未達 ${BALANCE_SAMPLE.actionable} 局前不調值。`
      : firstPlayerWinRate > 52
        ? `先手勝率 ${firstPlayerWinRate}%（${firstKnown} 局）高於目標 48–52%：後手護盾+2＋抽1 試行已上線（2026-12-25），以試行後數據判讀，勿再疊加補償。`
        : firstPlayerWinRate < 48
          ? `先手勝率 ${firstPlayerWinRate}%（${firstKnown} 局）低於目標 48–52%：檢視後手補償是否過強，待 DingJun 裁決。`
          : `先手勝率 ${firstPlayerWinRate}%（${firstKnown} 局）在目標 48–52% 內：不調先後手補償。`;
  return {
    voluntary: true, localOnly: true, autoUpload: false, personalData: false, valuesChanged: false,
    note: '本機彙總自願匯出真人對局；未自動上傳、未蒐個資、不改數值。Local aggregate of voluntary human-match exports; never auto-uploaded, no personal data, no values changed.',
    files: { accepted, rejected, total: list.length },
    duplicateWarning: '無匿名 ID 可去重；同一玩家重複匯出會重複計數。No anon ID retained, so duplicate exports double-count.',
    matches: overall.matches, playerWinRate: rate(overall.wins, overall.matches),
    asFirst: finish(asFirst), asSecond: finish(asSecond), firstUnknown,
    firstPlayerWinRate, firstKnown, targetFirstWinRate: [48, 52],
    avgTurns: turnCount ? Math.round((turnSum / turnCount) * 100) / 100 : 0,
    byMode, byPool, byTrial, cards, sample, assessment,
  };
}
