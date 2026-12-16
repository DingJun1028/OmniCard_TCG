import assert from 'node:assert';
import fs from 'node:fs';
import {filterCodex,normalizeCodexCard,CODEX_MECHANISMS}
  from '../src/collection/codex-search.mjs';
import {TRIAL_IDS} from '../src/collection/collection.mjs';
let n=0; const eq=(a,b,m)=>{assert.equal(a,b,m);n++};
const ok=(v,m)=>{assert.ok(v,m);n++};
const set=JSON.parse(fs.readFileSync(new URL('../sets/omnicard-68/cards.json',import.meta.url),'utf8'));
const codex=set.cards.filter(c=>!TRIAL_IDS.has(c.cardId));
eq(codex.length,53); eq(CODEX_MECHANISMS.length,14);
// 無篩選：全圖鑑、排序費用升冪、facets 合計
let r=filterCodex({codex});
eq(r.total,53); eq(r.matched,53); eq(r.valuesChanged,false); eq(r.reward,null);
ok(r.cards.every((c,i,a)=>i===0||(a[i-1].cost??99)<=(c.cost??99)));
eq(r.facets.costs.reduce((s,f)=>s+f.count,0),53);
eq(r.facets.rarities.reduce((s,f)=>s+f.count,0),53);
eq(r.facets.mechanisms.length,14);
ok(r.facets.mechanisms.find(f=>f.key==='seal').count>0);
ok(r.facets.mechanisms.find(f=>f.key==='devotion').count>0);
// 關鍵字：名稱／編號／敘述，多詞 AND、大小寫不敏感
r=filterCodex({codex,query:{keyword:'萬能元鑰核心'}});
eq(r.matched,1); eq(r.cards[0].id,'OMNI-CORE-01');
r=filterCodex({codex,query:{keyword:'omni-core-01'}}); eq(r.matched,1);
r=filterCodex({codex,query:{keyword:'荷米斯 封緘'}});
ok(r.cards.some(c=>c.id==='DC01-001'));
r=filterCodex({codex,query:{keyword:'荷米斯 不存在的詞'}}); eq(r.matched,0);
ok(r.storyZh.includes('不放寬條件')); ok(r.storyEn.includes('no cards are invented'));
// 費用：精確、7+、區間、非法忽略明示
const cost3=codex.filter(c=>c.cost===3).length;
r=filterCodex({codex,query:{cost:3}}); eq(r.matched,cost3);
ok(r.cards.every(c=>c.cost===3));
r=filterCodex({codex,query:{cost:'5+'}});
eq(r.matched,codex.filter(c=>c.cost>=5).length);
r=filterCodex({codex,query:{cost:{min:2,max:3}}});
eq(r.matched,codex.filter(c=>c.cost>=2&&c.cost<=3).length);
r=filterCodex({codex,query:{cost:'abc'}});
eq(r.matched,53); ok(r.invalidFilters.includes('cost'));
// 稀有度
const mythic=codex.filter(c=>c.rarity==='mythic').length;
r=filterCodex({codex,query:{rarity:'mythic'}}); eq(r.matched,mythic);
ok(r.cards.every(c=>c.rarity==='mythic'));
// 機制：id／中文／英文等價，封緘與奉獻正典
for(const q of ['seal','封緘','Seal']){
  r=filterCodex({codex,query:{mechanism:q}});
  ok(r.matched>0,q); ok(r.cards.every(c=>c.mechanisms.includes('seal')),q);
}
r=filterCodex({codex,query:{mechanism:'devotion'}});
ok(r.cards.some(c=>c.id==='OMNI-CORE-01'));
r=filterCodex({codex,query:{mechanism:'不存在'}});
eq(r.matched,53); ok(r.invalidFilters.includes('mechanism'));
// 組合篩選：關鍵字＋費用＋稀有度＋機制
r=filterCodex({codex,query:{keyword:'荷米斯',cost:3,rarity:'mythic',mechanism:'seal'}});
ok(r.cards.some(c=>c.id==='DC01-001'));
ok(r.cards.every(c=>c.cost===3&&c.rarity==='mythic'
  &&c.mechanisms.includes('seal')));
ok(r.storyZh.includes('關鍵字')); ok(r.storyZh.includes('機制 封緘 Seal'));
// 狀態：owned/seen/unseen 與 copies，未知 ID 不計
const owned={'OMNI-CORE-01':{copies:2},'UNKNOWN-1':{copies:9}};
const seen={'DC01-001':{}};
r=filterCodex({codex,owned,seen,query:{status:'owned'}});
eq(r.matched,1); eq(r.cards[0].copies,2);
r=filterCodex({codex,owned,seen,query:{status:'seen'}});
eq(r.matched,1); eq(r.cards[0].id,'DC01-001');
r=filterCodex({codex,owned,seen,query:{status:'unseen'}});
eq(r.matched,51);
r=filterCodex({codex,query:{status:'bogus'}});
eq(r.matched,53); ok(r.invalidFilters.includes('status'));
// 非法輸入不崩、空圖鑑不捏造
r=filterCodex(); eq(r.total,0); eq(r.matched,0);
r=filterCodex({codex:[null,{id:1},{cardId:'X-1',cost:'x'}],query:null});
eq(r.total,1); eq(r.cards[0].cost,null); eq(r.cards[0].rarity,'未標示');
eq(normalizeCodexCard(null),null);
eq(normalizeCodexCard({cardId:'Y-1',kw:['速攻'],rules:'奉獻'}).mechanisms.length,2);
// 劇情融合正典用字
r=filterCodex({codex,query:{mechanism:'seal'}});
for(const w of ['JunAiKey','Core Bastion','封緘 Seal','奉獻 Devotion'])
  ok(r.storyZh.includes(w),'storyZh 缺 '+w);
ok(!r.storyZh.includes('犧牲')); ok(!r.storyEn.includes('Planeswalker'));
// arena 同步：懶載鏈、未見不揭露、正典用字、不進首屏
const arena=fs.readFileSync(new URL('../arena/codex-search.js',import.meta.url),'utf8');
const deep=fs.readFileSync(new URL('../arena/collection-deep.js',import.meta.url),'utf8');
const index=fs.readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
ok(deep.includes("codex-search.js"),'collection-deep 未懶載 codex-search');
ok(arena.includes('OmniCodexSearch')); ok(arena.includes('未見不揭露'));
ok(arena.includes('codexkw')&&arena.includes('codexcost')
  &&arena.includes('codexrarity')&&arena.includes('codexmech'));
for(const m of CODEX_MECHANISMS) ok(arena.includes("'"+m.id+"'"),'arena 缺機制 '+m.id);
for(const w of ['JunAiKey','Core Bastion','封緘 Seal','奉獻 Devotion'])
  ok(arena.includes(w),'arena 缺 '+w);
ok(!arena.includes('犧牲'));
ok(!index.includes('codex-search.js'),'codex-search 不應進首屏');
console.log('codex-search tests ok ('+n+' assertions)');
