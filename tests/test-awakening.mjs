import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { AWAKENING_BASES, awakeningCond, applyAwakening, protocolOverride, damageUnit, return005ToHand, apolloCombo, hermesEntryEffect } from '../src/awakening/awakening.mjs';
const awk005={id:'DC01-005',name:'白金極限·光速使徒',type:'覺醒隨從',cost:5,atk:4,hp:4,kw:'【超速攻】、【雙重打擊】'};
const awk012={id:'DC01-012',name:'絕對防線·智慧女神雅典娜',type:'覺醒隨從',cost:7,atk:4,hp:10,kw:'【全場嘲諷】'};
const awk018={id:'DC01-018',name:'日冕裁決·太陽神阿波羅',type:'覺醒隨從',cost:6,atk:7,hp:4,kw:'【超遠程】'};
const awk025={id:'DC01-025',name:'深淵暴君·完全體黑帝斯',type:'覺醒首領',cost:8,atk:6,hp:12,kw:'【冥河領域】'};
const mk=(units,cpu=10)=>({hp:25,cpu,units,hand:[],traps:[],grave:[],awakening:[awk005,awk012,awk018,awk025]});
assert.equal(Object.keys(AWAKENING_BASES).length,11); // DC01 四張＋124 預組擴充 7 張
// 無本體不可覺醒
let p=mk([]),e=mk([]);
assert.equal(awakeningCond(p,awk005).ok,false);
// CPU 不足
p=mk([{id:'DC01-001',name:'標準特派·荷米斯',hp:3,curHp:3,kw:'速攻'}],3);
assert.match(awakeningCond(p,awk005).reason,/CPU/);
// 姿態切換保留已受傷害（2026-12-15 定版，非保留當前生命值 1）：本體 3hp 受 2 傷 → 覺醒 4hp 剩 2；同格、付費、移出覺醒區、雙重打擊
p=mk([{id:'DC01-002',name:'零度潛行·白銀荷米斯',hp:3,curHp:1,kw:'隱匿',tempAtk:1,atkd:true}],10);
let r=applyAwakening(p,e,awk005,()=>{});
assert.equal(r.ok,true); assert.equal(p.cpu,5); assert.equal(p.units.length,1);
assert.equal(p.units[0].id,'DC01-005'); assert.equal(p.units[0].curHp,2);
assert.equal(p.units[0].tempAtk,1); assert.equal(p.units[0].atkd,true); assert.equal(p.units[0].attacksLeft,2);
assert.equal(p.units[0].baseUnder.id,'DC01-002'); assert.equal(p.awakening.length,3);
assert.equal(applyAwakening(p,e,awk005).ok,false); // 已打出不可重複
// 雅典娜：全場護甲+3、護甲吸收
p=mk([{id:'DC01-011',name:'智略神盾·雅典娜',hp:8,curHp:8,kw:'嘲諷'},{id:'DC01-023',name:'水星引航員',hp:2,curHp:2,kw:''}]);
e=mk([]); e.traps=[{id:'DC01-010',name:'水星全息殘影'}];
r=applyAwakening(p,e,awk012,()=>{}); assert.equal(r.ok,true);
assert.equal(p.units[0].armor,3); assert.equal(p.units[1].armor,3);
assert.equal(damageUnit(p.units[1],2),0); assert.equal(p.units[1].curHp,2); assert.equal(p.units[1].armor,1);
// 阿波羅：只打封緘/負面
p=mk([{id:'DC01-017',name:'輝耀狙擊·阿波羅',hp:2,curHp:2,kw:'遠程'}]);
e=mk([{id:'x',name:'封緘單位',hp:5,curHp:5,sealedUnit:true},{id:'y',name:'正常單位',hp:5,curHp:5}]);
applyAwakening(p,e,awk018,()=>{});
assert.equal(e.units[0].curHp,1); assert.equal(e.units[1].curHp,5);
// 黑帝斯：清護甲、全手牌封緘、詛咒抽牌旗標
p=mk([{id:'DC01-024',name:'冥府主宰·黑帝斯',hp:8,curHp:8,armor:2,kw:''}]);
e=mk([{id:'z',name:'敵單位',hp:3,curHp:3,armor:3}]); e.hand=[{id:'h1',name:'手牌'}];
applyAwakening(p,e,awk025,()=>{});
assert.equal(p.units[0].armor,0); assert.equal(e.units[0].armor,0);
assert.equal(e.hand[0].sealed,true); assert.equal(e.cursedDraw,true);
// 姿態封鎖
p=mk([{id:'DC01-011',name:'智略神盾·雅典娜',hp:8,curHp:8,kw:''}]); p.postureLock=true;
assert.match(awakeningCond(p,awk012).reason,/封鎖/);
// 協議覆寫輪替形態、保留傷害
const forms={'DC01-001':{id:'DC01-001',name:'標準特派·荷米斯',hp:3,kw:'速攻'},'DC01-002':{id:'DC01-002',name:'零度潛行·白銀荷米斯',hp:3,kw:'隱匿'},'DC01-003':{id:'DC01-003',name:'耀金神官·使徒荷米斯',hp:7,kw:''},'DC01-004':{id:'DC01-004',name:'便服巡行·調查員荷米斯',hp:4,kw:''}};
p=mk([{id:'DC01-001',name:'標準特派·荷米斯',hp:3,curHp:2,kw:'速攻'}]);
r=protocolOverride(p,forms,()=>{}); assert.equal(r.ok,true);
assert.equal(p.units[0].id,'DC01-002'); assert.equal(p.units[0].curHp,2);
assert.equal(protocolOverride(mk([]),forms).ok,false);

