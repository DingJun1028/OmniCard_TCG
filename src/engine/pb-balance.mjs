// PB 平衡對齊（2026-12-15）：單一正典公式，取代「PB vs ceil(power/2)」雙軌估計。
// PB = ATK×1.0 + HP×0.9 + 關鍵字權重 + 技能權重；預算帶 1 費 ≈ 2.2–2.5 PB。
// 舊估計 ceil((atk+hp)/2) 僅為粗估（身體約 2 PB/費、未計技能），不再作裁決依據。
// 掃描只計身體＋關鍵字；規則文字技能權重未自動估值，殘差（預算帶 − 已計）即技能額度，
// 故 under-watch 只代表「技能額度大、需人工估值」，不自動判定過弱、不自動改數值。

export const PB_PER_COST = { low: 2.2, high: 2.5};
export const OVER_TOLERANCE = 0.5; // 超出預算帶上限逾此值才列 over
export const UNDER_TOLERANCE = 1.5; // 低於預算帶下限逾此值才列 under-watch
export const UNIQUE_KEYWORD_WEIGHT = 1.2; // 未列入權重表的專屬技能關鍵字

export const KEYWORD_WEIGHTS = {
'速攻': 1, '超速攻': 1.5, '先攻': 1, '貫穿': 1, '嘲諷': 0.5, '全場嘲諷': 1,
'飛行': 1, '隱匿': 1, '滯空': 1, '帷幕': 1, '敏捷': 0.5, '雙重打擊': 2,
'遠程': 0.5, '超遠程': 1, '繞牆': 0.5, '陷阱': 0, '全域環境': 0,
};

const round2 = n => Math.round(n * 100) / 100;

export function keywordList(card) {
const kw = card.kw?? card.keywords?? card.Keywords?? '';
if (Array.isArray(kw)) return kw;
return [...String(kw).matchAll(/【([^】]+)】/g)].map(m => m[1]);
}

export function keywordWeight(card) {
return round2(keywordList(card).reduce((sum, k) => {
const base = k.replace(/\s*\d+$/, '');
return sum + (KEYWORD_WEIGHTS[base]?? UNIQUE_KEYWORD_WEIGHT);
}, 0));
}

// 正規化四池 schema（124/CC01 ShuffleKit 欄名、68 cardId、stage/cc01 id）
export function normalizeCard(pool, c) {
return {
pool,
id: c.id?? c.cardId?? c.Card_ID,
name: c.name?? c.Card_Name,
type: c.type?? c.Card_Type,
cost: c.cost?? c.Mana_Cost,
atk: c.atk?? c.Attack?? c.atkMod,
hp: c.hp?? c.Health?? c.hpMod,
rarity: c.rarity?? c.Rarity,
kw: keywordList(c),
};
}

export function hasBody(card) {
return Number.isFinite(card.atk) && Number.isFinite(card.hp)
&& (card.atk!== 0 || card.hp!== 0) && Number.isFinite(card.cost) && card.cost > 0;
}

export function bodyPb(card) { return round2(card.atk + 0.9 * card.hp);}
export function budgetBand(cost) {
return { low: round2(PB_PER_COST.low * cost), high: round2(PB_PER_COST.high * cost)};
}

export function classify(card) {
const pb = bodyPb(card);
const kwWeight = keywordWeight(card);
const total = round2(pb + kwWeight);
const band = budgetBand(card.cost);
const verdict = total > band.high + OVER_TOLERANCE? 'over'
: total < band.low - UNDER_TOLERANCE? 'under-watch': 'in-band';
return {...card, pb, kwWeight, total, band, verdict, skillAllowance: round2(band.low - total)};
}

// cards: [{pool, cards:[raw...]}]；回傳逐池統計與去重（同 id+name 跨池只計一次）清單
export function scanPools(pools) {
const perPool = {};
const dedup = new Map();
let totalCards = 0;
for (const { pool, cards} of pools) {
const normalized = cards.map(c => normalizeCard(pool, c));
const body = normalized.filter(hasBody).map(classify);
totalCards += normalized.length;
perPool[pool] = {
cards: normalized.length,
body: body.length,
verdicts: body.reduce((acc, c) => ((acc[c.verdict] = (acc[c.verdict] || 0) + 1), acc), {}),
};
for (const c of body) if (!dedup.has(`${c.id}|${c.name}`)) dedup.set(`${c.id}|${c.name}`, c);
}
const unique = [...dedup.values()];
return {
totalCards,
perPool,
uniqueBody: unique.length,
over: unique.filter(c => c.verdict === 'over'),
underWatch: unique.filter(c => c.verdict === 'under-watch'),
inBand: unique.filter(c => c.verdict === 'in-band'),
};
}
