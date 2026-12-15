/* 精靈陣營技能樹・奧義銘文 Spirit Faction Skill Tree — 競技場內嵌版（核心同步 src/elements/omni-elements.mjs，規格 docs/OMNI-ELEMENTS.md）
   通用 20 節點（原二十獨創元素，5 分支 × 4 階）＋每陣營 30 節點（5 陣營 × 3 路線 × 10 階）＝170 節點。
   通用技能點隨精靈等級／羈絆成長（真見透鏡 +1）；陣營技能點＝3＋2×等級＋羈絆/3＋勝場/5（五陣營共用池）。
   前置鏈習得，可免費洗點。自動節點＝被動；主動節點＝小奧義，於「奧義・覺醒」面板施放（每局 1 次付 CPU）。
   六式奧義施放觸發奧義共鳴（主動節點費用 -1、護盾＋已習得分支持數）；同陣營分支觸發／施放額外護盾 +1。
   技能樹 UI 在「信使」面板（精靈養成區下方），不再有左下 ✦ 浮動面板。僅我方，可整體關閉（雙人建議關閉）。
   存檔 omnicard.elements.v1（舊版 enabled/totalUsed 保留，新增 unlocked）。 */
(function(){
'use strict';
var KEY='omnicard.elements.v1';
var EL=[
 ['postmark-chain','✉','郵戳連鎖','Postmark Chain','auto',0,'本回合打出第 3 張牌時抽 1（每回合 1 次）','3rd card this turn: draw 1'],
 ['reverse-postage','↩','逆郵資','Reverse Postage','auto',0,'未出牌結束回合：下回合 CPU +1','Play nothing: +1 CPU next turn'],
 ['seal-echo','🔏','封緘回響','Seal Echo','auto',0,'封緘解除每張護盾 +1（上限 +3）','Seal lifts: +1 Shield each (max +3)'],
 ['dimension-drift','🌀','維度漂移','Dimension Drift','auto',0,'回合開始隨機我方單位攻擊 +1','Turn start: random unit +1 Attack'],
 ['bastion-heartbeat','💓','主堡心跳','Bastion Heartbeat','auto',0,'主堡 ≤10：回合開始回復 1','Bastion ≤10: heal 1 at turn start'],
 ['courier-footprint','👣','信使足跡','Courier Footprint','auto',0,'已有 3+ 單位時新單位生命 +1','3+ units: new units +1 Health'],
 ['graveyard-reply','📬','墓地回信','Graveyard Reply','auto',0,'我方單位陣亡抽 1（每回合 1 次）','Friendly unit dies: draw 1'],
 ['env-resonance','🌐','環境共鳴','Environment Resonance','auto',0,'環境存在：回合開始護盾 +1','Environment in play: +1 Shield'],
 ['trap-premonition','🔮','陷阱預感','Trap Premonition','auto',0,'對手有陷阱：回合開始護盾 +1 並提示','Enemy Traps: +1 Shield + warning'],
 ['devotion-spark','🕯','奉獻火花','Devotion Spark','active',0,'奉獻最高費手牌，抽 2','Devote highest-cost hand card, draw 2'],
 ['keyhole','🔑','萬能鑰匙孔','Omni Keyhole','active',2,'封緘對手最高費手牌','Seal enemy highest-cost hand card'],
 ['time-mailbox','📮','時空郵筒','Time Mailbox','active',1,'最高費手牌洗回牌組，抽 1','Shuffle highest-cost card back, draw 1'],
 ['twin-envelope','✉✉','雙生信封','Twin Envelope','active',3,'複製最低費手牌','Copy lowest-cost hand card'],
 ['reverse-postmark','🕐','逆轉郵戳','Reverse Postmark','active',2,'對手下回合 CPU -1','Enemy -1 CPU next turn'],
 ['shield-stamp','🛡','護盾郵票','Shield Stamp','active',1,'主堡護盾 +3','Shield +3'],
 ['tailwind-route','🌬','疾風郵路','Tailwind Route','active',1,'全單位解除召喚暈眩','All units lose summoning sickness'],
 ['silent-postmark','🤫','靜默郵戳','Silent Postmark','active',2,'移除對手 1 張陷阱','Remove 1 enemy Trap'],
 ['return-address','↩✉','回信地址','Return Address','active',2,'墓地最高費卡回手牌','Return highest-cost Graveyard card'],
 ['rift-mailbox','🌌','維度裂縫郵箱','Rift Mailbox','active',3,'隨機敵單位 2 傷','2 damage to a random enemy unit'],
 ['alpha-omega','♾','終始郵戳','Alpha-Omega Postmark','active',5,'主堡 ≤15：護盾 +5、抽 2、全單位攻擊 +1','Bastion ≤15: Shield +5, draw 2, +1 Attack']];
var BR=[['olympus','⚡','奧林匹斯・攻勢','Olympus · Offense',['dimension-drift','courier-footprint','tailwind-route','rift-mailbox']],
 ['asgard','ᚱ','阿斯嘉・守護','Asgard · Guard',['bastion-heartbeat','env-resonance','shield-stamp','silent-postmark']],
 ['heliopolis','☀','太陽城・奉獻','Heliopolis · Devotion',['devotion-spark','graveyard-reply','return-address','alpha-omega']],
 ['takamagahara','⛩','高天原・封緘','Takamagahara · Seal',['seal-echo','trap-premonition','keyhole','reverse-postmark']],
 ['courier','✉','維度信使・郵務','Dimension Courier · Post',['postmark-chain','reverse-postage','time-mailbox','twin-envelope']]];
var NODE={};BR.forEach(function(br){br[4].forEach(function(id,i){
 var el=EL.find(function(x){return x[0]===id});
 NODE[id]={branch:br[0],tier:i+1,prereq:i?br[4][i-1]:null,pointCost:i<2?1:2,el:el}})});
/* 每陣營 30：3 路線（攻勢/守護/奧義）×10 階（同步 core FACTION_TREES） */
var FFLAVOR={olympus:['奧林匹斯','Olympus','⚡',['雷霆','榮光','神殿'],['Thunder','Glory','Temple']],
 asgard:['阿斯嘉','Asgard','ᚱ',['盧恩','霜寒','英靈'],['Rune','Frost','Einherjar']],
 heliopolis:['太陽城','Heliopolis','☀',['日輪','審判','新生'],['Sun Disc','Judgment','Rebirth']],
 takamagahara:['高天原','Takamagahara','⛩',['夜櫻','鳥居','霓虹'],['Night Sakura','Torii','Neon']],
 courier:['維度信使','Dimension Courier','✉',['郵路','信物','維度'],['Post Road','Token','Dimension']]};
var FROUTES=[['offense','攻勢','Offense'],['guard','守護','Guard'],['arcane','奧義','Arcane']];
var TIERT=['萌芽','修習','銘刻','精進','熟練','專精','大師','宗師','傳承','奧義'];
var TIERTEN=['Spark','Study','Inscription','Advance','Mastery','Expertise','Master','Grandmaster','Legacy','Secret Art'];
function fEffect(route,tier){var v=Math.ceil(tier/3),act=[3,6,9,10].indexOf(tier)>=0;
 if(route==='offense'){if(act)return tier===10?{kind:'active',effect:'damage-all',value:3,cost:5,
   text:'對所有敵方單位造成 3 點傷害。每局 1 次。',textEn:'Deal 3 damage to all enemy units. Once/game.'}
  :{kind:'active',effect:'damage',value:v+1,cost:v+1,text:'對隨機敵方單位造成 '+(v+1)+' 點傷害。每局 1 次。',
   textEn:'Deal '+(v+1)+' damage to a random enemy unit. Once/game.'};
  return tier%2?{kind:'passive',effect:'turn-atk',value:v,text:'回合開始隨機我方單位本回合攻擊 +'+v+'（同路線僅最高階生效）。',
   textEn:'Turn start: random friendly unit +'+v+' Attack (highest in route).'}
  :{kind:'passive',effect:'first-unit-atk',value:v,text:'本局首個單位攻擊 +'+v+'（同路線僅最高階生效）。',
   textEn:'First unit +'+v+' Attack (highest in route).'}}
 if(route==='guard'){if(act)return tier===10?{kind:'active',effect:'shield-heal',value:6,cost:5,
   text:'主堡護盾 +6 並回復 4。每局 1 次。',textEn:'Shield +6 and heal 4. Once/game.'}
  :{kind:'active',effect:'shield',value:v+2,cost:v,text:'主堡護盾 +'+(v+2)+'。每局 1 次。',
   textEn:'Bastion Shield +'+(v+2)+'. Once/game.'};
  return tier%2?{kind:'passive',effect:'opening-shield',value:v,text:'開局主堡護盾 +'+v+'（同路線僅最高階生效）。',
   textEn:'Start: Shield +'+v+' (highest in route).'}
  :{kind:'passive',effect:'turn-heal',value:v,text:'主堡 ≤15：回合開始回復 '+v+'（同路線僅最高階生效）。',
   textEn:'Bastion ≤15: heal '+v+' at turn start (highest in route).'}}
 if(act)return tier===10?{kind:'active',effect:'draw-cpu',value:3,cost:5,text:'抽 3 張，本回合 CPU +2。每局 1 次。',
   textEn:'Draw 3, +2 CPU this turn. Once/game.'}
  :{kind:'active',effect:'draw',value:v,cost:v+1,text:'抽 '+v+' 張。每局 1 次。',textEn:'Draw '+v+'. Once/game.'};
 return tier%2?{kind:'passive',effect:'opening-cpu',value:Math.min(2,v),
   text:'首回合 CPU +'+Math.min(2,v)+'（同路線僅最高階生效）。',textEn:'First turn +'+Math.min(2,v)+' CPU (highest in route).'}
  :{kind:'passive',effect:'turn-shield-cond',value:v,
   text:'環境存在或對手有陷阱：回合開始護盾 +'+v+'（同路線僅最高階生效）。',
   textEn:'Environment or enemy Trap: +'+v+' Shield at turn start (highest in route).'}}
var FNODE={},FTREES=Object.keys(FFLAVOR).map(function(fid){var f=FFLAVOR[fid];
 return{id:fid,name:f[0],en:f[1],token:f[2],routes:FROUTES.map(function(r,ri){
  return{id:r[0],name:r[1],en:r[2],flavor:f[3][ri],flavorEn:f[4][ri],
   nodes:Array.from({length:10},function(_,i){var tier=i+1,fx=fEffect(r[0],tier);
    var n={id:fid+'-'+r[0]+'-'+tier,faction:fid,route:r[0],tier:tier,
     prereq:tier>1?fid+'-'+r[0]+'-'+(tier-1):null,pointCost:1,
     name:f[3][ri]+TIERT[i],en:f[4][ri]+' '+TIERTEN[i],icon:f[2]};
    Object.assign(n,fx);FNODE[n.id]=n;return n})}})}});
var STARTER=['postmark-chain'];
var S={version:1,enabled:true,totalUsed:0,unlocked:STARTER.slice(),unlockedFaction:{},factionTab:null};
try{var d=JSON.parse(localStorage.getItem(KEY));if(d&&d.version===1)S=Object.assign(S,d)}catch(e){}
if(!Array.isArray(S.unlocked)||!S.unlocked.length)S.unlocked=STARTER.slice();
S.unlocked=S.unlocked.filter(function(id){return NODE[id]});
STARTER.forEach(function(id){if(S.unlocked.indexOf(id)<0)S.unlocked.push(id)});
if(!S.unlockedFaction||typeof S.unlockedFaction!=='object')S.unlockedFaction={};
Object.keys(S.unlockedFaction).forEach(function(fid){
 S.unlockedFaction[fid]=(S.unlockedFaction[fid]||[]).filter(function(id){return FNODE[id]})});
function spirit(){var d=null;try{d=JSON.parse(localStorage.getItem('omnicard.spirit.v1'))}catch(e){}
 d=d||{};var xp=Math.max(0,d.xp|0),lv=1,rest=xp;while(rest>=80*lv){rest-=80*lv;lv++}
 return{level:lv,bond:d.bond|0,wins:d.wins|0,faction:d.faction||'courier',equipped:d.equipped||[],
  battleEffects:d.battleEffects!==false}}
function points(){var sp=spirit();
 return 2+sp.level+Math.floor(Math.max(0,sp.bond)/5)+(sp.equipped.indexOf('truth-lens')>=0?1:0)}
function spent(){return S.unlocked.reduce(function(n,id){
 return n+(STARTER.indexOf(id)>=0?0:NODE[id].pointCost)},0)}
function learned(id){return S.unlocked.indexOf(id)>=0}
function has(id){return on()&&spirit().battleEffects&&learned(id)}
function canUnlock(id){var n=NODE[id];if(!n)return{ok:false,reason:'unknown'};
 if(learned(id))return{ok:false,reason:'learned'};
 if(n.prereq&&!learned(n.prereq))return{ok:false,reason:'prereq'};
 if(spent()+n.pointCost>points())return{ok:false,reason:'points'};
 return{ok:true}}
function unlock(id){var chk=canUnlock(id);
 if(!chk.ok){if(typeof toast==='function')toast(T(
  chk.reason==='prereq'?'需先習得前置節點':'技能點不足（精靈升級／羈絆可增加）',
  chk.reason==='prereq'?'Learn the prerequisite first':'Not enough skill points'));return false}
 S.unlocked.push(id);save();renderTree();renderCast();
 if(typeof toast==='function')toast('🌳 '+T('習得「'+NODE[id].el[2]+'」','Learned '+NODE[id].el[3]));
 return true}
function respec(){S.unlocked=STARTER.slice();save();renderTree();renderCast();
 if(typeof toast==='function')toast(T('🌳 已洗點，技能點全數返還','🌳 Respec done, points refunded'))}
function gainXp(n){var s=st();if(s){if(s.xpGained>=8)return;s.xpGained+=n}
 if(window.OmniSpirit&&OmniSpirit.gainXp)OmniSpirit.gainXp(n)}
function factionBonus(id){ /* 通用樹同陣營分支共鳴：護盾 +1 */
 if(NODE[id]&&NODE[id].branch===spirit().faction&&typeof G!=='undefined'&&G){
  G.p.shield=(G.p.shield||0)+1;return true}return false}
/* ---------- 陣營樹（每陣營 30） ---------- */
function fPoints(){var sp=spirit();
 return 3+2*sp.level+Math.floor(Math.max(0,sp.bond)/3)+Math.floor(Math.max(0,sp.wins)/5)}
function fSpent(){return Object.keys(S.unlockedFaction).reduce(function(n,fid){
 return n+(S.unlockedFaction[fid]||[]).length},0)}
function fLearned(id){var n=FNODE[id];
 return !!(n&&(S.unlockedFaction[n.faction]||[]).indexOf(id)>=0)}
function canUnlockF(id){var n=FNODE[id];if(!n)return{ok:false,reason:'unknown'};
 if(fLearned(id))return{ok:false,reason:'learned'};
 if(n.prereq&&!fLearned(n.prereq))return{ok:false,reason:'prereq'};
 if(fSpent()+1>fPoints())return{ok:false,reason:'points'};
 return{ok:true}}
function unlockF(id){var chk=canUnlockF(id);
 if(!chk.ok){if(typeof toast==='function')toast(T(
  chk.reason==='prereq'?'需先習得前置節點':'陣營技能點不足（精靈升級／羈絆／勝場可增加）',
  chk.reason==='prereq'?'Learn the prerequisite first':'Not enough faction skill points'));return false}
 var n=FNODE[id];(S.unlockedFaction[n.faction]=S.unlockedFaction[n.faction]||[]).push(id);
 save();renderTree();renderCast();
 if(typeof toast==='function')toast('🌳 '+T('習得「'+n.name+'」','Learned '+n.en));
 return true}
function respecF(){S.unlockedFaction={};save();renderTree();renderCast();
 if(typeof toast==='function')toast(T('🌳 陣營樹已洗點，技能點全數返還','🌳 Faction respec done'))}
function curFactionNodes(){return S.unlockedFaction[spirit().faction]||[]}
function highestPassives(){var best={};
 curFactionNodes().forEach(function(id){var n=FNODE[id];
  if(n&&n.kind==='passive'&&(!best[n.route]||n.tier>best[n.route].tier))best[n.route]=n});
 return Object.keys(best).map(function(k){return best[k]})}
function applyFactionOpening(){if(!on()||!spirit().battleEffects||typeof G==='undefined'||!G)return;
 highestPassives().forEach(function(n){
  if(n.effect==='opening-shield'){G.p.shield=(G.p.shield||0)+n.value;
   note('陣營技能樹「'+n.name+'」：開局護盾 +'+n.value,'Faction tree: Shield +'+n.value)}
  else if(n.effect==='opening-cpu'){G.p.cpu+=n.value;
   note('陣營技能樹「'+n.name+'」：首回合 CPU +'+n.value,'Faction tree: +'+n.value+' CPU')}})}
function applyFactionTurnStart(){if(!on()||!spirit().battleEffects||typeof G==='undefined'||!G)return;
 highestPassives().forEach(function(n){
  if(n.effect==='turn-atk'&&G.p.units.length){
   var u=G.p.units[Math.floor(Math.random()*G.p.units.length)];
   u.tempAtk=(u.tempAtk||0)+n.value;gainXp(1);
   note('陣營技能樹「'+n.name+'」：「'+u.name+'」攻擊 +'+n.value,'Faction tree: +'+n.value+' Attack')}
  else if(n.effect==='turn-heal'&&G.p.hp>0&&G.p.hp<=15){G.p.hp+=n.value;gainXp(1);
   note('陣營技能樹「'+n.name+'」：主堡回復 '+n.value,'Faction tree: heal '+n.value)}
  else if(n.effect==='turn-shield-cond'&&((G.env||G.environment)||G.e.traps.length)){
   G.p.shield=(G.p.shield||0)+n.value;gainXp(1);
   note('陣營技能樹「'+n.name+'」：護盾 +'+n.value,'Faction tree: Shield +'+n.value)}})}
function activateF(id){var s=st(),n=FNODE[id];
 if(!s||!n||n.kind!=='active')return false;
 if(!on()||!spirit().battleEffects){if(typeof toast==='function')toast(T('技能樹戰局效果已關閉','Skill tree battle effects are off'));return false}
 if(n.faction!==spirit().faction){if(typeof toast==='function')toast(T('僅精靈當前陣營節點可施放','Only current faction nodes can be cast'));return false}
 if(!fLearned(id)){if(typeof toast==='function')toast(T('尚未習得：到「信使」面板陣營技能樹習得','Not learned yet'));return false}
 if(s.used[id]){if(typeof toast==='function')toast(T('本局已使用','Already used this game'));return false}
 var cost=Math.max(0,n.cost-(s.resonance?1:0));
 if(G.p.cpu<cost){if(typeof toast==='function')toast(T('CPU 不足（需 '+cost+'，目前 '+G.p.cpu+'）','Not enough CPU'));return false}
 var p=G.p,e=G.e,msg=null,msgEn=n.en;
 if(n.effect==='damage'){if(!e.units.length)return fail('沒有敵方單位','No enemy units');
  var u=e.units[Math.floor(Math.random()*e.units.length)];
  u.curHp=(u.curHp!=null?u.curHp:(u.hp||1))-n.value;
  msg='「'+u.name+'」受到 '+n.value+' 點傷害';
  if(u.curHp<=0){e.units.splice(e.units.indexOf(u),1);(e.grave=e.grave||[]).push(u);msg+='，陣亡'}}
 else if(n.effect==='damage-all'){if(!e.units.length)return fail('沒有敵方單位','No enemy units');
  e.units.forEach(function(x){x.curHp=(x.curHp!=null?x.curHp:(x.hp||1))-n.value});
  var dead=e.units.filter(function(x){return x.curHp<=0});
  e.units=e.units.filter(function(x){return x.curHp>0});
  dead.forEach(function(x){(e.grave=e.grave||[]).push(x)});
  msg='所有敵方單位受到 '+n.value+' 點傷害'+(dead.length?'，'+dead.length+' 個陣亡':'')}
 else if(n.effect==='shield'){p.shield=(p.shield||0)+n.value;msg='主堡護盾 +'+n.value}
 else if(n.effect==='shield-heal'){p.shield=(p.shield||0)+n.value;p.hp+=4;
  msg='主堡護盾 +'+n.value+'，回復 4'}
 else if(n.effect==='draw'){msg='抽 '+draw(n.value)+' 張'}
 else if(n.effect==='draw-cpu'){msg='抽 '+draw(n.value)+' 張，CPU +2';p.cpu+=2}
 else return false;
 p.cpu-=cost;s.used[id]=true;S.totalUsed=(S.totalUsed||0)+1;save();gainXp(3);
 note('🌳 '+n.name+'：'+msg,'🌳 '+msgEn);renderCast();renderTree();
 if(typeof render==='function')render();
 return true}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function en(){return typeof LANG!=='undefined'&&LANG==='en'}
function T(zh,e){return en()?e:zh}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function on(){return S.enabled!==false}
function note(zh,e){if(typeof log==='function')log('✦ '+zh,'✦ '+e);
 if(typeof toast==='function')toast('✦ '+T(zh,e))}
function draw(n){var d=0;if(typeof G==='undefined'||!G)return 0;
 for(var i=0;i<n&&G.p.deck.length;i++){var c=G.p.deck.pop();G.p.hand.push(c);d++;
  if(typeof markSeen==='function')markSeen(c.id)}return d}
function highest(a){return a.reduce(function(x,c){return!x||(c.cost||0)>(x.cost||0)?c:x},null)}
function lowest(a){return a.reduce(function(x,c){return!x||(c.cost||0)<(x.cost||0)?c:x},null)}

/* 每局狀態掛在 G._el，newGame 重置 */
function st(){if(typeof G==='undefined'||!G)return null;
 if(!G._el)G._el={played:0,chain:false,reply:false,used:{},bonusCpu:0,foePenalty:0,resonance:false,xpGained:0,
  lastTurn:G.turn||1,lastUnits:G.p.units.length,turnStartDone:false};
 return G._el}
function turnStart(){var s=st();if(!s||!on())return;
 s.played=0;s.chain=false;s.reply=false;
 if(s.bonusCpu){G.p.cpu+=s.bonusCpu;note('逆郵資：本回合 CPU +'+s.bonusCpu,'Reverse Postage: +'+s.bonusCpu+' CPU');s.bonusCpu=0}
 if(has('dimension-drift')&&G.p.units.length){var u=G.p.units[Math.floor(Math.random()*G.p.units.length)];
  u.tempAtk=(u.tempAtk||0)+1;factionBonus('dimension-drift');gainXp(1);
  note('維度漂移：「'+u.name+'」本回合攻擊 +1','Dimension Drift: a unit +1 Attack')}
 if(has('bastion-heartbeat')&&G.p.hp>0&&G.p.hp<=10){G.p.hp+=1;factionBonus('bastion-heartbeat');gainXp(1);
  note('主堡心跳：主堡回復 1（'+G.p.hp+'）','Bastion Heartbeat: heal 1')}
 var env=G.env||G.environment||(G.p&&G.p.env);
 if(has('env-resonance')&&env){G.p.shield=(G.p.shield||0)+1;factionBonus('env-resonance');gainXp(1);
  note('環境共鳴：護盾 +1','Environment Resonance: Shield +1')}
 if(has('trap-premonition')&&G.e.traps.length){G.p.shield=(G.p.shield||0)+1;
  factionBonus('trap-premonition');gainXp(1);
  note('陷阱預感：對手有 '+G.e.traps.length+' 張陷阱，護盾 +1','Trap Premonition: '+G.e.traps.length+' enemy Trap(s), Shield +1')}
 applyFactionTurnStart();
 if(typeof render==='function')render()}

/* 通用主動節點（同步 core applyActive） */
function activate(id){var s=st();var el=EL.find(function(x){return x[0]===id});
 if(!s||!el||el[4]!=='active')return false;
 if(!on()||!spirit().battleEffects){if(typeof toast==='function')toast(T('技能樹戰局效果已關閉','Skill tree battle effects are off'));return false}
 if(!learned(id)){if(typeof toast==='function')toast(T('尚未習得：到「信使」面板精靈陣營技能樹習得','Not learned yet: see the Spirit Faction Skill Tree'));return false}
 if(s.used[id]){if(typeof toast==='function')toast(T('本局已使用','Already used this game'));return false}
 var cost=Math.max(0,el[5]-(s.resonance?1:0));
 if(G.p.cpu<cost){if(typeof toast==='function')toast(T('CPU 不足（需 '+cost+'，目前 '+G.p.cpu+'）','Not enough CPU'));return false}
 var p=G.p,e=G.e,msg=null,msgEn=null,c;
 if(id==='devotion-spark'){c=highest(p.hand);if(!c)return fail('手牌為空','Hand is empty');
  p.hand.splice(p.hand.indexOf(c),1);(p.grave=p.grave||[]).push(c);
  msg='奉獻火花：奉獻「'+c.name+'」，抽 '+draw(2)+' 張';msgEn='Devotion Spark: drew 2'}
 else if(id==='keyhole'){c=highest(e.hand);if(!c)return fail('對手手牌為空','Enemy hand is empty');
  c.sealed=true;msg='萬能鑰匙孔：對手 1 張手牌被封緘';msgEn='Omni Keyhole: enemy card sealed'}
 else if(id==='time-mailbox'){c=highest(p.hand);if(!c)return fail('手牌為空','Hand is empty');
  p.hand.splice(p.hand.indexOf(c),1);
  p.deck.splice(Math.floor(Math.random()*(p.deck.length+1)),0,c);
  msg='時空郵筒：「'+c.name+'」洗回，抽 '+draw(1)+' 張';msgEn='Time Mailbox: shuffled back, drew 1'}
 else if(id==='twin-envelope'){c=lowest(p.hand);if(!c)return fail('手牌為空','Hand is empty');
  p.hand.push(Object.assign({},c));msg='雙生信封：複製「'+c.name+'」';msgEn='Twin Envelope: copied a card'}
 else if(id==='reverse-postmark'){s.foePenalty+=1;msg='逆轉郵戳：對手下回合 CPU -1';msgEn='Reverse Postmark: enemy -1 CPU'}
 else if(id==='shield-stamp'){p.shield=(p.shield||0)+3;msg='護盾郵票：護盾 +3';msgEn='Shield Stamp: Shield +3'}
 else if(id==='tailwind-route'){var n=0;p.units.forEach(function(u){if(u.sick){u.sick=false;n++}});
  if(!n)return fail('沒有召喚暈眩的單位','No sick units');
  msg='疾風郵路：'+n+' 個單位可立即攻擊';msgEn='Tailwind Route: units ready'}
 else if(id==='silent-postmark'){if(!e.traps.length)return fail('對手沒有陷阱','No enemy Traps');
  (e.grave=e.grave||[]).push(e.traps.pop());msg='靜默郵戳：移除對手 1 張陷阱';msgEn='Silent Postmark: Trap removed'}
 else if(id==='return-address'){c=highest(p.grave||[]);if(!c)return fail('墓地為空','Graveyard is empty');
  p.grave.splice(p.grave.indexOf(c),1);p.hand.push(c);
  msg='回信地址：取回「'+c.name+'」';msgEn='Return Address: card returned'}
 else if(id==='rift-mailbox'){if(!e.units.length)return fail('沒有敵方單位','No enemy units');
  var u=e.units[Math.floor(Math.random()*e.units.length)];
  u.curHp=(u.curHp!=null?u.curHp:(u.hp||1))-2;
  msg='維度裂縫郵箱：「'+u.name+'」受到 2 傷';msgEn='Rift Mailbox: 2 damage';
  if(u.curHp<=0){e.units.splice(e.units.indexOf(u),1);(e.grave=e.grave||[]).push(u);msg+='，陣亡'}}
 else if(id==='alpha-omega'){if(!(p.hp>0&&p.hp<=15))return fail('主堡生命需 ≤15','Bastion must be ≤15');
  p.shield=(p.shield||0)+5;var dd=draw(2);
  p.units.forEach(function(u){u.tempAtk=(u.tempAtk||0)+1});
  msg='終始郵戳：護盾 +5、抽 '+dd+' 張、全單位攻擊 +1';msgEn='Alpha-Omega Postmark!'}
 else return false;
 p.cpu-=cost;s.used[id]=true;S.totalUsed=(S.totalUsed||0)+1;save();
 if(factionBonus(id)){msg+='；陣營共鳴護盾 +1';msgEn+='; faction resonance Shield +1'}
 gainXp(3);note(msg,msgEn);renderCast();renderTree();
 if(typeof render==='function')render();
 return true}
function fail(zh,e){if(typeof toast==='function')toast(T(zh,e));return false}

/* ---------- UI：技能樹（信使面板）＋小奧義施放（奧義・覺醒面板） ---------- */
var style=document.createElement('style');
style.textContent=
 '.skillTree .branch{border:1px solid #ffffff22;border-radius:12px;padding:8px 10px;margin:8px 0}'+
 '.skillTree .branch.res{border-color:#d4af37;box-shadow:0 0 0 1px #d4af3755 inset}'+
 '.skillTree .node{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-top:1px solid #ffffff14}'+
 '.skillTree .node:first-of-type{border-top:none}'+
 '.skillTree .ic{font-size:18px;min-width:30px;text-align:center}'+
 '.skillTree .grow{flex:1;min-width:0}.skillTree small{opacity:.85;display:block}'+
 '.skillTree .link{text-align:center;opacity:.5;line-height:1;margin:0}'+
 '.skillTree button{white-space:nowrap}'+
 '.skillTree .learned{color:#ffd76a;font-weight:800}'+
 '@media (prefers-reduced-motion:reduce){.skillTree *{transition:none}}';
document.head.appendChild(style);
var treeZone=null,castZone=null;
function ensureZones(){
 var rpg=document.getElementById('panel-rpg');
 if(rpg&&!treeZone){treeZone=document.createElement('div');
  treeZone.className='zone skillTree';treeZone.id='skillTreeZone';
  var sp=rpg.querySelector('.spiritZone');
  if(sp&&sp.nextSibling)rpg.insertBefore(treeZone,sp.nextSibling);
  else if(sp)rpg.appendChild(treeZone);else rpg.insertBefore(treeZone,rpg.firstChild)}
 var arts=document.getElementById('panel-arts');
 if(arts&&!castZone){castZone=document.createElement('div');
  castZone.className='zone skillTree';castZone.id='skillCastZone';arts.appendChild(castZone)}}
function nodeBtn(id){var n=NODE[id],el=n.el;
 if(learned(id))return '<span class="learned">✓ '+T('已習得','Learned')+'</span>';
 var chk=canUnlock(id);
 return '<button data-unlock="'+id+'" '+(chk.ok?'':'disabled')+'>'+
  (chk.reason==='prereq'?T('需前置','Prereq'):n.pointCost+' '+T('技能點','pts'))+'</button>'}
function renderTree(){ensureZones();if(!treeZone)return;
 var sp=spirit(),pts=points(),spentPts=spent();
 treeZone.innerHTML='<h2>🌳 '+T('精靈陣營技能樹・奧義銘文（通用 20＋每陣營 30）','Spirit Faction Skill Tree (20 generic + 30/faction)')+'</h2>'+
 '<div>'+T('精靈 Lv.'+sp.level+'・羈絆 '+sp.bond+'・技能點 '+spentPts+'/'+pts+
  '（可用 '+(pts-spentPts)+'）','Spirit Lv.'+sp.level+' · Skill points '+spentPts+'/'+pts)+'</div>'+
 '<small>'+T('5 陣營分支 × 4 階，前置鏈習得（階 1-2 各 1 點、階 3-4 各 2 點）；技能點＝2＋等級＋羈絆/5（真見透鏡 +1）。'+
  '同陣營分支觸發／施放額外護盾 +1；六式奧義施放觸發奧義共鳴。自動節點＝被動，主動節點＝小奧義（奧義面板施放）。累計施放 '+S.totalUsed+' 次。',
  '5 faction branches × 4 tiers. Points = 2 + level + bond/5. Same-faction resonance: Shield +1.')+'</small>'+
 '<div><label><input type="checkbox" id="stOn" '+(on()?'checked':'')+'> '+
 T('啟用戰局效果（僅我方，雙人建議關閉）','Battle effects on (off for 2P)')+'</label> '+
 '<button id="stRespec">'+T('免費洗點','Free respec')+'</button></div>'+
 BR.map(function(br){var res=br[0]===sp.faction;
  return '<div class="branch'+(res?' res':'')+'"><b>'+esc(br[1])+' '+esc(T(br[2],br[3]))+
   (res?' <span class="learned">✦ '+T('陣營共鳴','Resonance')+'</span>':'')+'</b>'+
   br[4].map(function(id,i){var el=NODE[id].el;
    return (i?'<p class="link">↓</p>':'')+
    '<div class="node"><div class="ic">'+esc(el[1])+'</div><div class="grow"><b>'+
    esc(T(el[2],el[3]))+'</b> <small>'+T('階 '+NODE[id].tier,'Tier '+NODE[id].tier)+'・'+
    (el[4]==='active'?T('小奧義 '+el[5]+' CPU／每局 1 次','Art '+el[5]+' CPU, once/game'):T('被動','Passive'))+
    '・'+esc(T(el[6],el[7]))+'</small></div>'+nodeBtn(id)+'</div>'}).join('')+'</div>'}).join('');
 /* 每陣營 30 節點 */
 var tab=S.factionTab&&FFLAVOR[S.factionTab]?S.factionTab:sp.faction;
 var ftree=FTREES.find(function(x){return x.id===tab});
 treeZone.innerHTML+='<h3 style="margin:14px 0 4px">🌳 '+T('陣營技能樹（每陣營 30 節點）','Faction Trees (30 nodes each)')+'</h3>'+
 '<div>'+T('陣營技能點 '+fSpent()+'/'+fPoints()+'（可用 '+(fPoints()-fSpent())+'）＝3＋2×等級＋羈絆/3＋勝場/5，五陣營共用池；每節點 1 點。僅精靈當前陣營節點於戰局生效。',
  'Faction points '+fSpent()+'/'+fPoints()+'. Only current faction nodes are active in battle.')+
 ' <button id="stRespecF">'+T('陣營樹免費洗點','Faction respec')+'</button></div>'+
 '<div>'+FTREES.map(function(x){return '<button data-ftab="'+x.id+'"'+
   (x.id===tab?' class="learned"':'')+'>'+esc(x.token)+' '+esc(T(x.name,x.en))+
   ' '+(S.unlockedFaction[x.id]||[]).length+'/30'+(x.id===sp.faction?' ✦':'')+'</button>'}).join(' ')+'</div>'+
 ftree.routes.map(function(r){
  return '<div class="branch'+(tab===sp.faction?' res':'')+'"><b>'+esc(ftree.token)+' '+
   esc(T(r.flavor+'・'+r.name,r.flavorEn+' · '+r.en))+'</b>'+
   r.nodes.map(function(n,i){
    return (i?'<p class="link">↓</p>':'')+
    '<div class="node"><div class="ic">'+esc(n.icon)+'</div><div class="grow"><b>'+
    esc(T(n.name,n.en))+'</b> <small>'+T('階 '+n.tier,'Tier '+n.tier)+'・'+
    (n.kind==='active'?T('小奧義 '+n.cost+' CPU／每局 1 次','Art '+n.cost+' CPU, once/game'):T('被動','Passive'))+
    '・'+esc(T(n.text,n.textEn))+'</small></div>'+
    (fLearned(n.id)?'<span class="learned">✓ '+T('已習得','Learned')+'</span>'
     :'<button data-unlock-f="'+n.id+'" '+(canUnlockF(n.id).ok?'':'disabled')+'>'+
      (canUnlockF(n.id).reason==='prereq'?T('需前置','Prereq'):'1 '+T('技能點','pt'))+'</button>')+
    '</div>'}).join('')+'</div>'}).join('');
 treeZone.querySelectorAll('[data-ftab]').forEach(function(b){
  b.onclick=function(){S.factionTab=b.getAttribute('data-ftab');save();renderTree()}});
 treeZone.querySelectorAll('[data-unlock-f]').forEach(function(b){
  b.onclick=function(){unlockF(b.getAttribute('data-unlock-f'))}});
 var rsf=document.getElementById('stRespecF');if(rsf)rsf.onclick=respecF;
 treeZone.querySelectorAll('[data-unlock]').forEach(function(b){
  b.onclick=function(){unlock(b.getAttribute('data-unlock'))}});
 var chk=document.getElementById('stOn');
 if(chk)chk.onchange=function(){S.enabled=chk.checked;save();renderTree();renderCast()};
 var rs=document.getElementById('stRespec');if(rs)rs.onclick=respec}
function renderCast(){ensureZones();if(!castZone)return;
 var s=st(),act=EL.filter(function(x){return x[4]==='active'&&learned(x[0])});
 castZone.innerHTML='<h2>🌳 '+T('奧義銘文（技能樹小奧義）','Skill-Tree Arts')+'</h2>'+
 '<small>'+(s&&s.resonance?T('✦ 奧義共鳴中：小奧義費用 -1。','✦ Resonance: Arts cost -1.'):
  T('施放六式奧義後觸發奧義共鳴：小奧義費用 -1、護盾＋已習得分支持數。習得更多節點：信使面板精靈陣營技能樹。',
    'Cast a Secret Art to trigger resonance: Arts cost -1.'))+'</small>'+
 (act.length?act.map(function(x){var used=s&&s.used[x[0]];
   var cost=Math.max(0,x[5]-(s&&s.resonance?1:0));
   return '<div class="node"><div class="ic">'+esc(x[1])+'</div><div class="grow"><b>'+
    esc(T(x[2],x[3]))+'</b><small>'+esc(T(x[6],x[7]))+'</small></div>'+
    '<button data-cast="'+x[0]+'" '+(used||!on()?'disabled':'')+'>'+
    (used?T('已用','Used'):cost+' CPU')+'</button></div>'}).join('')
  :'<div>'+T('尚未習得主動節點，到「信使」面板精靈陣營技能樹習得。','No active nodes learned yet.')+'</div>');
 var fact=curFactionNodes().map(function(id){return FNODE[id]})
  .filter(function(n){return n&&n.kind==='active'});
 if(fact.length)castZone.innerHTML+='<h3 style="margin:12px 0 4px">🌳 '+
  T('陣營小奧義（'+FFLAVOR[spirit().faction][0]+'）','Faction Arts')+'</h3>'+
  fact.map(function(n){var used=s&&s.used[n.id];
   var cost=Math.max(0,n.cost-(s&&s.resonance?1:0));
   return '<div class="node"><div class="ic">'+esc(n.icon)+'</div><div class="grow"><b>'+
    esc(T(n.name,n.en))+'</b><small>'+esc(T(n.text,n.textEn))+'</small></div>'+
    '<button data-cast-f="'+n.id+'" '+(used||!on()?'disabled':'')+'>'+
    (used?T('已用','Used'):cost+' CPU')+'</button></div>'}).join('');
 castZone.querySelectorAll('[data-cast]').forEach(function(b){
  b.onclick=function(){activate(b.getAttribute('data-cast'))}});
 castZone.querySelectorAll('[data-cast-f]').forEach(function(b){
  b.onclick=function(){activateF(b.getAttribute('data-cast-f'))}})}
function renderPanel(){renderTree();renderCast()}

/* ---------- 掛鉤 ---------- */
if(typeof newGame==='function'){var _ng=newGame;
 newGame=function(){_ng();if(typeof G!=='undefined'&&G){G._el=null;st();applyFactionOpening()}
  renderPanel()}}
if(typeof play==='function'){var _play=play;
 play=function(i){var s=st();var before=(typeof G!=='undefined'&&G)?G.p.units.length:0;
  var handBefore=(typeof G!=='undefined'&&G)?G.p.hand.length:0;
  _play(i);
  if(!s||!on()||typeof G==='undefined'||!G)return;
  if(G.p.hand.length<handBefore||G.p.units.length>before)s.played++;
  if(has('postmark-chain')&&s.played>=3&&!s.chain){s.chain=true;
   factionBonus('postmark-chain');gainXp(1);
   note('郵戳連鎖：抽 '+draw(1)+' 張','Postmark Chain: drew 1')}
  if(has('courier-footprint')&&G.p.units.length>before&&before>=3){var u=G.p.units[G.p.units.length-1];
   u.hp=(u.hp||0)+1;u.curHp=(u.curHp!=null?u.curHp:u.hp)+1;
   factionBonus('courier-footprint');gainXp(1);
   note('信使足跡：「'+u.name+'」生命 +1','Courier Footprint: +1 Health')}
  if(G.p.units.length>before&&!s.firstUnitDone){s.firstUnitDone=true;
   highestPassives().forEach(function(n){if(n.effect==='first-unit-atk'&&on()&&spirit().battleEffects){
    var fu=G.p.units[G.p.units.length-1];fu.atk=(fu.atk||0)+n.value;
    note('陣營技能樹「'+n.name+'」：「'+fu.name+'」攻擊 +'+n.value,'Faction tree: first unit +'+n.value+' Attack')}})}
  s.lastUnits=G.p.units.length;
  if(typeof render==='function')render()}}
if(typeof endTurn==='function'){var _et=endTurn;
 endTurn=function(){var s=st();
  var sealedBefore=(typeof G!=='undefined'&&G)?G.p.hand.filter(function(c){return c.sealed}).length:0;
  var played=s?s.played:0;
  _et();
  if(!s||!on()||typeof G==='undefined'||!G)return;
  var gain=has('seal-echo')?Math.min(3,sealedBefore):0;
  if(gain>0){G.p.shield=(G.p.shield||0)+gain;factionBonus('seal-echo');gainXp(1);
   note('封緘回響：護盾 +'+gain,'Seal Echo: Shield +'+gain)}
  if(has('reverse-postage')&&played===0)s.bonusCpu+=1;
  if(s.foePenalty&&G.e){G.e.cpu=Math.max(0,(G.e.cpu||0)-s.foePenalty);
   note('逆轉郵戳：對手 CPU -'+s.foePenalty,'Reverse Postmark: enemy CPU down');s.foePenalty=0}
  s.played=0;s.chain=false;s.reply=false;
  /* 對手回合結束回到我方時由 render 輪詢 turn 變化觸發 turnStart */
  if(typeof render==='function')render()}}
if(typeof render==='function'){var _render=render;
 render=function(){_render();
  var fac=spirit().faction;
  if(render._fac!==fac){render._fac=fac;renderTree()}
  var s=st();if(!s||!on()||typeof G==='undefined'||!G)return;
  if(has('graveyard-reply')&&G.p.units.length<s.lastUnits&&!s.reply){s.reply=true;
   factionBonus('graveyard-reply');gainXp(1);
   note('墓地回信：抽 '+draw(1)+' 張','Graveyard Reply: drew 1');_render()}
  s.lastUnits=G.p.units.length;
  if((G.turn||1)!==s.lastTurn){s.lastTurn=G.turn||1;turnStart()}}}
if(typeof applyLang==='function'){var _lang=applyLang;
 applyLang=function(){_lang();renderPanel()}}
if(typeof playSecretArt==='function'){var _psa=playSecretArt;
 playSecretArt=function(who){_psa(who);var s=st();
  if((who||'p')!=='p'||!s||s.resonance||!on()||typeof G==='undefined'||!G||!G.p.secretUsed)return;
  s.resonance=true;
  var branches={};S.unlocked.forEach(function(id){branches[NODE[id].branch]=1});
  var sh=Object.keys(branches).length;G.p.shield=(G.p.shield||0)+sh;gainXp(5);
  note('奧義共鳴：小奧義費用 -1，護盾 +'+sh+'（已習得分支持數）',
   'Secret-Art Resonance: Arts cost -1, Shield +'+sh);
  renderCast();if(typeof render==='function')render()}}
renderPanel();
window.OmniElements={list:EL,branches:BR,factionTrees:FTREES,activate:activate,activateF:activateF,
 unlock:unlock,unlockF:unlockF,respec:respec,respecF:respecF,fPoints:fPoints,fSpent:fSpent,fLearned:fLearned,
 points:points,spent:spent,learned:learned,state:function(){return S},
 enabled:on,setEnabled:function(v){S.enabled=!!v;save();renderPanel()}};
})();