// 非 DC01 專屬進場效果（2026-12-15）
const awk=(id,cost,atk,hp)=>({id,name:id,type:'覺醒隨從',cost,atk,hp,kw:'速攻'});
const mk2=(units,extra={})=>({hp:25,shield:0,cpu:10,units,hand:[],traps:[],grave:[],deck:[],awakening:[],...extra});
// DC02-002 消滅攻≤2
p=mk2([{id:'DC02-001',name:'阿瑞斯',hp:4,curHp:4,atk:5}],{awakening:[awk('DC02-002',7,8,6)]});
e=mk2([{id:'a',hp:9,curHp:9,atk:2},{id:'b',hp:9,curHp:9,atk:3,tempAtk:-1},{id:'c',hp:9,curHp:9,atk:5}]);
applyAwakening(p,e,p.awakening[0],()=>{});
assert.equal(e.units[0].curHp,0); assert.equal(e.units[1].curHp,0); assert.equal(e.units[2].curHp,9);
// DC03-002 全場2傷＋無法攻擊
p=mk2([{id:'DC03-001',name:'波塞頓',hp:7,curHp:7,atk:4}],{awakening:[awk('DC03-002',8,6,9)]});
e=mk2([{id:'a',hp:5,curHp:5,atk:3,armor:1}]);
applyAwakening(p,e,p.awakening[0],()=>{});
assert.equal(e.units[0].curHp,4); assert.equal(e.units[0].atkd,true); assert.equal(e.units[0].attacksLeft,0);
// DC04-002 真實3傷（無視護甲）＋清陷阱/環境
p=mk2([{id:'DC04-001',name:'宙斯',hp:7,curHp:7,atk:5}],{awakening:[awk('DC04-002',9,8,10)]});
e=mk2([{id:'a',hp:5,curHp:5,atk:3,armor:3}],{traps:[{id:'t1',type:'陷阱'}]});
let envCleared=false;
applyAwakening(p,e,p.awakening[0],()=>{},{clearFoeEnv:()=>{envCleared=true;return true}});
assert.equal(e.units[0].curHp,2); assert.equal(e.units[0].armor,3);
assert.equal(e.traps.length,0); assert.equal(e.grave.length,1); assert.equal(envCleared,true);
// DC05-002 洗回2＋護盾5（覺醒卡不洗回）
p=mk2([{id:'DC05-001',name:'赫斯提亞',hp:6,curHp:6,atk:2}],
 {awakening:[awk('DC05-002',6,3,8)],grave:[{id:'g1',type:'隨從'},{id:'g2',type:'隨從'},{id:'DC02-002',type:'覺醒隨從'}]});
e=mk2([]); applyAwakening(p,e,p.awakening[0],()=>{});
assert.equal(p.deck.length,2); assert.equal(p.grave.length,1); assert.equal(p.shield,5);
// EG01-013 耗星輝真實傷害
p=mk2([{id:'EG01-001',name:'拉',hp:7,curHp:7,atk:6}],{awakening:[awk('EG01-013',9,8,10)],starlight:3});
e=mk2([{id:'a',hp:10,curHp:10,atk:3,armor:2}]);
applyAwakening(p,e,p.awakening[0],()=>{});
assert.equal(p.starlight,0); assert.equal(e.units[0].curHp,4); assert.equal(e.units[0].armor,2);
// TK01-015 覆蓋2陷阱（上限）＋敵攻-2
p=mk2([{id:'TK01-001',name:'天照',hp:7,curHp:7,atk:5}],
 {awakening:[awk('TK01-015',8,6,9)],deck:[{id:'t1',type:'陷阱'},{id:'t2',type:'陷阱'}],traps:[{id:'t0',type:'陷阱'}]});
