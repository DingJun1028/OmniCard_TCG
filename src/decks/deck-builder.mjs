// 牌組構建工具 P1（2026-12-16）：Standard 構築純邏輯，arena UI 同步此邏輯。
// 主牌組 30、同名上限 3、傳說（L / legendary）上限 1；覺醒卡不進主牌組（獨立覺醒區 4）。
import { DECK_RULES, globalId, validateDeck } from '../formats/standard.mjs';

export const DECK_CODE_PREFIX = 'OMNI-DECK-1.';
export const isAwakeningCard = (c) => String(c?.type || '').includes('覺醒');
export const capFor = (c) => (c?.rarity === 'L' || c?.rarity === 'legendary')
  ? DECK_RULES.maxLegendaryCopies : DECK_RULES.maxCopies;

// catalog: Map<globalId, {pool,id,name,type,cost,rarity,...}>
export function buildCatalog(pools) { // pools: [{pool, cards}]
  const map = new Map();
  for (const { pool, cards } of pools) {
    for (const c of cards) {
      if (isAwakeningCard(c)) continue; // 覺醒區獨立，不入主牌組目錄
      map.set(globalId(pool, c.id), { ...c, pool, gid: globalId(pool, c.id) });
    }
  }
  return map;
}

export const totalCount = (counts) => Object.values(counts || {}).reduce((s, n) => s + (n || 0), 0);

// 回傳新 counts（不改原物件）；超過上限/總數/未知卡時回 {ok:false, reason}
export function addCard(counts, gid, catalog) {
  const card = catalog.get(gid);
  if (!card) return { ok: false, reason: `未知卡牌 ${gid}` };
  if ((counts[gid] || 0) >= capFor(card)) return { ok: false, reason: `${card.name} 已達上限 ${capFor(card)}` };
  if (totalCount(counts) >= DECK_RULES.main) return { ok: false, reason: `主牌組已滿 ${DECK_RULES.main} 張` };
  return { ok: true, counts: { ...counts, [gid]: (counts[gid] || 0) + 1 } };
}
export function removeCard(counts, gid) {
  if (!counts[gid]) return { ok: false, reason: '牌組中沒有這張卡' };
  const next = { ...counts };
  if (next[gid] <= 1) delete next[gid]; else next[gid]--;
  return { ok: true, counts: next };
}

export function validateCounts(counts, catalog) {
  const errors = [];
  const cards = [];
  for (const [gid, n] of Object.entries(counts || {})) {
    const card = catalog.get(gid);
    if (!card) { errors.push(`未知卡牌 ${gid}`); continue; }
    if (!Number.isInteger(n) || n < 1) { errors.push(`${gid} 張數不合法`); continue; }
    for (let i = 0; i < n; i++) cards.push({ pool: card.pool, id: card.id, rarity: card.rarity === 'legendary' ? 'L' : card.rarity });
  }
  const v = validateDeck(cards);
  return { ok: errors.length === 0 && v.ok, errors: [...errors, ...v.errors], total: totalCount(counts) };
}

export function deckStats(counts, catalog) {
  const curve = Array(8).fill(0); // 費用 0..6, 7+
  const types = {};
  let total = 0, costSum = 0;
  for (const [gid, n] of Object.entries(counts || {})) {
    const card = catalog.get(gid);
    if (!card || !Number.isInteger(n) || n < 1) continue;
    total += n; costSum += (card.cost || 0) * n;
    curve[Math.min(7, Math.max(0, card.cost || 0))] += n;
    types[card.type] = (types[card.type] || 0) + n;
  }
  return { total, avgCost: total ? +(costSum / total).toFixed(2) : 0, curve, types };
}

// 關鍵字篩選（專家建議#4）：kw 欄位含【】與頓號分隔，子字串比對即可涵蓋。
export const KEYWORDS = ['速攻', '先攻', '嘲諷', '貫穿', '帷幕', '飛行', '隱匿', '陷阱', '全域環境'];

export function filterCards(catalog, { q = '', pool = '', maxCost = null, keyword = '' } = {}) {
  const needle = String(q).trim().toLowerCase();
  return [...catalog.values()]
    .filter((c) => !pool || c.pool === pool)
    .filter((c) => maxCost == null || (c.cost || 0) <= maxCost)
    .filter((c) => !keyword || String(c.kw || '').includes(keyword))
    .filter((c) => !needle || c.name.toLowerCase().includes(needle) || c.gid.toLowerCase().includes(needle)
      || String(c.type).includes(needle) || String(c.kw || '').includes(needle))
    .sort((a, b) => (a.cost - b.cost) || a.gid.localeCompare(b.gid));
}

