import assert from 'node:assert';
import fs from 'node:fs';
import {STAGE_POOL_CARDS,STAGE_POOLS,STAGE_POOL_BY_STAGE,stagePool} from '../src/campaign/stage-pools.mjs';
import {CAMPAIGN_STAGES} from '../src/campaign/campaign.mjs';
assert.equal(STAGE_POOL_CARDS.length,76);
assert.equal(new Set(STAGE_POOL_CARDS.map(c=>c.id)).size,76);
assert.deepEqual(Object.fromEntries(Object.entries(STAGE_POOLS).map(([k,v])=>[k,v.length])),{dc02:9,dc03:7,dc04:6,dc05:6,eg01:16,ns01:16,tk01:16});
assert.ok(STAGE_POOL_CARDS.every(c=>c.name&&c.type&&Number.isInteger(c.cost)&&c.rarity&&c.text));
assert.ok(!JSON.stringify(STAGE_POOL_CARDS).match(/主將|犧牲|鵬洛客|Planeswalker/));
assert.equal(Object.keys(STAGE_POOL_BY_STAGE).length,23);
for(const [sid,pool] of Object.entries(STAGE_POOL_BY_STAGE)){
  const s=CAMPAIGN_STAGES.find(x=>x.id===sid);assert.ok(s,sid);
  assert.equal(s.pool,pool,sid);assert.equal(s.deck,'',sid);assert.equal(stagePool(sid),pool);
}
const arena=fs.readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
for(const pool of ['dc02','dc03','dc04','dc05','ns01','eg01','tk01']){
  assert.ok(arena.includes(`value="${pool}"`),pool);
  assert.ok(arena.includes(`${pool}:[...${pool.toUpperCase()}_POOL`),pool);
}
for(const c of STAGE_POOL_CARDS)assert.ok(arena.includes(`"id": "${c.id}"`),c.id);
console.log('stage pools ok 76 cards / 23 stages');
