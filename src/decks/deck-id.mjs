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
    .map(r => ({ ...r, winRate: r.games ? +(r.wins / r.games).toFixed(3) : 0 }))
    .sort((a, b) => b.winRate - a.winRate || b.wins - a.wins || b.games - a.games || a.id.localeCompare(b.id))
    .slice(0, limit);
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
