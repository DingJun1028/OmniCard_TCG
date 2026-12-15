import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { AWAKENING_BASES, awakeningCond, applyAwakening, protocolOverride, damageUnit } from '../src/awakening/awakening.mjs';
const awk005={id:'DC01-005',name:'白金極限·光速使徒',type:'覺醒隨從',cost:5,atk:4,hp:4,kw:'【超速攻】、【雙重打擊】'};
const awk012={id:'DC01-012',name:'絕對防線·智慧女神雅典娜',type:'覺醒隨從',cost:7,atk:4,hp:10,kw:'【全場嘲諷】'};
const awk018={id:'DC01-018',name:'日冕裁決·太陽神阿波羅',type:'覺醒隨從',cost:6,atk:7,hp:4,kw:'【超遠程】'};
const awk025={id:'DC01-025',name:'深淵暴君·完全體黑帝斯',type:'覺醒首領',cost:8,atk:6,hp:12,kw:'【冥河領域】'};
const mk=(units,cpu=10)=>({hp:25,cpu,units,hand:[],traps:[],grave:[],awakening:[awk005,awk012,awk018,awk025]});
assert.deepEqual(Object.keys(AWAKENING_BASES),['DC01-005','DC01-012','DC01-018','DC01-025']);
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
// 競技場內嵌一致：覺醒區 UI、playAwakening、AI 覺醒、協議覆寫
const arena=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
for(const s of ['id="awakeninfo"','function playAwakening','AWAKENING_BASES','protocolOverride','cursedDraw','attacksLeft'])
  assert.ok(arena.includes(s),'arena missing '+s);
console.log('awakening tests ok');