// 牌組碼：OMNI-DECK-1.<base64url(JSON {v:1,name,main:{gid:n}})>
const b64urlEncode = (s) => Buffer.from(s, 'utf8').toString('base64url');
const b64urlDecode = (s) => Buffer.from(s, 'base64url').toString('utf8');
export function encodeDeckCode(name, counts) {
  const main = {};
  for (const [gid, n] of Object.entries(counts || {}).sort()) if (n > 0) main[gid] = n;
  return DECK_CODE_PREFIX + b64urlEncode(JSON.stringify({ v: 1, name: String(name || '自訂牌組').slice(0, 40), main }));
}
export function decodeDeckCode(code) {
  const s = String(code || '').trim();
  if (!s.startsWith(DECK_CODE_PREFIX)) throw new Error('不是 OmniCard 牌組碼（須以 OMNI-DECK-1. 開頭）');
  let d;
  try { d = JSON.parse(b64urlDecode(s.slice(DECK_CODE_PREFIX.length))); } catch { throw new Error('牌組碼損毀，無法解析'); }
  if (!d || d.v !== 1 || typeof d.main !== 'object' || !d.main || Array.isArray(d.main)) throw new Error('牌組碼格式不合法');
  const counts = {};
  for (const [gid, n] of Object.entries(d.main)) {
    if (!/^(courier|omni):[A-Za-z0-9-]+$/.test(gid)) throw new Error(`牌組碼含不合法卡號 ${gid}`);
    if (!Number.isInteger(n) || n < 1 || n > DECK_RULES.maxCopies) throw new Error(`${gid} 張數不合法`);
    counts[gid] = n;
  }
  if (totalCount(counts) > DECK_RULES.main) throw new Error(`主牌組超過 ${DECK_RULES.main} 張`);
  return { name: String(d.name || '匯入牌組').slice(0, 40), counts };
}

// 預組複製：預組 main 為裸卡號（courier 池），轉全域 ID counts 供構築器修改。
export function copyPrecon(deck, namespace = 'courier') {
  const counts = {};
  for (const [id, n] of Object.entries(deck?.main || {})) {
    counts[id.includes(':') ? id : `${namespace}:${id}`] = n;
  }
  return { name: String(deck?.name || '預組複製').slice(0, 40), counts };
}

// 匯入預覽（不拋錯、不覆寫現有牌組）：逐項列缺卡（未知/非 Standard）與非法
// （張數超上限、總數不合），known 為可匯入部分，ok 才可整筆套用。
export function previewDeckCode(code, catalog) {
  const fail = (msg) => ({ ok: false, name: '', total: 0, missing: [], illegal: [msg], known: {}, stats: null });
  const s = String(code || '').trim();
  if (!s.startsWith(DECK_CODE_PREFIX)) return fail('不是 OmniCard 牌組碼（須以 OMNI-DECK-1. 開頭）');
  let d;
  try { d = JSON.parse(b64urlDecode(s.slice(DECK_CODE_PREFIX.length))); } catch { return fail('牌組碼損毀，無法解析'); }
  if (!d || d.v !== 1 || typeof d.main !== 'object' || !d.main || Array.isArray(d.main)) return fail('牌組碼格式不合法');
  const missing = [], illegal = [], known = {};
  let total = 0;
  for (const [gid, n] of Object.entries(d.main)) {
    if (Number.isInteger(n)) total += n;
    if (!/^(courier|omni):[A-Za-z0-9-]+$/.test(gid)) { illegal.push(`不合法卡號 ${gid}`); continue; }
    const card = catalog.get(gid);
    if (!card) { missing.push(gid); continue; }
    if (!Number.isInteger(n) || n < 1 || n > capFor(card)) {
      illegal.push(`${card.name} 張數不合法（上限 ${capFor(card)}）`); continue;
    }
    known[gid] = n;
  }
  if (total !== DECK_RULES.main) illegal.push(`主牌組須 ${DECK_RULES.main} 張（現 ${total}）`);
  return {
    ok: missing.length === 0 && illegal.length === 0,
    name: String(d.name || '匯入牌組').slice(0, 40), total, missing, illegal, known,
    stats: deckStats(known, catalog),
  };
}
