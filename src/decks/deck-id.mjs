// 牌組 ID（2026-12-17）：穩定雜湊 ID／自組 8 槽／對手記錄／本機排行榜／一鍵分享純邏輯。
// arena/deck-id.js 為同步懶載副本。只存本機、不蒐個資、不自動上傳；不改規則/數值。
export const MAX_SLOTS = 8;
export const DECK_ID_RE = /^OMNI-DK-[0-9A-Z]{8}$/;

// canonical：format + 排序後 gid×n；同牌組（張數相同）恆同 ID，改名不影響。
export function canonicalDeck(counts, format = 'standard') {
  const parts = Object.entries(counts || {})
    .filter(([, n]) => Number.isInteger(n) && n > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([gid, n]) => `${gid}x${n}`);
  return `${format}|${parts.join(',')}`;
}
// FNV-1a 32-bit ×2（不同 offset 拼接）→ base36 大寫 8 碼，碰撞機率低且可離線驗算。
export function deckId(counts, format = 'standard') {
  const s = canonicalDeck(counts, format);
  if (!s.includes('x')) return null;
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  const code = (h1.toString(36) + h2.toString(36)).toUpperCase().replace(/[^0-9A-Z]/g, '').padStart(8, '0').slice(0, 8);
  return `OMNI-DK-${code}`;
}
export const isDeckId = (s) => DECK_ID_RE.test(String(s || ''));

// 自組 8 槽：陣列定長 8，空槽 null；舊 slots 物件（name→counts）遷移取前 8。
export function normalizeSlots(input) {
  const out = Array(MAX_SLOTS).fill(null);
  const put = (i, name, counts, format) => {
    if (i >= MAX_SLOTS || !counts || typeof counts !== 'object') return;
    const clean = {};
    for (const [gid, n] of Object.entries(counts)) if (Number.isInteger(n) && n > 0) clean[gid] = n;
    if (!Object.keys(clean).length) return;
    out[i] = { name: String(name || `自組牌組 ${i + 1}`).slice(0, 40), counts: clean,
      format: format === 'legacy' ? 'legacy' : 'standard', id: deckId(clean, format) };
  };
  if (Array.isArray(input)) input.slice(0, MAX_SLOTS).forEach((s, i) => s && put(i, s.name, s.counts, s.format));
  else if (input && typeof input === 'object') Object.entries(input).slice(0, MAX_SLOTS).forEach(([name, counts], i) => put(i, name, counts));
  return out;
}
export function setSlot(slots, i, name, counts, format = 'standard') {
  if (!Number.isInteger(i) || i < 0 || i >= MAX_SLOTS) return { ok: false, reason: '槽位須 1–8' };
  const next = normalizeSlots(slots);
  if (!counts || !Object.keys(counts).length) { next[i] = null; return { ok: true, slots: next }; }
  next[i] = normalizeSlots([{ name, counts, format }])[0];
  return { ok: true, slots: next };
}

