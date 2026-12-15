import assert from 'node:assert';
import { readFileSync} from 'node:fs';
import { bodyPb, budgetBand, classify, keywordWeight, normalizeCard, scanPools, UNDERWATCH_VALUATIONS} from '../src/engine/pb-balance.mjs';

// 公式與預算帶
assert.equal(bodyPb({ atk: 3, hp: 3}), 5.7);
assert.deepEqual(budgetBand(2), { low: 4.4, high: 5});
assert.equal(keywordWeight({ kw: '【速攻】、【嘲諷】'}), 1.5);
assert.equal(keywordWeight({ kw: ['帷幕']}), 1);
assert.equal(keywordWeight({ kw: '【專屬技能】'}), 1.2); // 未列表專屬關鍵字

// 分類：超帶 / 帶內 / 技能額度大
assert.equal(classify({ cost: 1, atk: 1, hp: 2, kw: ['飛行']}).verdict, 'over');
assert.equal(classify({ cost: 3, atk: 3, hp: 3, kw: ['速攻']}).verdict, 'in-band');
assert.equal(classify({ cost: 6, atk: 3, hp: 7, kw: []}).verdict, 'under-watch');

// schema 正規化（ShuffleKit 欄名 / 68 cardId）
assert.equal(normalizeCard('124', { Card_ID: 'X-1', Card_Name: '卡', Mana_Cost: 2, Attack: 2, Health: 3, Keywords: ''}).id, 'X-1');
assert.equal(normalizeCard('68', { cardId: 'Y-1', name: '卡', cost: 2, atk: 2, hp: 3, kw: ['速攻']}).cost, 2);

// 全池掃描（124＋68＋stage76＋CC01＝292；數字為 2026-12-15 掃描基準）
const load = p => { const d = JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8')); return Array.isArray(d)? d: d.cards;};
const scan = scanPools([
{ pool: '124', cards: load('../sets/dimension-courier-124/cards.json')},
{ pool: '68', cards: load('../sets/omnicard-68/cards.json')},
{ pool: 'stage76', cards: load('../sets/stage-pools/cards.json')},
{ pool: 'cc01', cards: load('../sets/courier-commons/cards.json')},
]);
assert.equal(scan.totalCards, 292);
assert.equal(scan.perPool['124'].body, 79);
assert.equal(scan.perPool['68'].body, 24);
assert.equal(scan.perPool.stage76.body, 50);
assert.equal(scan.perPool.cc01.body, 19);
assert.equal(scan.uniqueBody, 122);
assert.equal(scan.over.length, 0); // 2026-12-15 超帶 8 張已修正
assert.equal(scan.underWatch.length, 21); // under 5 修正後（2026-12-15）
assert.equal(scan.inBand.length, 101);
assert.ok(!scan.over.some(c => c.id === 'EG01-012'));
assert.ok(!JSON.stringify(scan).match(/主將|犧牲|鵬洛客|Planeswalker/));
// under-watch 人工估值表須與掃描逐卡對應（pool+id+name；under 5 修正後 21 張）
assert.equal(UNDERWATCH_VALUATIONS.length, 21);
const scanKeys = new Set(scan.underWatch.map(c => `${c.pool}|${c.id}|${c.name}`));
for (const v of UNDERWATCH_VALUATIONS) {
assert.ok(scanKeys.has(`${v.pool}|${v.id}|${v.name}`), `估值表多出掃描外卡 ${v.id}`);
assert.ok(v.skillWeight > 0 && v.note.length > 0);
if (v.verdict === 'under') assert.ok(v.fix, `${v.id} 真未達標須附修正建議`);
}
assert.equal(new Set(UNDERWATCH_VALUATIONS.map(v => `${v.pool}|${v.id}|${v.name}`)).size,21);
const verdicts = UNDERWATCH_VALUATIONS.reduce((a, v) => ((a[v.verdict] = (a[v.verdict] || 0) + 1), a), {});
assert.deepEqual(verdicts, { filled: 15, borderline: 6 }); // under 5 已修正，無 under
console.log('test-pb-balance ok', scan.totalCards, scan.uniqueBody, scan.over.length, scan.underWatch.length);
