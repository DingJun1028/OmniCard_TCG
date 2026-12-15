// Standard 格式定版 v1（2026-12-15）
// 唯一競技合法池 = 維度信使 124 + OmniCard 68 = 192；其餘池分級標記，不混入 Standard。
export const FORMATS = {
  standard: { pools: ['courier124', 'omnicard68'], size: 192, label: 'Standard 競技' },
  trial: { pools: ['cc01'], size: 24, label: 'Trial 教學/試玩' },
  legacy: { pools: ['dc01'], size: 31, label: 'Legacy 經典' },
  campaign: { pools: ['stage'], size: 76, label: 'Campaign 關卡專屬' },
};
export const POOL_NS = { courier124: 'courier', omnicard68: 'omni', cc01: 'cc01', dc01: 'dc01', stage: 'stage' };
// 全域唯一 ID：<ns>:<舊ID>，舊 ID 保留 alias 可查（解雙軌 24 同號碰撞）
export const globalId = (pool, id) => `${POOL_NS[pool] || pool}:${id}`;
export const parseGlobalId = (gid) => { const i = String(gid).indexOf(':'); return i < 0 ? { ns: null, id: gid } : { ns: gid.slice(0, i), id: gid.slice(i + 1) }; };
export const isStandardLegal = (pool) => FORMATS.standard.pools.includes(pool);
export const DECK_RULES = { main: 30, maxCopies: 3, maxLegendaryCopies: 1, secretArts: 1, awakening: 4, sideboard: 6 };
export function validateDeck(cards) { // cards: [{pool,id,rarity}]
  const errors = [];
  if (cards.length !== DECK_RULES.main) errors.push(`主牌組須 ${DECK_RULES.main} 張（現 ${cards.length}）`);
  const counts = {};
  for (const c of cards) {
    if (!isStandardLegal(c.pool)) errors.push(`${globalId(c.pool, c.id)} 非 Standard 合法池`);
    const k = globalId(c.pool, c.id); counts[k] = (counts[k] || 0) + 1;
    const cap = c.rarity === 'L' ? DECK_RULES.maxLegendaryCopies : DECK_RULES.maxCopies;
    if (counts[k] > cap) errors.push(`${k} 超過上限 ${cap}`);
  }
  return { ok: errors.length === 0, errors: [...new Set(errors)] };
}
