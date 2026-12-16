// 官方入門牌組 3 套（2026-12-16 專家建議#4）：Standard 合法、主牌組 30、
// 同名 ≤2（傳說 1）、平均費用 2.6–3.0，新手可直接複製到構築器修改。
// 卡號為全域 ID（courier:/omni:）；合法性由 tests/test-deck-builder.mjs 把關。
export const OFFICIAL_STARTERS = [
  {
    id: 'starter-courier-express',
    name: '入門・光輝特快',
    plan: '維度信使光輝/秩序/日光低費曲線：特快站場、封緘控費、神盾收尾。',
    main: { 'courier:DC01-014': 2, 'courier:DC01-023': 2, 'courier:DC01-008': 2, 'courier:DC01-006': 2, 'courier:DC01-007': 2, 'courier:DC01-009': 2, 'courier:DC01-013': 2, 'courier:DC01-016': 1, 'courier:DC01-001': 2, 'courier:DC01-015': 2, 'courier:DC01-032': 2, 'courier:DC02-008': 2, 'courier:DC01-004': 2, 'courier:DC01-017': 2, 'courier:DC01-002': 2, 'courier:DC01-011': 1 },
  },
  {
    id: 'starter-valhalla-forge',
    name: '入門・瓦爾哈拉鍛爐',
    plan: '瓦爾哈拉/戰火/高天原中速壓場：陷阱守線、首領隨從後期壓制。',
    main: { 'courier:DC02-006': 2, 'courier:TK01-011': 2, 'courier:DC01-028': 2, 'courier:DC02-004': 2, 'courier:TK01-013': 2, 'courier:DC01-030': 2, 'courier:DC01-031': 1, 'courier:NS01-005': 2, 'courier:DC01-027': 2, 'courier:DC01-029': 2, 'courier:DC02-009': 2, 'courier:NS01-004': 2, 'courier:NS01-009': 2, 'courier:DC01-026': 2, 'courier:DC02-001': 1, 'courier:DC01-024': 2 },
  },
  {
    id: 'starter-omni-core',
    name: '入門・萬能元鑰',
    plan: 'OmniCard 68 單位/神器/法術骨幹＋萬能元鑰核心 1：奉獻換取神器。',
    main: { 'omni:OMNI-CORE-01': 1, 'omni:DC01-008': 2, 'omni:DC01-016': 2, 'omni:DC01-022': 2, 'omni:DC01-012': 2, 'omni:DC01-014': 2, 'omni:DC01-021': 2, 'omni:DC01-031': 2, 'omni:DC01-061': 1, 'omni:DC01-001': 2, 'omni:DC01-009': 2, 'omni:DC01-013': 2, 'omni:DC01-062': 2, 'omni:DC01-003': 2, 'omni:DC01-007': 2, 'omni:DC01-002': 2 },
  },
];
