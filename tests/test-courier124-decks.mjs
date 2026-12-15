import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { COURIER124_DECKS, deckStats, expandDeck } from '../src/decks/courier124-decks.mjs';
import { AWAKENING_BASES } from '../src/awakening/awakening.mjs';
const pool=JSON.parse(readFileSync(new URL('../sets/dimension-courier-124/cards.json',import.meta.url),'utf8'));
const byId=Object.fromEntries((pool.cards||pool).map(c=>[c.Card_ID,c]));
assert.equal(Object.keys(byId).length,124);
assert.equal(COURIER124_DECKS.length,4);
assert.equal(new Set(COURIER124_DECKS.map(d=>d.id)).size,4);
for(const d of COURIER124_DECKS){
  assert.equal(d.pool,'courier124');
  const st=deckStats(d,byId);
  assert.equal(st.count,30,d.id); assert.ok(st.avgCost>=2.5&&st.avgCost<=3.3,d.id+' avg '+st.avgCost);
  assert.equal(expandDeck(d).length,30);
  for(const [id,n] of Object.entries(d.main)){assert.ok(byId[id],id);assert.ok(n>=1&&n<=3,id);assert.ok(!(id in AWAKENING_BASES),'覺醒不進主牌組 '+id)}
  assert.equal(d.awakening.length,4); assert.equal(d.side.length,6);
  for(const a of d.awakening){assert.ok(byId[a],a);assert.ok(AWAKENING_BASES[a],a+' 本體對照');assert.ok(AWAKENING_BASES[a].some(b=>b in d.main),d.id+' '+a+' 本體在主牌組')}
  for(const s of d.side)assert.ok(byId[s],s);
}
// 覺醒全 11 張本體對照齊全
assert.equal(Object.keys(AWAKENING_BASES).length,11);
for(const [a,bases] of Object.entries(AWAKENING_BASES)){assert.ok(byId[a],a);for(const b of bases)assert.ok(byId[b],b)}
// arena 同步：四套 id 與覺醒對照內嵌
const arena=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
for(const d of COURIER124_DECKS)assert.ok(arena.includes(d.id)&&arena.includes(d.name),d.id);
for(const a of Object.keys(AWAKENING_BASES))assert.ok(arena.includes("'"+a+"':"),a);
console.log('test-courier124-decks ok',COURIER124_DECKS.map(d=>d.id+' avg '+deckStats(d,byId).avgCost).join(' / '));
