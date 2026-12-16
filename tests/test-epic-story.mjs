// 史詩劇情 34 關：覆蓋、機制融合、卡牌引用、正典用字、arena 接入
import { readFileSync } from 'node:fs';
import { CAMPAIGN_STAGES } from '../src/campaign/campaign.mjs';
import { STORY_ARCS, STAGE_STORY } from '../src/campaign/story.mjs';

let n = 0; const ok = (c, m) => { n++; if (!c) { console.error('FAIL', m); process.exit(1); } };
ok(CAMPAIGN_STAGES.length === 34, '34 stages');
ok(Object.keys(STAGE_STORY).length === 34, '34 story entries');
ok(STORY_ARCS.length === 7, '7 arcs');
const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const storyJs = readFileSync(new URL('../arena/story.js', import.meta.url), 'utf8');
const docs = readFileSync(new URL('../docs/EPIC-STORY.md', import.meta.url), 'utf8');
ok(arena.includes('story.js') && arena.includes('campstory') && arena.includes('replayStory'), 'arena story reader wired');
ok(arena.includes('stageStory(stage)') && arena.includes('story.mechanic.keyword'), 'dialogue uses per-stage story + mechanic');
const preTexts = new Set();
for (const s of CAMPAIGN_STAGES) {
  const e = STAGE_STORY[s.id];
  ok(e, `story ${s.id}`);
  for (const f of ['titleEn', 'act', 'synopsis', 'token', 'source']) ok(e[f] && e[f].length > 2, `${s.id}.${f}`);
  ok(e.mechanic && e.mechanic.keyword && e.mechanic.card && e.mechanic.fn.length > 8, `${s.id}.mechanic fusion`);
  ok(/^[A-Z]{2}\d{2}-\d{3}|^OMNI-CORE-01/.test(e.mechanic.card), `${s.id}.mechanic card id`);
  ok(arena.includes(e.mechanic.card.split(' ')[0]), `${s.id}.mechanic card exists in arena pools`);
  ok(e.pre.length >= 2 && e.postWin.length >= 1 && e.postLose.length >= 1, `${s.id}.dialogue lines`);
  for (const l of [...e.pre, ...e.postWin, ...e.postLose]) {
    ok(l[0] && /^[A-Z]{2}\d{2}-\d{3}$|^OMNI-CORE-01$/.test(l[1]) && l[2].length > 4, `${s.id}.line shape ${l[1]}`);
    ok(arena.includes(`"${l[1]}"`) || arena.includes(`'${l[1]}'`), `${s.id}.speaker card ${l[1]} in arena`);
  }
  ok(e.cards.length >= 1 && e.cards.every(c => arena.includes(c.split(' ')[0])), `${s.id}.cited cards exist`);
  ok(e.source.includes('正傳小說全集'), `${s.id}.novel source`);
  ok(!JSON.stringify(e).includes('犧牲'), `${s.id}.canon 奉獻 not 犧牲`);
  const key = e.pre.map(l => l[2]).join('|');
  ok(!preTexts.has(key), `${s.id}.pre dialogue unique`); preTexts.add(key);
  ok(storyJs.includes(s.id) && docs.includes(s.title), `${s.id}.synced arena+docs`);
}
ok(JSON.stringify(STAGE_STORY).includes('JunAiKey'), 'JunAiKey canon present');
ok(!JSON.stringify(STAGE_STORY).includes('Planeswalker'), 'no Planeswalker');
console.log(`test-epic-story ${n} assertions PASS (34 stages, mechanic fusion, cited cards)`);
