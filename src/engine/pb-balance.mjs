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

// under-watch 23 人工估值（2026-12-15）：skillWeight 為規則文字估值（錨點：抽1≈2.0、檢索≈1.8–2.2、
// 單體傷害1≈1.1、回手≈1.5–2.0/張、封緘1≈1.2、臨時費用1≈1.0、治療2≈1.0；條件式/需宿主打折）。
// verdict: filled=技能填滿額度；borderline=差 ≤0.8，稀有度/定位溢價保留；under=真未達標，附修正建議待核准。
// 本表不改任何卡數值；修正建議核准後另開 PR 同步 sets/src/arena/匯出並重渲卡面。
export const UNDERWATCH_VALUATIONS = [
{ pool: '124', id: 'DC01-003', name: '耀金神官·使徒荷米斯', skillWeight: 5.5, verdict: 'filled', note: '全場低費洗回＋法術減費＋回合末抽2（重複）遠超額度3.9，留意偏強' },
{ pool: '68', id: 'DC01-006', name: '裂淵海皇·波賽頓', skillWeight: 4.5, verdict: 'filled', note: '前排全回手＋登場-1血，超額度3.8' },
{ pool: '124', id: 'DC01-032', name: '光芒刻印金屬板', skillWeight: 2.5, verdict: 'under', note: '條件減費＋同排法傷減半，差額度3.6約1.1', fix: '血2→3' },
{ pool: '68', id: 'DC01-002', name: '智略神盾·雅典娜', skillWeight: 3.0, verdict: 'borderline', note: '全體減傷/友軍+1血，近額度3.1，神話保留' },
{ pool: '68', id: 'DC01-009', name: '密碼破解者·信差學徒', skillWeight: 2.2, verdict: 'borderline', note: '檢索法術/神器，差額度2.8約0.6，檢索溢價保留' },
{ pool: '124', id: 'EG01-014', name: '阿努比斯的冥界權杖', skillWeight: 1.8, verdict: 'under', note: '條件忽略護甲＋放逐不觸發亡語，差額度2.5約0.7', fix: '血1→2' },
{ pool: '124', id: 'NS01-002', name: '永恆之槍：昆古尼爾軌道系統', skillWeight: 2.8, verdict: 'filled', note: '無視隱匿/閃避/陷阱＋擊殺主堡真傷3，超額度2.4' },
{ pool: '124', id: 'TK01-004', name: '天叢雲劍：高頻電磁太刀', skillWeight: 2.6, verdict: 'filled', note: '無視護甲減傷＋相鄰休眠1，超額度2.4' },
{ pool: '124', id: 'TK01-008', name: '八岐大蛇·八首數據巨獸', skillWeight: 4.0, verdict: 'filled', note: '3層再生護盾＋失盾摧毀，遠超額度2.4，留意偏強' },
{ pool: '68', id: 'DC01-021', name: '神聖雙蛇杖', skillWeight: 1.6, verdict: 'under', note: '攻擊後治療（量未定，以治療2估），差額度2.4約0.8', fix: '先定治療2並接通，再血修正0→+1' },
{ pool: '68', id: 'DC01-003', name: '輝耀狙擊·阿波羅', skillWeight: 1.6, verdict: 'borderline', note: '攻擊處決≤2血，差額度2.0約0.4，神話保留' },
{ pool: '68', id: 'DC01-005', name: '深淵智略·黑帝斯', skillWeight: 1.5, verdict: 'borderline', note: '依封緘數扣能量（條件式），差額度1.9約0.4，保留' },
{ pool: 'cc01', id: 'CC01-006', name: '封緘檢查員', skillWeight: 1.2, verdict: 'under', note: '進場封緘1，差額度1.9約0.7', fix: '血3→4' },
{ pool: 'cc01', id: 'CC01-022', name: '雨傘商人', skillWeight: 1.0, verdict: 'under', note: '進場臨時費用1，差額度1.9約0.9', fix: '血3→4' },
{ pool: '124', id: 'DC01-002', name: '零度潛行·白銀荷米斯', skillWeight: 2.4, verdict: 'filled', note: '無視護甲反擊＋陷阱封鎖，超額度1.8' },
{ pool: '124', id: 'NS01-013', name: '世界樹·量子主機核心', skillWeight: 1.4, verdict: 'borderline', note: '免疫位移＋過載真傷（條件式），差額度1.8約0.4，保留' },
{ pool: '68', id: 'HERALD-ATHENA-SHIELD', name: '雅典娜・智慧之盾', skillWeight: 2.0, verdict: 'filled', note: '友軍+1防禦/+1血，超額度1.8' },
{ pool: '124', id: 'DC04-001', name: '星穹裁決·宙斯', skillWeight: 3.0, verdict: 'filled', note: '4傷彈射＋條件回能，超額度1.7' },
{ pool: '124', id: 'TK01-001', name: '天照大御神·光輝女皇', skillWeight: 4.0, verdict: 'filled', note: '全場解隱匿負面＋全軍護甲2＋抽2，遠超額度1.7，留意偏強' },
{ pool: '124', id: 'DC03-003', name: '海神三叉戟：亞特蘭提斯', skillWeight: 2.2, verdict: 'filled', note: '淹沒＋同列濺射2，超額度1.6' },
{ pool: '124', id: 'OM01-002', name: '時間沙漏：熵增逆轉儀', skillWeight: 2.8, verdict: 'filled', note: '目標與相鄰休眠2＋抽牌加費，超額度1.6' },
{ pool: 'cc01', id: 'CC01-023', name: '檔案管理員', skillWeight: 1.8, verdict: 'filled', note: '檢索≤2費法術，超額度1.6' },
{ pool: '68', id: 'DC01-007', name: '心靈壁爐·赫斯提亞', skillWeight: 2.5, verdict: 'filled', note: '每回合全軍與主堡回2＋進場驅散，超額度1.5' },
];
