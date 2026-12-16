// 結算分享卡 P1（docs/SHARE-CARD.md）：純邏輯，arena 內嵌同步 Canvas 繪製。
export function shareUrl(base) {
  const u = new URL(base);
  u.searchParams.set('ref', 'share');
  u.hash = '';
  return u.toString();
}
const clampHp = (v) => Math.max(0, Math.floor(Number(v) || 0));
export function buildSharePayload(o = {}) {
  const win = !!o.win;
  const turn = Math.max(1, Math.floor(Number(o.turn) || 1));
  const pHp = clampHp(o.playerHp), eHp = clampHp(o.enemyHp);
  const pSh = clampHp(o.playerShield), eSh = clampHp(o.enemyShield);
  const deckCode = typeof o.deckCode === 'string' && o.deckCode.startsWith('OMNI-DECK-1.') ? o.deckCode : '';
  const url = o.url ? shareUrl(o.url) : '';
  const title = win ? '🏆 勝利 Victory' : '敗北 Defeat';
  const lines = [
    '萬能卡牌 TCG・維度信使',
    title,
    `回合 Turn ${turn}`,
    `我方主堡 Core Bastion ${pHp}${pSh ? `（護盾 Shield +${pSh}）` : ''}`,
    `敵方主堡 Enemy Bastion ${eHp}${eSh ? `（護盾 Shield +${eSh}）` : ''}`,
  ];
  if (deckCode) lines.push('牌組碼 Deck code：' + deckCode);
  if (url) lines.push(url);
  return { win, turn, playerHp: pHp, enemyHp: eHp, playerShield: pSh, enemyShield: eSh, deckCode, url, title, lines, text: lines.join('\n') };
}
export function shareFileName(payload) {
  return `omnicard-${payload && payload.win ? 'victory' : 'defeat'}-turn${(payload && payload.turn) || 1}.png`;
}
