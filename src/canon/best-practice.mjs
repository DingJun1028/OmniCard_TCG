/* 最佳實踐集合整併 2026-12-17（DingJun 指示）：規則/戰場/介面/體驗/模式/系統
   六面向單一正典登記表。只登記已定版事實，不改數值；變更須先改本表＋測試。 */
export const CANON = Object.freeze({
  terms: { junAiKey: 'JunAiKey', bastion: 'Core Bastion', seal: 'Seal', devotion: 'Devotion', finale: 'Omni Finale' },
  forbidden: ['Planeswalker', '犧牲', '萬用元鑰核心', 'InfoOne', 'Second Me'],
  standard: { main: 30, sameName: 3, legendary: 1, secretArt: 1, awakening: 4, sideboard: 6, legalPool: 192 },
  starlight: { cost: 3, draw: 1, shield: 2 },
  caduceusHeal: 2,
  illustrationPct: 48, layout: [12, 48, 28, 12],
});
export const BATTLEFIELD = Object.freeze({
  orientation: 'portrait', viewport: [450, 920],
  zones: ['enemy-bastion', 'enemy-units', 'enemy-traps', 'environment', 'player-traps', 'player-units', 'player-bastion', 'hand'],
  invariants: ['labels-own-row', 'endturn-fixed-visible', 'hand-hint-one-line', 'single-modal-queue', 'toast-non-modal', 'images-contain-no-distort'],
});
export const MODES = Object.freeze(['standard', 'legacy-dc01', 'campaign', 'rpg', 'arpg', 'avg', 'slg', 'idle', 'gacha', 'replay', 'daily']);
export const OPS = Object.freeze({
  ciGate: 'gate', eagerBudgetBytes: 780000, releaseGates: ['ci-yml', 'itch-login', 'device-qa'],
  approval: 'merge/upload/publish per-item', analytics: 'local-only-voluntary-export',
});
/* 整併驗證：arena HTML 必須同時滿足介面不變量與正典用字，缺一即列出。 */
export function auditConsolidation(arenaHtml) {
  const checks = [
    ['canon-junaikey', arenaHtml.includes('JunAiKey')],
    ['no-forbidden-terms', CANON.forbidden.every((t) => !arenaHtml.includes(t))],
    ['endturn-body-level', arenaHtml.includes('</div><button id="endturn"')],
    ['endturn-keyboard', arenaHtml.includes('aria-keyshortcuts="e"')],
    ['hand-hint-one-line', arenaHtml.includes('手牌（點選打出・選單位點敵方攻擊）')],
    ['modal-queue', arenaHtml.includes('OmniModalQueue')],
    ['toast-non-modal', arenaHtml.includes('id="toast"')],
  ];
  return { ok: checks.every(([, v]) => v), failed: checks.filter(([, v]) => !v).map(([k]) => k), checks };
}
