// 結算分享卡 P1（docs/SHARE-CARD.md）：純邏輯，arena 內嵌同步 Canvas 繪製。
const validDeckCode = (v) => typeof v === 'string' && /^OMNI-DECK-1\.[A-Za-z0-9_-]+$/.test(v) ? v : '';
const validSeed = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= 4294967295 ? n >>> 0 : null;
};
export function shareUrl(base, opts = {}) {
  const u = new URL(base);
  u.searchParams.set('ref', 'share');
  const seed = validSeed(opts.challengeSeed);
  if (seed === null) u.searchParams.delete('challenge');
  else u.searchParams.set('challenge', String(seed));
  const code = validDeckCode(opts.deckCode);
  if (!code) u.searchParams.delete('deck');
  else u.searchParams.set('deck', code);
  u.hash = '';
  return u.toString();
}
export function parseChallengeLink(input) {
  try {
    const u = new URL(input, 'https://example.invalid/');
    return {
      ref: u.searchParams.get('ref') || '',
      challengeSeed: validSeed(u.searchParams.get('challenge')),
      deckCode: validDeckCode(u.searchParams.get('deck') || ''),
    };
  } catch { return { ref: '', challengeSeed: null, deckCode: '' }; }
}
export const FUNNEL_STAGES = ['page_view', 'play_start', 'match_start', 'match_complete', 'share_click'];
export function funnelSummary(counts = {}) {
  let prev = null;
  return FUNNEL_STAGES.map((stage) => {
    const count = Math.max(0, Math.floor(Number(counts[stage]) || 0));
    const rate = prev === null ? null : (prev ? Math.round(count / prev * 1000) / 10 : 0);
    prev = count;
    return { stage, count, rateFromPrev: rate };
  });
}
export function voluntaryExport(summary = {}, events = []) {
  return {
    voluntary: true,
    note: '玩家自願匯出；未自動上傳。Voluntary export; never auto-uploaded.',
    summary,
    funnel: funnelSummary(summary.counts || {}),
    events: Array.isArray(events) ? events : [],
  };
}
const clampHp = (v) => Math.max(0, Math.floor(Number(v) || 0));
export function buildSharePayload(o = {}) {
  const win = !!o.win;
  const turn = Math.max(1, Math.floor(Number(o.turn) || 1));
  const pHp = clampHp(o.playerHp), eHp = clampHp(o.enemyHp);
  const pSh = clampHp(o.playerShield), eSh = clampHp(o.enemyShield);
  const deckCode = validDeckCode(o.deckCode);
  const challengeSeed = validSeed(o.challengeSeed);
  const url = o.url ? shareUrl(o.url, { challengeSeed, deckCode }) : '';
  const title = win ? '🏆 勝利 Victory' : '敗北 Defeat';
  const lines = [
    '萬能卡牌 TCG・維度信使',
    title,
    `回合 Turn ${turn}`,
    `我方主堡 Core Bastion ${pHp}${pSh ? `（護盾 Shield +${pSh}）` : ''}`,
    `敵方主堡 Enemy Bastion ${eHp}${eSh ? `（護盾 Shield +${eSh}）` : ''}`,
  ];
  if (challengeSeed !== null) lines.push('挑戰種子 Challenge seed：' + challengeSeed + '（同種子開局）');
  if (deckCode) lines.push('牌組碼 Deck code：' + deckCode);
  if (url) lines.push(url);
  return { win, turn, playerHp: pHp, enemyHp: eHp, playerShield: pSh, enemyShield: eSh, deckCode, challengeSeed, url, title, lines, text: lines.join('\n') };
}
export function shareFileName(payload) {
  return `omnicard-${payload && payload.win ? 'victory' : 'defeat'}-turn${(payload && payload.turn) || 1}.png`;
}
