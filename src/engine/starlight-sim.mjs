// 星輝兌換模擬驗證（正典定版——DingJun 2026-12-16 裁決）
// 現行實作：src/traps/traps.mjs STARLIGHT_COST=3 → 抽1＋主堡護盾+2（建議值）。
// 本模組只量測候選率的取得頻率與價值，不改任何規則/數值。
// 來源（卡面敘述）：EG01-010 流沙金字塔陷阱觸發星輝+1、EG01-016 日蝕逆轉觸發星輝+1、
// OM01-003 全維度使徒覺醒星輝+2；消耗端另有 EG01-013 太陽神之舟消耗全部星輝
// 每點對敵方全場 2 點神聖真實傷害（囤積的機會成本）。
// 劇情融合：星輝是赫利奧波利斯日輪航道的日光結晶——陷阱以流沙/日蝕攔截敵勢時
// 截留一縷日光；兌換即把結晶送回主堡航道，換一張新情報（抽1）與航道護盾（+2）。
import { mulberry32, shuffleSeeded } from './mulligan.mjs';

export const STARLIGHT_CANDIDATES = [
  { id: 'cost2-draw1', cost: 2, draw: 1, shield: 0, label: '2=抽1', status: 'candidate' },
  { id: 'cost3-draw1-shield2', cost: 3, draw: 1, shield: 2, label: '3=抽1+盾+2（現行建議）', status: 'candidate-current' },
  { id: 'cost3-draw1', cost: 3, draw: 1, shield: 0, label: '3=抽1', status: 'candidate' },
  { id: 'cost4-draw1-shield2', cost: 4, draw: 1, shield: 2, label: '4=抽1+盾+2', status: 'candidate' },
  { id: 'cost3-shield4', cost: 3, draw: 0, shield: 4, label: '3=盾+4', status: 'candidate' },
];
export const STARLIGHT_SOURCES = [
  { id: 'EG01-010', name: '流沙金字塔陷阱', gain: 1, copiesInHeliopolis: 2, story: '流沙吞沒攻勢的瞬間，截留一縷日光結晶。' },
  { id: 'EG01-016', name: '日蝕逆轉', gain: 1, copiesInHeliopolis: 1, story: '日蝕逆轉攻勢指向，蝕影邊緣凝成星輝。' },
  { id: 'OM01-003', name: '創世特派・全維度使徒荷米斯（覺醒）', gain: 2, copiesInHeliopolis: 0, story: '全維度使徒解除封鎖，星輝 +2 如航道重開。' },
];
export const STARLIGHT_STORY = '星輝兌換：把截留的日光結晶送回主堡航道——抽 1 張新情報、航道護盾 +2；囤積則等太陽神之舟（EG01-013）以每點 2 點真實傷害全場審判。兌換率已定版（DingJun 2026-12-16 裁決）。';
// 價值假設（明示，待真人數據校準）：抽1≈1.0、護盾1≈0.35、真傷1≈0.5（單位：卡差當量）
export const STARLIGHT_VALUE = { draw: 1.0, shield: 0.35, trueDamage: 0.5 };
export const candidateValue = (c) => c.draw * STARLIGHT_VALUE.draw + c.shield * STARLIGHT_VALUE.shield;
export const valuePerStar = (c) => candidateValue(c) / c.cost;
export const boatValuePerStar = () => 2 * STARLIGHT_VALUE.trueDamage; // EG01-013 每點 2 真傷（單目標當量，全場另計）

// 單局取得模擬：30 張牌組含 trapCopies 張星輝陷阱，平均局長 turns（平衡儀表板 8.81），
// 每回合抽1（起手5）；抽到陷阱後以 triggerP 觸發（須蓋放且條件成立，明示假設）；
// 覺醒 OM01-003 以 awakeningP 機率發生 +2。回傳總星輝。
export function simulateStarlightGain(rng, { trapCopies = 3, turns = 9, triggerP = 0.6, awakeningP = 0.25 } = {}) {
  const deck = shuffleSeeded([...Array(30)].map((_, i) => i < trapCopies ? 'trap' : 'other'), rng);
  const seen = Math.min(30, 5 + turns);
  let stars = 0;
  for (const c of deck.slice(0, seen)) if (c === 'trap' && rng() < triggerP) stars += 1;
  if (rng() < awakeningP) stars += 2;
  return stars;
}
export function simulateStarlight({ seed = 20261216, games = 20000, ...opts } = {}) {
  const rng = mulberry32(seed);
  const gains = Array.from({ length: games }, () => simulateStarlightGain(rng, opts));
  const avg = gains.reduce((a, b) => a + b, 0) / games;
  const candidates = STARLIGHT_CANDIDATES.map((c) => ({
    ...c,
    reachRate: +(gains.filter((g) => g >= c.cost).length / games * 100).toFixed(2),
    exchangesPerGame: +(gains.reduce((a, g) => a + Math.floor(g / c.cost), 0) / games).toFixed(3),
    valuePerStar: +valuePerStar(c).toFixed(3),
  }));
  return {
    seed, games, avgStars: +avg.toFixed(3),
    zeroRate: +(gains.filter((g) => g === 0).length / games * 100).toFixed(2),
    candidates, boatValuePerStar: boatValuePerStar(),
    verdict: '定版：3=抽1+盾+2（DingJun 2026-12-16 裁決）',
    story: STARLIGHT_STORY,
  };
}
