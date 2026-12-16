// OmniCard 68池敘事：65補完+3已引用、機制融合、arena/gallery/docs同步
import { readFileSync } from 'node:fs';
import { OMNI68_NARRATIVE } from '../src/cards/omni68-narrative.mjs';
let n=0; const ok=(c,m)=>{n++;if(!c){console.error('FAIL',m);process.exit(1)}};
const cards=JSON.parse(readFileSync(new URL('../sets/omnicard-68/cards.json',import.meta.url),'utf8')).cards;
ok(cards.length===68,'68 cards'); ok(Object.keys(OMNI68_NARRATIVE).length===68,'68 narratives');
ok(Object.values(OMNI68_NARRATIVE).filter(e=>e.cited).length===3,'3 cited');
ok(Object.values(OMNI68_NARRATIVE).filter(e=>!e.cited).length===65,'65 newly completed');
const arena=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const arenaJs=readFileSync(new URL('../arena/omni68-narrative.js',import.meta.url),'utf8');
const gallery=readFileSync(new URL('../gallery/index.html',import.meta.url),'utf8');
const docs=readFileSync(new URL('../docs/OMNI68-NARRATIVE.md',import.meta.url),'utf8');
ok(arena.includes('omni68-narrative.js')&&arena.includes('omni68narrative')&&arena.includes('Omni68Narrative'),'arena wired');
ok(gallery.includes('../arena/omni68-narrative.js')&&gallery.includes('機制融合'),'gallery wired');
const epics=new Set(), fusions=new Set();
for(const c of cards){
 const e=OMNI68_NARRATIVE[c.cardId+'|'+c.name]; ok(e,`${c.cardId} entry`);
 ok(e.rules===c.rules,`${c.cardId} rules unchanged sync`);
 ok(e.epic.length>=32&&e.fusion.length>=19&&e.arc&&e.token&&e.source,`${c.cardId} fields`);
 ok(!epics.has(e.epic)&&!fusions.has(e.fusion),`${c.cardId} unique`); epics.add(e.epic); fusions.add(e.fusion);
 ok(!JSON.stringify(e).includes('犧牲')&&!JSON.stringify(e).includes('Planeswalker'),`${c.cardId} canon`);
 ok(arenaJs.includes(c.cardId)&&docs.includes(c.cardId)&&docs.includes(e.epic),`${c.cardId} synced`);
 // fusion must reference at least one concrete mechanic token from rules/keywords or numeric effect
 const tokens=[...(c.kw||[]),...c.rules.match(/\d+|封緘|抽|回復|傷害|護盾|忠誠|運算|回手|凍結|嘲諷|貫穿|先攻|速攻|帷幕|奉獻|奧義|神器|嚴重度|熵|消滅|特召|最高|單位|手牌|牌庫|檢索|法術|主堡|回合|費用|防禦|生命|攻擊|死亡|問題|解決|棄|失去|回復|測試|演示/g)||[]];
 ok(tokens.some(t=>e.fusion.includes(t)||e.epic.includes(t)),`${c.cardId} mechanic fusion token`);
}
ok(JSON.stringify(OMNI68_NARRATIVE).includes('JunAiKey'),'JunAiKey canon');
console.log(`test-omni68-narrative ${n} assertions PASS (68 cards, 65 completed, mechanic fusion)`);
