import assert from 'node:assert';
import fs from 'node:fs';
import {analyzeCollectionDeep} from '../src/collection/collection-deep.mjs';
import {TRIAL_IDS,createCollection,grant,markSeen} from '../src/collection/collection.mjs';
let n=0; const eq=(a,b,m)=>{assert.equal(a,b,m);n++};
const ok=(v,m)=>{assert.ok(v,m);n++};
const set=JSON.parse(fs.readFileSync(new URL('../sets/omnicard-68/cards.json',import.meta.url),'utf8'));
const codex=set.cards.filter(c=>!TRIAL_IDS.has(c.cardId))
  .map(c=>({id:c.cardId,name:c.name,rarity:c.rarity,faction:c.faction,pool:'omnicard68'}));
eq(codex.length,53);
// 空收藏：不捏造
let a=analyzeCollectionDeep({codex,owned:{},seen:{}});
eq(a.owned,0);eq(a.percent,0);eq(a.missingCount,53);eq(a.complete,false);
eq(a.completeFactions,0);ok(a.storyZh.includes('不捏造'));ok(a.storyEn.includes('JunAiKey'));
eq(a.valuesChanged,false);eq(a.reward,null);
// 空分母
a=analyzeCollectionDeep({codex:[],owned:{},seen:{}});
eq(a.total,0);eq(a.percent,0);eq(a.closestFaction,null);ok(a.storyZh.includes('分母為空'));
// 非法輸入不崩
a=analyzeCollectionDeep();eq(a.total,0);
a=analyzeCollectionDeep({codex:[null,{id:1},{id:'X-1'}],owned:null,seen:'x'});
eq(a.total,1);eq(a.missing[0].faction,'未標示');eq(a.missing[0].name,'X-1');
// 部分收藏＋見過優先缺卡＋重複卡
let coll=createCollection();
grant(coll,codex,codex[0].id);grant(coll,codex,codex[0].id);grant(coll,codex,codex[1].id);
markSeen(coll,codex[10].id);markSeen(coll,'DC01-011'); // 試玩限定不計
a=analyzeCollectionDeep({codex,owned:coll.owned,seen:coll.seen});
eq(a.owned,2);eq(a.copies,3);eq(a.duplicateKinds,1);eq(a.extraCopies,1);
eq(a.seen,3);eq(a.missingCount,51);eq(a.percent,3.8);
eq(a.missing[0].id,codex[10].id);eq(a.missing[0].seen,true); // 見過優先
ok(a.missing.slice(1).every(m=>!m.seen));
// 陣營收集：檔案主義者僅 DC01-001 一張，擁有即全收集
const archivist=a.byFaction.find(g=>g.key==='檔案主義者');
eq(archivist.total,1);eq(archivist.owned,1);eq(archivist.complete,true);
eq(a.completeFactions,1);
eq(a.closestFaction.key,'暗網');eq(a.closestFaction.missingCount,1); // 缺 1 最接近
const olympus=a.byFaction.find(g=>g.key==='奧林帕斯');
eq(olympus.total,19);eq(olympus.missing.length,olympus.missingCount);
eq(a.byFaction.reduce((s,g)=>s+g.total,0),53);
eq(a.byRarity.reduce((s,g)=>s+g.total,0),53);
eq(a.byPool.length,1);eq(a.byPool[0].key,'omnicard68');
// 未知卡 ID 不計入
a=analyzeCollectionDeep({codex,owned:{'UNKNOWN-1':{copies:9}},seen:{'UNKNOWN-2':{}}});
eq(a.owned,0);eq(a.copies,0);eq(a.seen,0);
// 滿冊
coll=createCollection();
for(const c of codex)grant(coll,codex,c.id);
a=analyzeCollectionDeep({codex,owned:coll.owned,seen:coll.seen});
eq(a.owned,53);eq(a.percent,100);eq(a.complete,true);eq(a.missingCount,0);
eq(a.completeFactions,a.byFaction.length);eq(a.closestFaction,null);
ok(a.storyZh.includes('全陣營收集完成'));ok(a.storyEn.includes('all factions complete'));
// 劇情融合正典用字
for(const w of ['JunAiKey','Core Bastion','封緘 Seal','奉獻 Devotion'])
  ok(a.storyZh.includes(w),'storyZh 缺 '+w);
ok(!a.storyZh.includes('犧牲'));ok(!a.storyEn.includes('Planeswalker'));
// arena 同步：懶載鏈、陣營對照表 53 張齊全、正典用字
const arena=fs.readFileSync(new URL('../arena/collection-deep.js',import.meta.url),'utf8');
const achieve=fs.readFileSync(new URL('../arena/achievements.js',import.meta.url),'utf8');
ok(achieve.includes("collection-deep.js"),'achievements 未懶載 collection-deep');
ok(arena.includes('OmniCollectionDeep'));
for(const c of codex)
  ok(arena.includes(JSON.stringify(c.id)+':'+JSON.stringify(c.faction)),
    'arena 陣營對照缺 '+c.id);
for(const w of ['JunAiKey','Core Bastion','封緘 Seal','奉獻 Devotion'])
  ok(arena.includes(w),'arena 缺 '+w);
ok(!arena.includes('犧牲'));
// 首屏預算：collection-deep 不進 index eager
const index=fs.readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
ok(!index.includes('collection-deep.js'),'collection-deep 不應進首屏');
console.log('collection-deep tests ok ('+n+' assertions)');
