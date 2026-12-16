// 構築器曲線分析：費用曲線／陣營佔比／機制覆蓋／劇情融合建議
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { analyzeDeckCurve, factionOf, MECHANISMS, MECHANISM_GROUPS } from '../src/decks/deck-curve.mjs';
import { buildCatalog } from '../src/decks/deck-builder.mjs';
import { OFFICIAL_STARTERS } from '../src/decks/starter-decks.mjs';
let n = 0; const t = (fn) => { fn(); n++; };
const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const poolOf = (name) => JSON.parse(html.match(new RegExp(`const ${name}=(\\[.*?\\]);`, 's'))[1]);
const catalog = buildCatalog([
  { pool: 'courier124', cards: poolOf('COURIER124_POOL') },
  { pool: 'omnicard68', cards: poolOf('OMNI68_POOL') },
  { pool: 'dc01', cards: poolOf('DC01_POOL') },
]);
t(() => assert.equal(MECHANISMS.length, 14));
t(() => assert.equal(MECHANISM_GROUPS.length, 4));
t(() => assert.equal(factionOf({ faction: '光輝·秩序' }), '光輝'));
t(() => assert.equal(factionOf({ pool: 'omnicard68' }), 'OmniCard・萬能元鑰'));
t(() => assert.equal(factionOf({ pool: 'dc01' }), '維度信使・DC01'));
const empty = analyzeDeckCurve({}, catalog);
t(() => assert.equal(empty.total, 0));
t(() => assert.equal(empty.shape, 'empty'));
t(() => assert.ok(empty.suggestions.some((s) => s.id === 'empty')));
t(() => assert.ok(empty.storyZh.includes('JunAiKey') && empty.storyZh.includes('Core Bastion')));
for (const d of OFFICIAL_STARTERS) {
  const a = analyzeDeckCurve(d.main, catalog);
  t(() => assert.equal(a.total, 30, d.id));
  t(() => assert.equal(a.curve.reduce((s, x) => s + x, 0), 30, d.id));
  t(() => assert.equal(a.low + a.mid + a.high, 30, d.id));
  t(() => assert.ok(a.avgCost >= 2 && a.avgCost <= 3.2, d.id));
  t(() => assert.ok(a.factions.length >= 1 && Math.abs(a.factions.reduce((s, f) => s + f.share, 0) - 100) < 0.6, d.id));
  t(() => assert.equal(a.mechanisms.length, 14, d.id));
  t(() => assert.equal(a.groups.length, 4, d.id));
  t(() => assert.ok(a.storyZh.includes('封緘') && a.storyZh.includes('奉獻'), d.id));
  t(() => assert.ok(a.storyEn.includes('Seal') && a.storyEn.includes('Devotion'), d.id));
}
// 重曲線＋斷層＋未知卡
const heavy = {};
for (const [gid, c] of catalog) if (c.cost >= 6 && Object.values(heavy).reduce((s, x) => s + x, 0) < 30)
  heavy[gid] = Math.min(3, 30 - Object.values(heavy).reduce((s, x) => s + x, 0));
const ha = analyzeDeckCurve({ ...heavy, 'courier:NOPE-999': 2 }, catalog);
t(() => assert.equal(ha.shape, 'control'));
t(() => assert.ok(ha.gaps.includes(1) && ha.gaps.includes(2)));
t(() => assert.ok(ha.suggestions.some((s) => s.id === 'heavy-curve')));
t(() => assert.ok(ha.suggestions.some((s) => s.id === 'curve-gap')));
t(() => assert.equal(ha.unknown, 2));
t(() => assert.ok(ha.suggestions.some((s) => s.id === 'unknown')));
// 未滿不下定論
const partial = analyzeDeckCurve({ 'courier:DC01-001': 2 }, catalog);
t(() => assert.equal(partial.shape, 'building'));
t(() => assert.ok(partial.suggestions.some((s) => s.id === 'incomplete')));
// 機制覆蓋：荷米斯速攻＋封緘
const hermes = analyzeDeckCurve({ 'courier:DC01-001': 3 }, catalog);
t(() => assert.ok(hermes.mechanisms.find((m) => m.id === 'haste').count >= 3));
t(() => assert.ok(hermes.mechanisms.find((m) => m.id === 'seal').count >= 3));
t(() => assert.ok(hermes.groups.find((g) => g.id === 'offense').covered));
t(() => assert.ok(hermes.groups.find((g) => g.id === 'disruption').covered));
// arena 接線：懶載 deck-curve.js（經 deck-id.js 載入，不進首屏）、即時重算、不自動上傳
const lazy = readFileSync(new URL('../arena/deck-curve.js', import.meta.url), 'utf8');
const deckId = readFileSync(new URL('../arena/deck-id.js', import.meta.url), 'utf8');
for (const s of ['曲線分析 Curve Analysis', '陣營佔比', '機制覆蓋', 'deckcurvebox',
  'OmniDeckCurve', '__deckCurve', 'Core Bastion', '封緘', '奉獻']) t(() => assert.ok(lazy.includes(s), s));
t(() => assert.ok(deckId.includes("src='deck-curve.js'")));
t(() => assert.ok(!html.includes("src='deck-curve.js'"))); // 不進首屏 eager
t(() => assert.ok(!lazy.includes('fetch(') && !lazy.includes('sendBeacon')));
console.log(`test-deck-curve ${n} assertions PASS`);