e=mk2([{id:'a',hp:5,curHp:5,atk:4}]);
applyAwakening(p,e,p.awakening[0],()=>{},{trapLimit:3});
assert.equal(p.traps.length,3); assert.equal(p.deck.length,0); assert.equal(e.units[0].tempAtk,-2);
// OM01-003 淨化＋星輝+2＋覆蓋1＋同調4
p=mk2([{id:'DC01-001',name:'荷米斯',hp:3,curHp:3,atk:3,faction:'光輝',sealedUnit:true,tempAtk:-1},
 {id:'u2',hp:3,curHp:3,atk:2,faction:'戰火'},{id:'u3',hp:3,curHp:3,atk:2,faction:'海域'},{id:'u4',hp:3,curHp:3,atk:2,faction:'聖域'}],
 {awakening:[awk('OM01-003',6,5,5)],deck:[{id:'t1',type:'陷阱'}],hand:[{id:'h',sealed:true}]});
e=mk2([]); r=applyAwakening(p,e,p.awakening[0],()=>{});
assert.equal(p.starlight,2); assert.equal(p.traps.length,1); assert.equal(p.hand[0].sealed,false);
assert.equal(p.units[0].sealedUnit,false); assert.equal(p.units[0].attacksLeft,2);
assert.equal(p.units[0].tempAtk,5); // 同調4：攻擊力翻倍（+atk）

// 競技場內嵌一致：覺醒區 UI、playAwakening、AI 覺醒、協議覆寫
const arena=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
for(const s of ['id="awakeninfo"','function playAwakening','AWAKENING_BASES','protocolOverride','cursedDraw','attacksLeft','DC02-002','DC03-002','DC04-002','DC05-002','EG01-013','TK01-015','OM01-003','return005ToHand','apolloCombo','hermesEntryEffect','chooseProtocolForm','costOverride'])
  assert.ok(arena.includes(s),'arena missing '+s);
// 005 擊殺回手：0費回手＋原地2/2分身＋本體進墓地
p=mk([{id:'DC01-005',name:'白金極限·光速使徒',type:'覺醒隨從',cost:5,atk:4,hp:4,curHp:3,awakened:true,baseUnder:{id:'DC01-001',name:'標準特派·荷米斯'}}]);
r=return005ToHand(p,0,()=>{}); assert.equal(r.ok,true);
assert.equal(p.units[0].id,'HOLO'); assert.equal(p.units[0].atk,2); assert.equal(p.units[0].curHp,2);
assert.equal(p.hand[0].id,'DC01-005'); assert.equal(p.hand[0].costOverride,0);
assert.equal(p.grave[0].id,'DC01-001');
assert.equal(return005ToHand(p,0).ok,false);
// 018 連攜：封緘觸發免費追擊，每回合限1次
p=mk([{id:'DC01-018',name:'日冕裁決·太陽神阿波羅',hp:4,curHp:4,awakened:true,atkd:true,attacksLeft:0}]);
r=apolloCombo(p,()=>{}); assert.equal(r.ok,true);
assert.equal(p.units[0].attacksLeft,1); assert.equal(p.units[0].atkd,false);
assert.equal(apolloCombo(p).ok,false);
// 001 進場封緘最高費＋觸發連攜
e=mk([]); e.hand=[{id:'a',name:'低費',cost:1},{id:'b',name:'高費',cost:6}];
hermesEntryEffect(p,e,{id:'DC01-001',name:'標準特派·荷米斯'},()=>{});
assert.equal(e.hand[1].sealed,true); assert.equal(e.hand[0].sealed,undefined);
// 協議覆寫自選形態＋進場特效；選同形態/非形態拒絕
p=mk([{id:'DC01-002',name:'零度潛行·白銀荷米斯',hp:3,curHp:2,kw:'隱匿'}]);
e=mk([{id:'x',name:'小怪',cost:2,hp:2,curHp:2},{id:'y',name:'大怪',cost:5,hp:5,curHp:5}]);
assert.equal(protocolOverride(p,forms,()=>{},'DC01-002',e).ok,false);
assert.equal(protocolOverride(p,forms,()=>{},'DC01-999',e).ok,false);
r=protocolOverride(p,forms,()=>{},'DC01-003',e); assert.equal(r.ok,true);
assert.equal(p.units[0].id,'DC01-003'); assert.equal(p.units[0].curHp,6); // 保留已受1傷
assert.equal(e.units.length,1); assert.equal(e.deck.length,1); // ≤2費洗回牌庫
console.log('awakening tests ok');
