/* M4 冷啟動回饋收集深化（docs/M4-COLD-START.md）
   純邏輯：分類/去重/進度/招募文案登記。不上傳、不蒐個資、不對外發送。 */
export const M4_TARGET = 30;
export const M4_BUILD = '#136';
export const M4_CHANNELS = ['line', 'threads', 'facebook-zh', 'facebook-en', 'itch', 'github', 'direct'];
export const M4_CATEGORIES = ['blocker', 'bug', 'balance', 'ux', 'tutorial', 'story', 'wish', 'other'];

const CATEGORY_RULES = [
  ['blocker', /無法(遊玩|開始|結束|按)|卡死|白屏|黑屏|crash|blocker|stuck|freeze|cannot (play|start|end)/i],
  ['bug', /bug|錯誤|異常|閃退|重現|error|broken/i],
  ['balance', /平衡|太強|太弱|勝率|先手|後手|balance|overpowered|underpowered|too strong|too weak/i],
  ['tutorial', /教學|看不懂|不知道怎麼|tutorial|confusing|how to play/i],
  ['ux', /介面|按鈕|遮擋|檔字|擋字|手牌|ui|ux|overlap|button/i],
  ['story', /劇情|故事|小說|角色|story|narrative/i],
  ['wish', /希望|許願|想要|新增|wish|feature request|please add/i],
];
const SEVERITY_RULES = [
  ['P0', /P0|無法遊玩|卡死|白屏|黑屏|crash|blocker/i],
  ['P1', /P1|明顯|遮擋|檔字|擋字|太強|太弱/i],
];

export function cleanChannel(v) {
  const s = String(v || '').toLowerCase().trim();
  return M4_CHANNELS.includes(s) ? s : 'direct';
}
export function stripPersonal(text) {
  return String(text || '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]')
    .replace(/\banonId["']?\s*[:=]\s*["']?[a-z0-9-]+/gi, 'anonId:[redacted]')
    .replace(/\b01[0-9]{8,9}\b/g, '[phone]');
}
export function classifyFeedback(entry = {}) {
  const raw = [entry.title, entry.body, entry.text, entry.category].filter(Boolean).join('\n');
  const text = stripPersonal(raw);
  let category = 'other';
  const declared = String(entry.category || '').toLowerCase();
  if (M4_CATEGORIES.includes(declared)) category = declared;
  else for (const [name, re] of CATEGORY_RULES) if (re.test(text)) { category = name; break; }
  let severity = 'P2';
  const declaredSev = String(entry.severity || '').toUpperCase();
  if (['P0', 'P1', 'P2'].includes(declaredSev)) severity = declaredSev;
  else for (const [name, re] of SEVERITY_RULES) if (re.test(text)) { severity = name; break; }
  if (category === 'blocker') severity = 'P0';
  const normalized = text.toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 500);
  let hash = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i++) { hash ^= normalized.charCodeAt(i); hash = Math.imul(hash, 0x01000193) >>> 0; }
  return {
    id: entry.id == null ? null : String(entry.id),
    channel: cleanChannel(entry.channel || entry.ref),
    category, severity,
    date: /^\d{4}-\d{2}-\d{2}/.test(String(entry.date || '')) ? String(entry.date).slice(0, 10) : null,
    stage: Number.isFinite(entry.stage) ? entry.stage : null,
    dedupeKey: hash.toString(16).padStart(8, '0'),
    excerpt: normalized.slice(0, 120),
  };
}
export function aggregateFeedback(entries = [], target = M4_TARGET) {
  const seen = new Set(); const items = []; let duplicates = 0;
  for (const e of Array.isArray(entries) ? entries : []) {
    const item = classifyFeedback(e || {});
    if (!item.excerpt) continue;
    if (seen.has(item.dedupeKey)) { duplicates++; continue; }
    seen.add(item.dedupeKey); items.push(item);
  }
  const countBy = (key, keys) => Object.fromEntries(keys.map(k => [k, items.filter(i => i[key] === k).length]));
  const byCategory = countBy('category', M4_CATEGORIES);
  const byChannel = countBy('channel', M4_CHANNELS);
  const bySeverity = countBy('severity', ['P0', 'P1', 'P2']);
  const total = items.length;
  return {
    build: M4_BUILD, target, total, duplicates,
    remaining: Math.max(0, target - total),
    progressPct: target ? Math.round(total / target * 1000) / 10 : 0,
    reached: total >= target,
    byCategory, byChannel, bySeverity,
    blockers: items.filter(i => i.severity === 'P0'),
    balanceSampleNote: total < 30 ? '樣本 <30：不調平衡數值' : total < 100 ? '樣本 30–99：初步觀察，單變量' : '樣本 ≥100：可建議單變量調整',
    items,
  };
}
/* 招募文案登記：更新至 #136 公開版；發布逐篇核准，本模組不發送。 */
export const M4_RECRUITMENT = Object.freeze({
  build: M4_BUILD, status: 'prepared-not-sent',
  playUrl: 'https://dingjun1028.itch.io/omnicard',
  arenaUrl: 'https://dingjun1028.github.io/OmniCard_TCG/arena/',
  galleryUrl: 'https://dingjun1028.github.io/OmniCard_TCG/gallery/',
  feedbackUrl: 'https://github.com/DingJun1028/OmniCard_TCG/issues/new',
  claims: ['192 卡 Standard 合法池（124 維度信使＋68 OmniCard）', '34 關史詩劇情與卡牌功能融合', '繁中／English 全切換', '免安裝瀏覽器遊玩'],
  copies: {
    line: '嗨！「萬能卡牌 TCG」更新到 #136 了 🎴 192 卡、34 關劇情、手機點開就能玩：https://dingjun1028.itch.io/omnicard?ref=line 玩完回我一句：打到第幾關、卡在哪？🙏',
    threads: '「萬能卡牌 TCG」#136 上線 🃏 192 卡雙軌、34 關史詩劇情、繁中／English。👉 https://dingjun1028.itch.io/omnicard?ref=threads 留一句：打到第幾關、哪張太強？',
    'facebook-zh': '萬能卡牌 TCG #136 開放試玩：192 卡、34 關、圖鑑搜尋、牌組 ID 與分享挑戰。免安裝：https://dingjun1028.itch.io/omnicard?ref=facebook-zh 需要 30 位試玩者回饋：有沒有打完、卡在哪、平衡如何。回饋：https://github.com/DingJun1028/OmniCard_TCG/issues/new 沒 GitHub 留言一樣算數，謝謝！',
    'facebook-en': 'OmniCard #136 is live: a browser TCG with a 192-card Standard pool, 34-stage story campaign, deck IDs and share challenges, in Traditional Chinese / English. Play free: https://dingjun1028.itch.io/omnicard?ref=facebook-en Tell me which stage you reached or which card felt too strong.',
  },
});
export function recruitmentCopy(channel) {
  const c = cleanChannel(channel);
  return M4_RECRUITMENT.copies[c] || null;
}
