import {readFileSync} from 'node:fs';
import assert from 'node:assert';
import {DC01_MVP_IDS,DC01_AWAKENING,DC01_DECKS,deckStats,expandDeck} from '../src/decks/dc01-decks.mjs';

const pool=JSON.parse(readFileSync(new URL('../sets/dimension-courier-124/cards.json',import.meta.url)));
const byId=Object.fromEntries(pool.cards.map(c=>[c.Card_ID,c]));

// MVP 恰 31 張、與卡池前 31 張一致
assert.equal(DC01_MVP_IDS.length,31);
assert.deepEqual(DC01_MVP_IDS,pool.cards.slice(0,31).map(c=>c.Card_ID));
for(const id of DC01_MVP_IDS) assert.ok(byId[id],id);
// 覺醒區固定四張且皆為覺醒類型
assert.deepEqual(DC01_AWAKENING,['DC01-005','DC01-012','DC01-018','DC01-025']);
for(const id of DC01_AWAKENING) assert.ok(byId[id].Card_Type.includes('覺醒'),id);

assert.equal(DC01_DECKS.length,4);
for(const deck of DC01_DECKS){
  const st=deckStats(deck,byId);
  assert.equal(st.count,30,deck.id+' 主牌組 30');
  assert.equal(expandDeck(deck).length,30,deck.id);
  assert.deepEqual(deck.awakening,DC01_AWAKENING,deck.id+' 覺醒 4');
  assert.equal(deck.side.length,6,deck.id+' 備牌 6');
  for(const [id,n] of Object.entries(deck.main)){
    assert.ok(DC01_MVP_IDS.includes(id),deck.id+' '+id+' 屬 MVP');
    assert.ok(n>=1&&n<=3,deck.id+' '+id+' 同名 ≤3');
    assert.ok(!DC01_AWAKENING.includes(id),deck.id+' '+id+' 覺醒不進主牌組');
  }
  for(const id of deck.side) assert.ok(DC01_MVP_IDS.includes(id),deck.id+' 備牌 '+id);
  console.log(deck.name,'30 張 總費',st.totalCost,'平均',st.avgCost,'曲線',JSON.stringify(st.curve));
}
// 旗艦三神協同平均 2.67 費（總綱 AI 沙盒基準）
const flag=deckStats(DC01_DECKS[0],byId);
assert.equal(DC01_DECKS[0].id,'olympus-triad');
assert.equal(flag.totalCost,80); assert.equal(flag.avgCost,2.67);

// 競技場內嵌 DC01_POOL 31 張與預組與定義一致
const arena=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const poolJson=JSON.parse(arena.match(/const DC01_POOL=(\[.*?\]);\n/)[1]);
assert.equal(poolJson.length,31);
assert.deepEqual(poolJson.map(c=>c.id),DC01_MVP_IDS);
const decksJson=JSON.parse(arena.match(/const DC01_DECKS=(\[.*?\]);\n/)[1]);
assert.deepEqual(decksJson.map(d=>d.id),DC01_DECKS.map(d=>d.id));
for(let i=0;i<DC01_DECKS.length;i++){
  assert.deepEqual(decksJson[i].main,DC01_DECKS[i].main);
  assert.deepEqual(decksJson[i].side,DC01_DECKS[i].side);
}
assert.ok(arena.includes('DC01 31 張 MVP')&&arena.includes('id="deck"'),'競技場可選預組');
console.log('dc01 decks ok');
