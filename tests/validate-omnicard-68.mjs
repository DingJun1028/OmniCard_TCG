import {readFileSync} from 'node:fs';
import assert from 'node:assert';
const d=JSON.parse(readFileSync(new URL('../sets/omnicard-68/cards.json',import.meta.url)));
assert.equal(d.cards.length,68,'恰 68 張');
assert.equal(d.count,68);
const ids=new Set();
const required=['cardId','name','type','rarity','element','faction','cost','trigger','effectId','rules','flavor','tags','core','mece'];
for(const c of d.cards){
  assert.ok(!ids.has(c.cardId),'dup '+c.cardId); ids.add(c.cardId);
  for(const f of required) assert.ok(c[f]!==undefined&&c[f]!==null&&c[f]!=='',c.cardId+' missing '+f);
  if(c.type==='單位'){assert.ok(c.atk!=null&&c.hp!=null,c.cardId+' unit atk/hp')}
  const s=JSON.stringify(c);
  for(const w of ['主將','犧牲','鵬洛客','Planeswalker']) assert.ok(!s.includes(w),c.cardId+' canon '+w);
}
const master=d.cards.find(c=>c.cardId==='OMNI-CORE-01');
assert.ok(master&&master.type==='JunAiKey'&&master.loyalty===3&&master.cost===4&&master.rules.includes('奉獻換取神器'),'OMNI-CORE-01 正典');
// 競技場雙池：68 + 維度信使 26，且無主將
const arena=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
// 內嵌池為單行 JSON；只抓該行，避免跨行抓到後續卡池造成 JSON 解析失敗
const pool68=JSON.parse(arena.match(/const OMNI68_POOL=(\[.*\]);/)[1]);
const courier=JSON.parse(arena.match(/const COURIER_POOL=(\[.*\]);/)[1]);
assert.equal(pool68.length,68,'arena 68 pool');
assert.equal(new Set(pool68.map(c=>c.id)).size,68,'arena 68 ids unique');
assert.deepEqual(pool68.map(c=>c.id),d.cards.map(c=>c.cardId),'arena pool 與 cards.json 同序同 ID');
assert.equal(courier.length,26,'courier 26 pool retained');
assert.ok(!arena.includes('主將'),'arena canon 主堡');
assert.ok(arena.includes('JunAiKey 不可被攻擊指定'),'arena JunAiKey 保護');
console.log(`omnicard-68 ok: cards=68 arena68=${pool68.length} courier=${courier.length}`);
