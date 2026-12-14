import {readFileSync} from 'node:fs';
import assert from 'node:assert';
const arena=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const gallery=readFileSync(new URL('../gallery/index.html',import.meta.url),'utf8');
// English residual UI: static labels/options + dynamic render strings bilingual
for(const s of ['ARENA_UI_EN','Card Pool','Campaign Stages','Opponent','Unit zone (2×3) empty','Trap zone ','Turn ','Your Secret Art: ','No Awakening zone in this mode','winnerText'])
  assert(arena.includes(s),'arena missing '+s);
assert(!arena.includes("$('status').textContent=G.winner||('第 '"),'status still zh-only');
// Card grid blank: grid layout, no fixed-height blank cells, unseen placeholder keeps 5/7
for(const s of ['#hand,#eunits,#punits,#album','grid-template-columns:repeat(auto-fill,minmax(118px,1fr))','align-items:start','.acard .ph','aspect-ratio:5/7'])
  assert(arena.includes(s),'grid missing '+s);
// Collection detail modal
for(const s of ['id="carddetail"','function showCardDetail','function closeCardDetail','Click for details'])
  assert(arena.includes(s),'detail missing '+s);
// Gallery 0-result hint
assert(gallery.includes('id="empty"')&&gallery.includes('查無結果'),'gallery empty hint');
assert(gallery.includes("list.length?'none':'block'"),'gallery empty toggle');
console.log('ux fixes ok');
