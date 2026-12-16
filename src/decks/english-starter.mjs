// English Starter（英文入門 P1）：CC01 24 張英文入門卡＋固定 30 張入門預組。
// 英文卡名/規則正典在 src/i18n/en.mjs（cc01:* 24 筆）；本檔只定預組與入門引導，
// 競技場內嵌同步版見 arena/index.html（ALL_DECKS push english-starter）。
export const ENGLISH_STARTER_CARDS = Array.from({ length: 24 }, (_, i) =>
  'CC01-' + String(i + 1).padStart(3, '0'));

// 固定曲線：1 費 14／2 費 14／3 費 2，平均 1.60 費；同名 ≤2（Standard 上限 3 內）。
// 對手同預組鏡像局（mirror），新手先學出牌/攻擊/結束回合，不被高稀有度碾壓。
export const ENGLISH_STARTER_DECK = {
  id: 'english-starter',
  name: '英文入門',
  nameEn: 'English Starter',
  pool: 'cc01',
  main: {
    'CC01-001': 2, 'CC01-002': 2, 'CC01-003': 2, 'CC01-004': 2, 'CC01-005': 2,
    'CC01-006': 1, 'CC01-007': 2, 'CC01-008': 1, 'CC01-009': 2, 'CC01-011': 2,
    'CC01-012': 1, 'CC01-013': 2, 'CC01-015': 2, 'CC01-017': 2, 'CC01-018': 1,
    'CC01-019': 2, 'CC01-020': 1, 'CC01-023': 1,
  },
  awakening: [],
  side: [],
};

export const ENGLISH_STARTER_GUIDE = [
  'Goal: reduce the enemy Core Bastion from 30 Health to 0.',
  'Each turn you gain CPU (energy); spend it to play cards from your hand.',
  'Units attack enemy units or the enemy Core Bastion; Taunt units must be attacked first.',
  'Dash units can attack the turn they enter. Seal raises a hand card\'s cost.',
  'You may mulligan once at the start: replace any number of cards, no hand-size loss.',
  'Deep link: ?lang=en&deck=english-starter preselects English + this deck.',
];