// 對局記錄：own/foe 各 {name,counts,format}；隨機牌組 counts=null 只記名稱、不給 ID。
export function makeRecord({ own, foe, win, turn = null, at = null }) {
  const side = (d) => d ? { name: String(d.name || '未命名牌組').slice(0, 40),
    id: d.counts ? deckId(d.counts, d.format) : null,
    counts: d.counts || null, format: d.format === 'legacy' ? 'legacy' : 'standard' } : null;
  return { own: side(own), foe: side(foe), win: !!win, turn, at };
}
export function appendRecord(records, rec, cap = 200) {
  return [...(Array.isArray(records) ? records : []), rec].slice(-cap);
}
// 排行榜（本機）：以牌組 ID 聚合自己+對手出賽，勝率→勝場→場次排序；無 ID 不入榜。
export function leaderboard(records, limit = 10) {
  const map = new Map();
  const add = (d, won) => {
    if (!d?.id) return;
    const r = map.get(d.id) || { id: d.id, name: d.name, counts: d.counts, format: d.format, games: 0, wins: 0 };
    r.games++; if (won) r.wins++; r.name = d.name; map.set(d.id, r);
  };
  for (const rec of records || []) { add(rec.own, rec.win); add(rec.foe, !rec.win); }
  return [...map.values()]
    .map(r => { const tr = deckTrend(records, r.id);
      return { ...r, winRate: r.games ? +(r.wins / r.games).toFixed(3) : 0,
        recentWinRate: tr.recentWinRate, delta: tr.delta, streak: tr.streak, trend: tr.label }; })
    .sort((a, b) => b.winRate - a.winRate || b.wins - a.wins || b.games - a.games || a.id.localeCompare(b.id))
    .slice(0, limit);
}
// 勝率趨勢：該牌組出賽序列（自己勝／對手勝皆以該牌組視角），近 window 場 vs 前 window 場。
// 樣本 <3 明示不足不下結論；delta 為百分點差（近−前），無前段為 null 不猜。
export function deckTrend(records, id, window = 10) {
  const seq = [];
  for (const rec of records || []) {
    if (rec.own?.id === id) seq.push({ won: !!rec.win, at: rec.at || null });
    else if (rec.foe?.id === id) seq.push({ won: !rec.win, at: rec.at || null });
  }
  const rate = (a) => a.length ? +(a.filter(x => x.won).length / a.length).toFixed(3) : null;
  const recent = seq.slice(-window), prev = seq.slice(-window * 2, -window);
  const recentWinRate = rate(recent), prevWinRate = rate(prev);
  const delta = recentWinRate !== null && prevWinRate !== null
    ? +((recentWinRate - prevWinRate) * 100).toFixed(1) : null;
  let streak = 0;
  for (let i = seq.length - 1; i >= 0; i--) {
    if (i === seq.length - 1) streak = seq[i].won ? 1 : -1;
    else if ((seq[i].won && streak > 0) || (!seq[i].won && streak < 0)) streak += streak > 0 ? 1 : -1;
    else break;
  }
  const series = seq.map((x, i) => +(seq.slice(0, i + 1).filter(y => y.won).length / (i + 1)).toFixed(3));
  const label = seq.length < 3 ? 'insufficient' : delta === null ? 'flat'
    : delta >= 10 ? 'rising' : delta <= -10 ? 'falling' : 'flat';
  return { id, games: seq.length, wins: seq.filter(x => x.won).length, series,
    recentWinRate, prevWinRate, delta, streak, label, lastAt: seq.at(-1)?.at || null };
}
// 對手牌組分析：以對手牌組聚合我方戰績；最常遇／最難打（≥2 場我方勝率最低）分開標。
export function opponentAnalysis(records, limit = 10) {
  const map = new Map();
  for (const rec of records || []) {
    if (!rec.foe) continue;
    const key = rec.foe.id || `name:${rec.foe.name}`;
    const r = map.get(key) || { id: rec.foe.id || null, name: rec.foe.name, counts: rec.foe.counts || null,
      format: rec.foe.format || 'standard', games: 0, myWins: 0, turns: 0, turnGames: 0, lastAt: null };
    r.games++; if (rec.win) r.myWins++; r.name = rec.foe.name;
    if (rec.foe.counts) r.counts = rec.foe.counts;
    if (Number.isFinite(rec.turn)) { r.turns += rec.turn; r.turnGames++; }
    if (rec.at) r.lastAt = rec.at;
    map.set(key, r);
  }
  const rows = [...map.values()].map(r => ({ ...r,
    myWinRate: r.games ? +(r.myWins / r.games).toFixed(3) : 0,
    avgTurn: r.turnGames ? +(r.turns / r.turnGames).toFixed(1) : null }))
    .sort((a, b) => b.games - a.games || a.myWinRate - b.myWinRate || a.name.localeCompare(b.name));
  const eligible = rows.filter(r => r.games >= 2);
  return { total: rows.reduce((s, r) => s + r.games, 0), distinct: rows.length,
    rows: rows.slice(0, limit), mostFaced: rows[0] || null,
    hardest: eligible.length ? [...eligible].sort((a, b) => a.myWinRate - b.myWinRate || b.games - a.games)[0] : null };
}
// 一鍵挑戰計畫：只接受完整 30 張且 ID 與內容相符的牌組，不補牌、不猜測。
export function challengePlan(row) {
  if (!row?.counts) return { ok: false, reason: '無牌組內容（隨機牌組不可挑戰）' };
  const total = Object.values(row.counts).reduce((s, n) => s + (Number.isInteger(n) ? n : 0), 0);
  if (total !== 30) return { ok: false, reason: `主牌組須 30 張（現 ${total}）` };
  const id = deckId(row.counts, row.format);
  if (row.id && row.id !== id) return { ok: false, reason: '牌組 ID 與內容不符，拒絕挑戰' };
  return { ok: true, foe: { name: String(row.name || '排行榜牌組').slice(0, 40), id,
    counts: row.counts, format: row.format === 'legacy' ? 'legacy' : 'standard' } };
}
// 機制—劇情融合（呈現層）：趨勢判讀對應維度郵路，canon JunAiKey/Core Bastion/Seal/Devotion。
export function rankStory(row) {
  const t = row?.trend || 'flat';
  const map = {
    rising: ['近況勝率上升，封緘節奏成形', '信使的郵路越走越順，Core Bastion 前的信標逐封點亮。',
      'Recent win rate rising; Seal tempo forming', 'The courier route smooths out, beacons lighting before the Core Bastion.'],
    falling: ['近況勝率下滑，檢視費用曲線與奉獻時機', '郵路遇上逆風，JunAiKey 提醒先守主堡再談反擊。',
      'Recent win rate falling; review curve and Devotion timing', 'Headwinds on the route — JunAiKey counsels guarding the Bastion first.'],
    insufficient: ['樣本不足（<3 場），不下結論', '第一封信才剛寄出，郵戳未乾，不急著定版。',
      'Insufficient sample (<3 games); no verdict', 'The first letter just left; the postmark is still wet.'],
    flat: ['勝率持平，穩定送達', '郵路如常，封緘與奉獻各守其位。',
      'Win rate steady, deliveries on time', 'The route holds; Seal and Devotion each keep their place.'],
  };
  const [mechanic, story, mechanicEn, storyEn] = map[t] || map.flat;
  return { mechanic, story, mechanicEn, storyEn, fused: `機制：${mechanic}。劇情：${story}`,
    fusedEn: `Mechanic: ${mechanicEn}. Story: ${storyEn}` };
}
export function opponentHistory(records, limit = 10) {
  return [...(records || [])].reverse().filter(r => r.foe).slice(0, limit)
    .map(r => ({ name: r.foe.name, id: r.foe.id, win: r.win, turn: r.turn, at: r.at }));
}
// 一鍵分享文字：名稱＋ID＋牌組碼＋連結（連結由 UI 以 ?ref=deck&deck= 組）。
export function shareText({ name, counts, format = 'standard', code = '', url = '' }) {
  const id = deckId(counts, format);
  const lines = [`萬能卡牌 TCG 牌組「${String(name || '自訂牌組').slice(0, 40)}」`, id ? `牌組 ID Deck ID：${id}` : ''];
  if (code) lines.push(`牌組碼 Deck code：${code}`);
  if (url) lines.push(url);
  return lines.filter(Boolean).join('\n');
}

