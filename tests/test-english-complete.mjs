// 英文完整化：劇情/卡面敘述/賽制說明覆蓋＋canon＋arena 同步（2026-12-17）
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { STORY_EN_FULL, OMNI68_NARRATIVE_EN, LEGACY_STORY_EN, FORMAT_EN, HERO_AWAKENING_EN, FRAME_MOTIF_EN, EN_COVERAGE } from '../src/i18n/en-complete.mjs';
import { STAGE_STORY } from '../src/campaign/story.mjs';
import { OMNI68_NARRATIVE } from '../src/cards/omni68-narrative.mjs';
import { LEGACY_STORY } from '../src/formats/legacy.mjs';
import { ARC_FRAMES } from '../src/campaign/stage-frame.mjs';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const CJK = /[\u4e00-\u9fff]/;
const clean = (v, m) => { ok(!CJK.test(JSON.stringify(v)), 'CJK in ' + m); ok(!/Planeswalker|Sacrifice/i.test(JSON.stringify(v)), 'canon ' + m); };

// 劇情 34 關：覆蓋、欄位、對話逐句對齊（句數＋cardId）
assert.deepEqual(Object.keys(STORY_EN_FULL).sort(), Object.keys(STAGE_STORY).sort()); n++;
for (const [id, zh] of Object.entries(STAGE_STORY)) {
  const e = STORY_EN_FULL[id];
  for (const k of ['actEn', 'tokenEn', 'synopsisEn', 'sourceEn']) ok(e[k] && e[k].length > 2, `${id}.${k}`);
  ok(e.mechanicEn.keyword && e.mechanicEn.card.includes(zh.mechanic.card.split(' ')[0]) && e.mechanicEn.fn.length > 10, id + '.mechanicEn');
  for (const k of ['pre', 'postWin', 'postLose']) {
    assert.equal(e[k + 'En'].length, zh[k].length, `${id}.${k} lines`); n++;
    e[k + 'En'].forEach((l, i) => { ok(l[0] && l[2].length > 3, `${id}.${k}[${i}]`); assert.equal(l[1], zh[k][i][1], `${id}.${k}[${i}] cardId`); n++; });
  }
  clean(e, id);
}
ok(/Seal/.test(STORY_EN_FULL['main-prologue'].mechanicEn.fn), 'Seal canon');
ok(/Core Bastion/.test(STORY_EN_FULL['main-prologue'].mechanicEn.fn), 'Core Bastion canon');

// Omni68 敘事 68/68
const ids68 = Object.values(OMNI68_NARRATIVE).map(x => x.id);
assert.equal(ids68.length, 68); n++;
assert.deepEqual(Object.keys(OMNI68_NARRATIVE_EN).sort(), [...ids68].sort()); n++;
for (const id of ids68) {
  const e = OMNI68_NARRATIVE_EN[id];
  for (const k of ['arcEn', 'tokenEn', 'epicEn', 'fusionEn', 'sourceEn']) ok(e[k] && e[k].length > 2, `${id}.${k}`);
  clean(e, id);
}
ok(/Devotion/.test(OMNI68_NARRATIVE_EN['OMNI-CORE-01'].fusionEn), 'Devotion canon');
ok(/Omni Finale/.test(OMNI68_NARRATIVE_EN['OMNI-CORE-01'].fusionEn), 'Omni Finale canon');

// Legacy 預組劇情 4/4、賽制說明 4/4、英雄覺醒 6/6、框 motif 7/7
assert.deepEqual(LEGACY_STORY_EN.map(x => x.deck), LEGACY_STORY.map(x => x.deck)); n++;
for (const e of LEGACY_STORY_EN) { ok(e.nameEn && e.keywordEn && e.fusedEn.length > 20, e.deck); clean(e, e.deck); }
assert.deepEqual(Object.keys(FORMAT_EN).sort(), ['campaign', 'legacy', 'standard', 'trial']); n++;
for (const [k, e] of Object.entries(FORMAT_EN)) { ok(e.nameEn && e.poolEn && e.descEn.length > 40, k); clean(e, k); }
ok(/192/.test(FORMAT_EN.standard.descEn) && /124/.test(FORMAT_EN.standard.descEn), 'standard pool');
ok(/31/.test(FORMAT_EN.legacy.descEn) && /25/.test(FORMAT_EN.legacy.descEn), 'legacy rules');
assert.deepEqual(HERO_AWAKENING_EN.map(x => x.code), ['HERO-10', 'HERO-11', 'HERO-12', 'HERO-13', 'HERO-14', 'HERO-16']); n++;
for (const e of HERO_AWAKENING_EN) { ok(e.heroEn && /^[A-Z]{2}\d{2}-\d{3} /.test(e.cardEn) && e.keywordEn && e.fusedEn.length > 15, e.code); clean(e, e.code); }
assert.deepEqual(Object.keys(FRAME_MOTIF_EN).sort(), Object.keys(ARC_FRAMES).sort()); n++;
clean(FRAME_MOTIF_EN, 'motif');
assert.deepEqual(EN_COVERAGE, { storyStages: 34, omni68Narratives: 68, legacyDecks: 4, formats: 4, heroAwakenings: 6 }); n++;

// arena 同步副本＋接線
const arenaJs = readFileSync(new URL('../arena/en-complete.js', import.meta.url), 'utf8');
const win = {}; new Function('window', arenaJs)(win);
assert.deepEqual(win.OmniEnComplete.story, STORY_EN_FULL); n++;
assert.deepEqual(win.OmniEnComplete.omni68, OMNI68_NARRATIVE_EN); n++;
assert.deepEqual(win.OmniEnComplete.legacyStory, LEGACY_STORY_EN); n++;
assert.deepEqual(win.OmniEnComplete.formats, FORMAT_EN); n++;
assert.deepEqual(win.OmniEnComplete.heroAwakening, HERO_AWAKENING_EN); n++;
const index = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
for (const s of ['en-complete.js', 'OmniEnComplete.story[s.id]', 'OmniEnComplete.omni68[c.id]', 'storyEn.preEn', 'Mechanic Fusion: '])
  ok(index.includes(s), 'index wiring ' + s);
const heroJs = readFileSync(new URL('../arena/hero-awakening.js', import.meta.url), 'utf8');
ok(heroJs.includes('OmniEnComplete.heroAwakening'), 'hero wiring');
const legacyJs = readFileSync(new URL('../arena/legacy-dc01.js', import.meta.url), 'utf8');
ok(legacyJs.includes('en.formats.legacy.descEn') && legacyJs.includes('en.legacyStory[i]'), 'legacy wiring');
// en-complete 懶載入（eager 餘裕 8B 修正）：不得同步載入，英文時才載、到達後重繪兩區
ok(!index.includes('<script src="en-complete.js">'), 'en-complete not eager sync');
ok(index.includes('function loadEnComplete') && index.includes("sc.src='en-complete.js'"), 'en-complete lazy loader');
ok(index.includes("LANG==='en'&&!window.OmniEnComplete"), 'en-complete loads only for en');
ok(heroJs.includes("addEventListener('omnicard:en-complete',renderHeroAwakening)"), 'hero rerender on en arrival');
ok(legacyJs.includes("addEventListener('omnicard:en-complete',render)"), 'legacy rerender on en arrival');
const doc = readFileSync(new URL('../docs/ENGLISH-COMPLETE.md', import.meta.url), 'utf8');
ok(doc.includes('34/34') && doc.includes('68/68'), 'doc coverage');

console.log(`test-english-complete: ${n} assertions PASS`);