// ── 8 套備份匯入匯出＋分享落地預覽（2026-12-17）──
// 備份包：kind/v/exportedAt/8 槽（含牌組 ID）/checksum；匯入先預覽計畫、不靜默覆寫。
function fnv(s) { let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0'); }
export function exportSlotsBackup(slots, at = null) {
  const norm = normalizeSlots(slots);
  const body = { kind: 'omnicard-deckslots', v: 1, exportedAt: at,
    slots: norm.map(s => s && { name: s.name, format: s.format, id: s.id, counts: s.counts }) };
  return { ...body, checksum: fnv(JSON.stringify(body.slots)) };
}
export function parseSlotsBackup(input) {
  let d = input;
  if (typeof input === 'string') { try { d = JSON.parse(input); } catch { return { ok: false, reason: '備份檔不是合法 JSON' }; } }
  if (!d || d.kind !== 'omnicard-deckslots') return { ok: false, reason: '不是 8 套牌組備份檔' };
  if (d.v !== 1) return { ok: false, reason: `不支援的備份版本 v${d.v}（未來版本不猜測匯入）` };
  if (!Array.isArray(d.slots) || d.slots.length > MAX_SLOTS) return { ok: false, reason: '備份槽位須為至多 8 槽陣列' };
  if (d.checksum && d.checksum !== fnv(JSON.stringify(d.slots))) return { ok: false, reason: '備份 checksum 不符，檔案可能損毀' };
  for (const s of d.slots) {
    if (!s) continue;
    if (!s.counts || typeof s.counts !== 'object') return { ok: false, reason: '備份槽缺少牌組內容' };
    if (s.id && s.id !== deckId(s.counts, s.format)) return { ok: false, reason: `牌組 ID 與內容不符：${s.id}` };
  }
  const slots = normalizeSlots(d.slots);
  return { ok: true, slots, exportedAt: d.exportedAt || null,
    filled: slots.filter(Boolean).length };
}
// 匯入計畫（預覽）：mode=fill 只填空槽不覆寫；replace 覆蓋全部（含以空槽清空）。
export function importSlotsPlan(current, incoming, mode = 'fill') {
  const cur = normalizeSlots(current), inc = normalizeSlots(incoming);
  const rows = inc.map((s, i) => ({ slot: i + 1, incoming: s, current: cur[i],
    action: !s ? (mode === 'replace' && cur[i] ? 'clear' : 'skip-empty')
      : !cur[i] ? 'fill' : cur[i].id === s.id ? 'same'
      : mode === 'replace' ? 'overwrite' : 'skip-conflict' }));
  const next = cur.map((c, i) => rows[i].action === 'fill' || rows[i].action === 'overwrite' ? inc[i]
    : rows[i].action === 'clear' ? null : c);
  const count = (a) => rows.filter(r => r.action === a).length;
  return { mode, rows, next, summary: { fill: count('fill'), overwrite: count('overwrite'),
    clear: count('clear'), same: count('same'), skipped: count('skip-conflict') + count('skip-empty') } };
}
// 分享牌組碼 v2：含 format＋牌組 ID（v1 舊碼仍可解析，format 預設 standard 並標示）。
const b64e = (s) => Buffer.from(s, 'utf8').toString('base64url');
const b64d = (s) => Buffer.from(s, 'base64url').toString('utf8');
export function encodeDeckCode({ name, counts, format = 'standard' }) {
  const main = {}; Object.keys(counts || {}).sort().forEach(g => { if (counts[g] > 0) main[g] = counts[g]; });
  return 'OMNI-DECK-1.' + b64e(JSON.stringify({ v: 2, name: String(name || '自訂牌組').slice(0, 40),
    format: format === 'legacy' ? 'legacy' : 'standard', id: deckId(main, format), main }));
}
export function decodeDeckCode(code) {
  const raw = String(code || '').trim();
  if (!raw.startsWith('OMNI-DECK-1.')) return { ok: false, reason: '須以 OMNI-DECK-1. 開頭' };
  let d; try { d = JSON.parse(b64d(raw.slice(12))); } catch { return { ok: false, reason: '牌組碼損毀，無法解析' }; }
  if (!d || ![1, 2].includes(d.v) || !d.main || typeof d.main !== 'object' || Array.isArray(d.main))
    return { ok: false, reason: '牌組碼格式不合法' };
  const format = d.format === 'legacy' ? 'legacy' : 'standard';
  const counts = {}; let total = 0;
  for (const [gid, n] of Object.entries(d.main)) {
    if (!/^(courier|omni|dc01|cc01):[A-Za-z0-9-]+$/.test(gid) || !Number.isInteger(n) || n < 1)
      return { ok: false, reason: `不合法卡號或張數：${gid}` };
    counts[gid] = n; total += n;
  }
  const id = deckId(counts, format);
  if (d.id && d.id !== id) return { ok: false, reason: '牌組 ID 與內容不符，拒絕預覽' };
  return { ok: true, name: String(d.name || '匯入牌組').slice(0, 40), counts, format, id,
    total, complete: total === 30, legacyCode: d.v === 1,
    kinds: Object.keys(counts).length };
}
// 分享落地預覽：?ref=deck&deck=<碼> 只預覽不覆寫；挑戰連結（ref=share）不攔截。
export function shareLandingPreview(search) {
  const q = new URLSearchParams(String(search || '').replace(/^\?/, ''));
  if (q.get('ref') !== 'deck' || !q.get('deck')) return null;
  const p = decodeDeckCode(q.get('deck'));
  return p.ok ? { ...p, code: q.get('deck') } : { ok: false, reason: p.reason };
}
