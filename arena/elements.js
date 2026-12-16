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
 ['twin-envelope','📩','雙生信封','Twin Envelope','active',3,'複製最低費手牌','Copy lowest-cost hand card'],
 ['reverse-postmark','🕐','逆轉郵戳','Reverse Postmark','active',2,'對手下回合 CPU -1','Enemy -1 CPU next turn'],
 ['shield-stamp','🛡','護盾郵票','Shield Stamp','active',1,'主堡護盾 +3','Shield +3'],
 ['tailwind-route','🌬','疾風郵路','Tailwind Route','active',1,'全單位解除召喚暈眩','All units lose summoning sickness'],
 ['silent-postmark','🤫','靜默郵戳','Silent Postmark','active',2,'移除對手 1 張陷阱','Remove 1 enemy Trap'],
 ['return-address','📨','回信地址','Return Address','active',2,'墓地最高費卡回手牌','Return highest-cost Graveyard card'],
 ['rift-mailbox','🌌','維度裂縫郵箱','Rift Mailbox','active',3,'隨機敵單位 2 傷','2 damage to a random enemy unit'],
 ['alpha-omega','♾','終始郵戳','Alpha-Omega Postmark','active',5,'主堡 ≤15：護盾 +5、抽 2、全單位攻擊 +1','Bastion ≤15: Shield +5, draw 2, +1 Attack']];
var BR=[['olympus','⚡','奧林匹斯・攻勢','Olympus · Offense',['dimension-drift','courier-footprint','tailwind-route','rift-mailbox'],'相應：全神協同展開＋疾風點殺，補慢速展開'],
 ['asgard','ᚱ','阿斯嘉・守護','Asgard · Guard',['bastion-heartbeat','env-resonance','shield-stamp','silent-postmark'],'相應：鐵壁站場＋守望拆陷阱，補後期續航'],
 ['heliopolis','☀','太陽城・奉獻','Heliopolis · Devotion',['devotion-spark','graveyard-reply','return-address','alpha-omega'],'相應：奉獻審判＋墓地新生，補爆發不足'],
 ['takamagahara','⛩','高天原・封緘','Takamagahara · Seal',['seal-echo','trap-premonition','keyhole','reverse-postmark'],'相應：封緘控費＋陷阱預感，補站場薄弱'],
 ['courier','✉','維度信使・郵務','Dimension Courier · Post',['postmark-chain','reverse-postage','time-mailbox','twin-envelope'],'相應：郵務抽濾＋複製維度，補直接解場']];
var NODE={};BR.forEach(function(br){br[4].forEach(function(id,i){
 var el=EL.find(function(x){return x[0]===id});
 NODE[id]={branch:br[0],tier:i+1,prereq:i?br[4][i-1]:null,pointCost:i<2?1:2,el:el}})});
/* 每陣營 30：3 路線（攻勢/守護/奧義）×10 階（同步 core FACTION_TREES） */
/* 陣營相應／互補：identity 相應核心、weakness 互補短板；同步 core FACTION_TREES */
var FFLAVOR={olympus:{name:'奧林匹斯',en:'Olympus',token:'⚡',routes:['雷霆','榮光','神殿'],routesEn:['Thunder','Glory','Temple'],
  identity:'全神協同・點殺控費',weakness:'展開偏慢',alignment:['core','complement','core'],
  roles:['相應：協同站場後雷霆點殺最高攻敵單位','互補：埃癸斯榮光護盾＋抽牌，撐過展開期','相應：神殿封緘控費＋環境共鳴']},
 asgard:{name:'阿斯嘉',en:'Asgard',token:'ᚱ',routes:['盧恩','霜寒','英靈'],routesEn:['Rune','Frost','Einherjar'],
  identity:'中速壓場・鐵壁站場',weakness:'收尾爆發與手牌續航',alignment:['complement','core','core'],
  roles:['互補：盧恩強化首單位與直傷，補收尾爆發','相應：霜寒開局護盾＋低血回復，鐵壁站場','相應：英靈殿墓地回歸，戰死者再戰']},
 heliopolis:{name:'太陽城',en:'Heliopolis',token:'☀',routes:['日輪','審判','新生'],routesEn:['Sun Disc','Judgment','Rebirth'],
  identity:'冥界審判・拖回合新生',weakness:'直接爆發低',alignment:['complement','core','core'],
  roles:['互補：日輪處決低血敵單位，補直接爆發','相應：審判對陷阱／環境結界護盾並拆陷阱','相應：新生回復＋墓地回歸，拖回合輪替收尾']},
 takamagahara:{name:'高天原',en:'Takamagahara',token:'⛩',routes:['夜櫻','鳥居','霓虹'],routesEn:['Night Sakura','Torii','Neon'],
  identity:'快攻連攜・封印居合',weakness:'站場薄、怕清場',alignment:['core','complement','core'],
  roles:['相應：夜櫻連攜疾風，全單位解除暈眩搶攻','互補：鳥居結界護盾，鋪場越多越穩，補站場','相應：霓虹封緘＋陷阱感應，封印控場']},
 courier:{name:'維度信使',en:'Dimension Courier',token:'✉',routes:['郵路','信物','維度'],routesEn:['Post Road','Token','Dimension'],
  identity:'郵務抽濾・維度複製',weakness:'直接解場與護盾薄',alignment:['complement','complement','core'],
  roles:['互補：郵路直傷同時抽牌，補直接解場','互補：信物護盾＋抽牌，補主堡防護','相應：維度抽濾＋複製，郵務引擎全開']}};
var FROUTES=[['offense','攻勢','Offense'],['guard','守護','Guard'],['arcane','奧義','Arcane']];
var TIERT=['萌芽','修習','銘刻','精進','熟練','專精','大師','宗師','傳承','奧義'];
var TIERTEN=['Spark','Study','Inscription','Advance','Mastery','Expertise','Master','Grandmaster','Legacy','Secret Art'];
var COND={always:['',''],synergy2:['我方單位 ≥2：','2+ friendly units: '],units3:['我方單位 ≥3：','3+ friendly units: '],
 trap:['對手有陷阱：','Enemy has a Trap: '],env:['環境存在：','Environment in play: '],
 grave2:['我方墓地 ≥2：','Your Graveyard 2+: '],handLow:['手牌 ≤4：','Hand 4 or less: '],lowHp:['主堡 ≤15：','Bastion ≤15: ']};
function fEffect(fid,route,tier){var v=Math.ceil(tier/3),act=[3,6,9,10].indexOf(tier)>=0;
 function P(effect,value,condition,extra){return{kind:'passive',effect:effect,value:value,condition:condition||'always',extra:extra||0}}
 function A(effect,value,cost,target,extra){return{kind:'active',effect:effect,value:value,cost:cost,target:target||'random',extra:extra||0}}
 var T={
 olympus:{offense:function(){return act?(tier===10?A('damage-all-seal',3,5,'all',1):A('damage',v+1,v+1,'highest-atk')):(tier%2?P('turn-atk',v,'synergy2'):P('turn-atk',v,'units3'))},
  guard:function(){return act?A('shield-draw',tier===10?6:v+1,tier===10?5:v,'self',tier===10?2:1):(tier%2?P('opening-shield-draw',v,'always',1):P('turn-shield-cond',v,'synergy2'))},
  arcane:function(){return act?(tier===10?A('draw-cpu',3,5,'self',2):A('seal',1,v,'highest-cost')):(tier%2?P('turn-draw-cond',1,'env'):P('turn-shield-cond',v,'env'))}},
 asgard:{offense:function(){return act?(tier===10?A('damage-all-shield',3,5,'all',3):A('damage',v+1,v+1)):(tier%2?P('first-unit-atk',v):P('turn-atk',v,'handLow'))},
  guard:function(){return act?(tier===10?A('shield-heal',6,5,'self',4):A('shield',v+2,v,'self')):(tier%2?P('turn-shield-cond',v,'handLow'):P('turn-heal',v,'lowHp'))},
  arcane:function(){return act?(tier===10?A('return-draw',1,5,'grave',2):A('return-grave',1,v+1,'grave')):(tier%2?P('opening-cpu',Math.min(2,v)):P('turn-heal',v,'grave2'))}},
 heliopolis:{offense:function(){return act?(tier===10?A('damage-all-heal',2,5,'all',2):A('damage',v+1,v+1,'lowest-hp')):(tier%2?P('turn-atk',v,'env'):P('first-unit-hp',v))},
  guard:function(){return act?A('judgment',tier===10?6:v+2,tier===10?5:v,'trap',tier===10?4:0):(tier%2?P('turn-shield-cond',v,'trap'):P('opening-shield',v))},
  arcane:function(){return act?(tier===10?A('return-heal',1,5,'grave',4):A('heal-draw',v+1,v,'self',1)):(tier%2?P('turn-heal',v,'lowHp'):P('opening-cpu',Math.min(2,v)))}},
 takamagahara:{offense:function(){return act?(tier===10?A('damage-all-haste',2,5,'all',1):A('haste',v>=2?1:0,v,'self')):(tier%2?P('turn-atk',v,'units3'):P('first-unit-haste',v))},
  guard:function(){return act?A('shield-atk',tier===10?6:v+1,tier===10?5:v,'self',1):(tier%2?P('first-unit-hp',v):P('turn-shield-cond',v,'units3'))},
  arcane:function(){return act?(tier===10?A('seal-draw',1,5,'highest-cost',2):tier===3?A('foe-cpu',1,2,'enemy'):tier===6?A('seal',1,2,'highest-cost'):A('seal-draw',1,3,'highest-cost',1)):(tier%2?P('opening-cpu-shield',Math.min(2,v),'always',1):P('turn-shield-cond',v,'trap'))}},
 courier:{offense:function(){return act?(tier===10?A('damage-draw-all',2,5,'all',2):A('damage-draw',v,v+1,'random',1)):(tier%2?P('first-unit-atk',v):P('turn-atk',v))},
  guard:function(){return act?(tier===10?A('shield-heal-draw',6,5,'self',1):A('shield-copy',v+1,v,'lowest-cost',1)):(tier%2?P('opening-shield',v):P('turn-heal',v,'lowHp'))},
  arcane:function(){return act?(tier===10?A('copy-draw',1,5,'lowest-cost',2):A('draw',v,v+1,'self')):(tier%2?P('opening-draw',1):P('turn-draw-cond',1,'handLow'))}}};
 var fx=T[fid][route](),cond=COND[fx.condition||'always'],x=fx.value,e=fx.extra;
 var B={'turn-atk':['回合開始隨機我方單位本回合攻擊 +'+x,'Turn start: random friendly unit +'+x+' Attack'],
  'first-unit-atk':['本局首個單位攻擊 +'+x,'First unit +'+x+' Attack'],
  'opening-shield':['開局主堡護盾 +'+x,'Start: Bastion Shield +'+x],
  'turn-heal':['回合開始主堡回復 '+x,'Heal Bastion '+x+' at turn start'],
  'opening-cpu':['首回合 CPU +'+x,'First turn +'+x+' CPU'],
  'turn-shield-cond':['回合開始主堡護盾 +'+x,'+'+x+' Shield at turn start'],
  'turn-draw-cond':['回合開始抽 '+x+' 張','Draw '+x+' at turn start'],
  'first-unit-hp':['本局首個單位生命 +'+x,'First unit +'+x+' Health'],
  'first-unit-haste':['本局首個單位解除召喚暈眩，攻擊 +'+x,'First unit loses summoning sickness, +'+x+' Attack'],
  'opening-shield-draw':['開局主堡護盾 +'+x+'，抽 '+e+' 張','Start: Shield +'+x+', draw '+e],
  'opening-cpu-shield':['首回合 CPU +'+x+'，主堡護盾 +'+e,'First turn +'+x+' CPU, Shield +'+e],
  'opening-draw':['開局抽 '+x+' 張','Start: draw '+x],
  'damage':['對'+(fx.target==='highest-atk'?'攻擊最高':fx.target==='lowest-hp'?'生命最低':'隨機')+'敵方單位造成 '+x+' 點傷害。','Deal '+x+' damage to an enemy unit..'],
  'damage-all':['對所有敵方單位造成 '+x+' 點傷害。','Deal '+x+' damage to all enemy units..'],
  'damage-all-heal':['對所有敵方單位造成 '+x+' 點傷害，主堡回復 '+e+'。','Deal '+x+' to all enemy units, heal '+e+'..'],
  'damage-draw':['對隨機敵方單位造成 '+x+' 點傷害，抽 '+e+' 張。','Deal '+x+' to a random enemy unit, draw '+e+'..'],
  'damage-draw-all':['對所有敵方單位造成 '+x+' 點傷害，抽 '+e+' 張。','Deal '+x+' to all enemy units, draw '+e+'..'],
  'damage-all-seal':['對所有敵方單位造成 '+x+' 點傷害，封緘對手費用最高的手牌。','Deal '+x+' to all, Seal enemy hand card..'],
  'damage-all-shield':['對所有敵方單位造成 '+x+' 點傷害，主堡護盾 +'+e+'。','Deal '+x+' to all, Shield +'+e+'..'],
  'damage-all-haste':['對所有敵方單位造成 '+x+' 點傷害，我方全單位解除暈眩並攻擊 +'+e+'。','Deal '+x+' to all, friendly haste..'],
  'shield':['主堡護盾 +'+x+'。','Bastion Shield +'+x+'..'],
  'shield-heal':['主堡護盾 +'+x+' 並回復 '+e+'。','Shield +'+x+' and heal '+e+'..'],
  'shield-draw':['主堡護盾 +'+x+'，抽 '+e+' 張。','Shield +'+x+', draw '+e+'..'],
  'shield-heal-draw':['主堡護盾 +'+x+'，回復 4，抽 '+e+' 張。','Shield +'+x+', heal 4, draw '+e+'..'],
  'shield-atk':['主堡護盾 +'+x+'，我方全單位本回合攻擊 +'+e+'。','Shield +'+x+', friendly units +'+e+' Attack..'],
  'shield-copy':['主堡護盾 +'+x+'，複製手牌中費用最低的卡。','Shield +'+x+', copy lowest-cost hand card..'],
  'judgment':['移除對手 1 張蓋放陷阱（無陷阱則護盾 +'+x+'）'+(tier===10?'，護盾 +6 並回復 4':'')+'。','Remove 1 enemy Trap (or Shield +'+x+')..'],
  'draw':['抽 '+x+' 張。','Draw '+x+'..'],
  'draw-cpu':['抽 '+x+' 張，本回合 CPU +'+e+'。','Draw '+x+', +'+e+' CPU this turn..'],
  'seal':['封緘對手費用最高的手牌（費用 +2）。','Seal enemy highest-cost hand card..'],
  'seal-draw':['封緘對手費用最高的手牌，抽 '+e+' 張。','Seal enemy highest-cost hand card, draw '+e+'..'],
  'foe-cpu':['對手下回合 CPU -'+x+'。','Enemy -'+x+' CPU next turn..'],
  'haste':['我方全部單位解除召喚暈眩'+(x?'，本回合攻擊 +1':'')+'。','All friendly units lose summoning sickness..'],
  'return-grave':['從我方墓地取回費用最高的卡到手牌。','Return highest-cost Graveyard card..'],
  'return-draw':['從墓地取回費用最高的卡，抽 '+e+' 張。','Return Graveyard card, draw '+e+'..'],
  'return-heal':['從墓地取回費用最高的卡，主堡回復 '+e+'。','Return Graveyard card, heal '+e+'..'],
  'heal-draw':['主堡回復 '+x+'，抽 '+e+' 張。','Heal '+x+', draw '+e+'..'],
  'copy-draw':['複製手牌中費用最低的卡，抽 '+e+' 張。','Copy lowest-cost hand card, draw '+e+'..']};
 var b=B[fx.effect];
 fx.text=cond[0]+b[0]+(fx.kind==='passive'?'（同路線僅最高階生效）':'');
 fx.textEn=cond[1]+b[1]+(fx.kind==='passive'?' (highest tier in route only)':'');
 return fx}

/* 170 節點圖示皆不同：通用 20 各一符號；陣營 150＝15 路線母題 × 階級刻點（1-10）× 陣營色，SVG 內嵌、比例固定 */
var FACTION_COLORS = { olympus:'#facc15', asgard:'#7dd3fc', heliopolis:'#fb923c',
  takamagahara:'#f9a8d4', courier:'#2dd4bf' };
var ROUTE_MOTIF = {
  'olympus-offense':'M13 2 5 13h5l-1 9 8-11h-5z',              /* 雷霆 */
  'olympus-guard':'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z',   /* 埃癸斯盾 */
  'olympus-arcane':'M4 21h16M6 21V10m4 11V10m4 11V10m4 11V10M3 10l9-6 9 6z', /* 神殿柱 */
  'asgard-offense':'M8 3v18M8 6l7-3M8 12l7-3',               /* 盧恩 */
  'asgard-guard':'M12 2v20M4 6l16 12M20 6L4 18M12 2l-3 3m3-3 3 3M12 22l-3-3m3 3 3-3', /* 霜花 */
  'asgard-arcane':'M3 15c6 1 12-3 15-10-1 7-4 12-9 14l6 2-8 1-4-7z', /* 英靈翼 */
  'heliopolis-offense':'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2', /* 日輪 */
  'heliopolis-guard':'M12 3v18M6 21h12M12 6H5m7 0h7M5 6l-2 6a4 4 0 0 0 6 0L7 6M19 6l-2 6a4 4 0 0 0 6 0l-2-6', /* 審判秤 */
  'heliopolis-arcane':'M12 22V12m0 0C12 8 9 5 5 5c0 4 3 7 7 7zm0-3c0-4 3-7 7-7 0 4-3 7-7 7z', /* 新生芽 */
  'takamagahara-offense':'M12 21c-5-3-8-7-8-12 3 1 5 0 6-3 1 2 3 3 5 3-1 4-2 8-3 12z', /* 夜櫻瓣 */
  'takamagahara-guard':'M3 6h18M6 6v15m12-15v15M6 12h12M12 6v6', /* 鳥居 */
  'takamagahara-arcane':'M12 3l6 9-6 9-6-9zM6 12h12',       /* 霓虹菱 */
  'courier-offense':'M5 21c6-4-2-7 4-11 4-3 3-5 6-8M3 21h18', /* 郵路 */
  'courier-guard':'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', /* 信物環 */
  'courier-arcane':'M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 7 7 0 1 1 7 7', /* 維度渦 */
};
function factionNodeIcon(fid, route, tier) {
  var c = FACTION_COLORS[fid] || '#e2e8f0';
  var d = ROUTE_MOTIF[`${fid}-${route}`] || ROUTE_MOTIF['courier-arcane'];
  var pips = Array.from({ length: tier }, (_, i) => {
    const a = Math.PI * (0.15 + 0.7 * (tier === 1 ? 0.5 : i / (tier - 1) * 0.999));
    return `<circle cx="${(12 + 10.2 * Math.cos(a)).toFixed(1)}" cy="${(12 + 10.2 * Math.sin(a)).toFixed(1)}" r="1.15" fill="${c}"/>`;
  }).join('');
  return `<svg viewBox="0 0 24 24" width="26" height="26" role="img" aria-label="${fid} ${route} tier ${tier}">`
    + `<circle cx="12" cy="12" r="11" fill="${c}22" stroke="${c}" stroke-width="${tier >= 9 ? 1.8 : 1.1}"/>`
    + `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" transform="translate(2.4 2.4) scale(0.8)"/>${pips}</svg>`;
}

var FNODE={},FTREES=Object.keys(FFLAVOR).map(function(fid){var f=FFLAVOR[fid];
 return{id:fid,name:f.name,en:f.en,token:f.token,identity:f.identity,weakness:f.weakness,
  routes:FROUTES.map(function(r,ri){
  return{id:r[0],name:r[1],en:r[2],flavor:f.routes[ri],flavorEn:f.routesEn[ri],
   alignment:f.alignment[ri],role:f.roles[ri],
   nodes:Array.from({length:10},function(_,i){var tier=i+1,fx=fEffect(fid,r[0],tier);
    var n={id:fid+'-'+r[0]+'-'+tier,faction:fid,route:r[0],tier:tier,alignment:f.alignment[ri],
     prereq:tier>1?fid+'-'+r[0]+'-'+(tier-1):null,pointCost:1,
     name:f.routes[ri]+TIERT[i],en:f.routesEn[ri]+' '+TIERTEN[i],icon:factionNodeIcon(fid,r[0],tier)};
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
   note('陣營技能樹「'+n.name+'」：首回合 CPU +'+n.value,'Faction tree: +'+n.value+' CPU')}
  else if(n.effect==='opening-shield-draw'){G.p.shield=(G.p.shield||0)+n.value;
   note('陣營技能樹「'+n.name+'」：開局護盾 +'+n.value+'，抽 '+draw(n.extra)+' 張','Faction tree: Shield + draw')}
  else if(n.effect==='opening-cpu-shield'){G.p.cpu+=n.value;G.p.shield=(G.p.shield||0)+n.extra;
   note('陣營技能樹「'+n.name+'」：首回合 CPU +'+n.value+'，護盾 +'+n.extra,'Faction tree: CPU + Shield')}
  else if(n.effect==='opening-draw'){
   note('陣營技能樹「'+n.name+'」：開局抽 '+draw(n.value)+' 張','Faction tree: opening draw')}})}
function condMet(n){var env=G.env||G.environment||(G.p&&G.p.env);
 switch(n.condition||'always'){
  case 'synergy2':return G.p.units.length>=2;
  case 'units3':return G.p.units.length>=3;
  case 'trap':return G.e.traps.length>0;
  case 'env':return !!env;
  case 'grave2':return (G.p.grave||[]).length>=2;
  case 'handLow':return G.p.hand.length<=4;
  case 'lowHp':return G.p.hp>0&&G.p.hp<=15;
  default:return true}}
function applyFactionTurnStart(){if(!on()||!spirit().battleEffects||typeof G==='undefined'||!G)return;
 highestPassives().forEach(function(n){if(!condMet(n))return;
  if(n.effect==='turn-atk'&&G.p.units.length){
   var u=G.p.units[Math.floor(Math.random()*G.p.units.length)];
   u.tempAtk=(u.tempAtk||0)+n.value;gainXp(1);
   note('陣營技能樹「'+n.name+'」：「'+u.name+'」攻擊 +'+n.value,'Faction tree: +'+n.value+' Attack')}
  else if(n.effect==='turn-heal'){G.p.hp+=n.value;gainXp(1);
   note('陣營技能樹「'+n.name+'」：主堡回復 '+n.value,'Faction tree: heal '+n.value)}
  else if(n.effect==='turn-shield-cond'){
   G.p.shield=(G.p.shield||0)+n.value;gainXp(1);
   note('陣營技能樹「'+n.name+'」：護盾 +'+n.value,'Faction tree: Shield +'+n.value)}
  else if(n.effect==='turn-draw-cond'){gainXp(1);
   note('陣營技能樹「'+n.name+'」：抽 '+draw(n.value)+' 張','Faction tree: drew '+n.value)}})}
function activateF(id){var s=st(),n=FNODE[id];
 if(!s||!n||n.kind!=='active')return false;
 if(!on()||!spirit().battleEffects){if(typeof toast==='function')toast(T('技能樹戰局效果已關閉','Skill tree battle effects are off'));return false}
 if(n.faction!==spirit().faction){if(typeof toast==='function')toast(T('僅精靈當前陣營節點可施放','Only current faction nodes can be cast'));return false}
 if(!fLearned(id)){if(typeof toast==='function')toast(T('尚未習得：到「信使」面板陣營技能樹習得','Not learned yet'));return false}
 if(s.used[id]){if(typeof toast==='function')toast(T('本局已使用','Already used this game'));return false}
 var cost=Math.max(0,n.cost-(s.resonance?1:0));
 if(G.p.cpu<cost){if(typeof toast==='function')toast(T('CPU 不足（需 '+cost+'，目前 '+G.p.cpu+'）','Not enough CPU'));return false}
 var p=G.p,e=G.e,msg=null,msgEn=n.en;
 function hurt(u,dmg){u.curHp=(u.curHp!=null?u.curHp:(u.hp||1))-dmg;
  var m='「'+u.name+'」受到 '+dmg+' 點傷害';
  if(u.curHp<=0){e.units.splice(e.units.indexOf(u),1);(e.grave=e.grave||[]).push(u);m+='，陣亡'}return m}
 function pick(){if(n.target==='highest-atk')return e.units.reduce(function(a,u){return!a||(u.atk||0)>(a.atk||0)?u:a},null);
  if(n.target==='lowest-hp')return e.units.reduce(function(a,u){return!a||(u.curHp!=null?u.curHp:(u.hp||1))<(a.curHp!=null?a.curHp:(a.hp||1))?u:a},null);
  return e.units[Math.floor(Math.random()*e.units.length)]}
 function hurtAll(dmg){var dead=[];
  e.units.slice().forEach(function(u){u.curHp=(u.curHp!=null?u.curHp:(u.hp||1))-dmg;
   if(u.curHp<=0)dead.push(u)});
  e.units=e.units.filter(function(u){return u.curHp>0});
  dead.forEach(function(u){(e.grave=e.grave||[]).push(u)});
  return '所有敵方單位受到 '+dmg+' 點傷害'+(dead.length?'，'+dead.length+' 個陣亡':'')}
 function retGrave(){var c=highest(p.grave||[]);if(!c)return null;
  p.grave.splice(p.grave.indexOf(c),1);p.hand.push(c);return '取回「'+c.name+'」到手牌'}
 var c2;
 if(n.effect==='damage'||n.effect==='damage-draw'){
  if(!e.units.length)return fail('沒有敵方單位','No enemy units');
  msg=hurt(pick(),n.value);
  if(n.effect==='damage-draw')msg+='，抽 '+draw(n.extra)+' 張'}
 else if(n.effect==='damage-all'||n.effect==='damage-all-heal'||n.effect==='damage-draw-all'||n.effect==='damage-all-seal'||n.effect==='damage-all-shield'||n.effect==='damage-all-haste'){
  if(!e.units.length)return fail('沒有敵方單位','No enemy units');
  msg=hurtAll(n.value);
  if(n.effect==='damage-all-heal'){p.hp+=n.extra;msg+='，主堡回復 '+n.extra}
  if(n.effect==='damage-draw-all')msg+='，抽 '+draw(n.extra)+' 張';
  if(n.effect==='damage-all-seal'){c2=highest(e.hand);
   if(c2){c2.sealed=true;msg+='，封緘對手 1 張手牌'}}
  if(n.effect==='damage-all-shield'){p.shield=(p.shield||0)+n.extra;msg+='，護盾 +'+n.extra}
  if(n.effect==='damage-all-haste'){p.units.forEach(function(u){u.sick=false;
   u.tempAtk=(u.tempAtk||0)+n.extra});msg+='，全單位疾風攻擊 +1'}}
 else if(n.effect==='shield'){p.shield=(p.shield||0)+n.value;msg='主堡護盾 +'+n.value}
 else if(n.effect==='shield-heal'){p.shield=(p.shield||0)+n.value;p.hp+=n.extra;
  msg='主堡護盾 +'+n.value+'，回復 '+n.extra}
 else if(n.effect==='shield-draw'){p.shield=(p.shield||0)+n.value;
  msg='主堡護盾 +'+n.value+'，抽 '+draw(n.extra)+' 張'}
 else if(n.effect==='shield-heal-draw'){p.shield=(p.shield||0)+n.value;p.hp+=4;
  msg='主堡護盾 +'+n.value+'，回復 4，抽 '+draw(n.extra)+' 張'}
 else if(n.effect==='shield-atk'){p.shield=(p.shield||0)+n.value;
  p.units.forEach(function(u){u.tempAtk=(u.tempAtk||0)+n.extra});
  msg='主堡護盾 +'+n.value+'，全單位攻擊 +'+n.extra}
 else if(n.effect==='shield-copy'){c2=lowest(p.hand);p.shield=(p.shield||0)+n.value;
  msg='主堡護盾 +'+n.value+(c2?'，複製「'+c2.name+'」':'');
  if(c2)p.hand.push(Object.assign({},c2))}
 else if(n.effect==='judgment'){
  if(e.traps.length){(e.grave=e.grave||[]).push(e.traps.pop());msg='審判：移除對手 1 張陷阱'}
  else{p.shield=(p.shield||0)+n.value;msg='審判：護盾 +'+n.value}
  if(n.tier===10){p.shield=(p.shield||0)+6;p.hp+=n.extra;msg+='，護盾 +6，回復 4'}}
 else if(n.effect==='draw'){msg='抽 '+draw(n.value)+' 張'}
 else if(n.effect==='draw-cpu'){msg='抽 '+draw(n.value)+' 張，CPU +'+n.extra;p.cpu+=n.extra}
 else if(n.effect==='seal'||n.effect==='seal-draw'){c2=highest(e.hand);
  if(!c2)return fail('對手手牌為空','Enemy hand is empty');
  c2.sealed=true;msg='對手 1 張手牌被封緘';
  if(n.effect==='seal-draw')msg+='，抽 '+draw(n.extra)+' 張'}
 else if(n.effect==='foe-cpu'){s.foePenalty+=n.value;msg='對手下回合 CPU -'+n.value}
 else if(n.effect==='haste'){if(!p.units.length)return fail('沒有我方單位','No friendly units');
  var cnt=0;p.units.forEach(function(u){if(u.sick){u.sick=false;cnt++}
   if(n.value)u.tempAtk=(u.tempAtk||0)+n.value});
  if(!cnt&&!n.value)return fail('沒有召喚暈眩的單位','No sick units');
  msg=cnt+' 個單位解除召喚暈眩'+(n.value?'，全單位攻擊 +1':'')}
 else if(n.effect==='return-grave'||n.effect==='return-draw'||n.effect==='return-heal'){
  msg=retGrave();if(!msg)return fail('墓地為空','Graveyard is empty');
  if(n.effect==='return-draw')msg+='，抽 '+draw(n.extra)+' 張';
  if(n.effect==='return-heal'){p.hp+=n.extra;msg+='，主堡回復 '+n.extra}}
 else if(n.effect==='heal-draw'){p.hp+=n.value;msg='主堡回復 '+n.value+'，抽 '+draw(n.extra)+' 張'}
 else if(n.effect==='copy-draw'){c2=lowest(p.hand);
  if(!c2)return fail('手牌為空','Hand is empty');
  p.hand.push(Object.assign({},c2));msg='複製「'+c2.name+'」，抽 '+draw(n.extra)+' 張'}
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
 '.skillTree{padding-right:64px;padding-bottom:76px}'+'.skillTree .node{display:flex;gap:8px;align-items:flex-start;padding:4px 0;border-top:1px solid #ffffff14}'+
 '.skillTree .node:first-of-type{border-top:none}'+
 '.skillTree .ic{font-size:18px;flex:0 0 32px;width:32px;overflow:hidden;text-align:center;line-height:1}'+
 '.skillTree .ic svg{display:block;margin:0 auto}'+'.skillTree button{background:#1d4ed8;color:#fff}'+'.skillTree button:disabled{background:#475569!important;color:#f8fafc!important;opacity:1!important;filter:none!important}'+
 '.skillTree .grow{flex:1;min-width:0}.skillTree small{opacity:.85;display:block}'+
 '.skillTree .link{text-align:center;opacity:.5;line-height:1;margin:-2px 0;font-size:11px}'+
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
   '<small>'+esc(br[5]||'')+'</small>'+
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
 '<div><b>'+esc(ftree.token)+' '+esc(T(ftree.name,ftree.en))+'</b> <small>'+
 esc(T('相應核心：'+ftree.identity+'｜互補短板：'+ftree.weakness,
  'Core: '+ftree.identity+' | Complement: '+ftree.weakness))+'</small></div>'+
 ftree.routes.map(function(r){
  return '<div class="branch'+(tab===sp.faction?' res':'')+'"><b>'+esc(ftree.token)+' '+
   esc(T(r.flavor+'・'+r.name,r.flavorEn+' · '+r.en))+'</b> '+
   '<span class="learned">'+T(r.alignment==='core'?'✦ 相應核心':'◐ 互補短板',
    r.alignment==='core'?'✦ Core':'◐ Complement')+'</span>'+
   '<small>'+esc(r.role)+'</small>'+
   r.nodes.map(function(n,i){
    return (i?'<p class="link">↓</p>':'')+
    '<div class="node"><div class="ic">'+n.icon+'</div><div class="grow"><b>'+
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
  T('陣營小奧義（'+FFLAVOR[spirit().faction].name+'）','Faction Arts')+'</h3>'+
  fact.map(function(n){var used=s&&s.used[n.id];
   var cost=Math.max(0,n.cost-(s&&s.resonance?1:0));
   return '<div class="node"><div class="ic">'+n.icon+'</div><div class="grow"><b>'+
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
   highestPassives().forEach(function(n){if(!on()||!spirit().battleEffects)return;
    var fu=G.p.units[G.p.units.length-1];
    if(n.effect==='first-unit-atk'){fu.atk=(fu.atk||0)+n.value;
     note('陣營技能樹「'+n.name+'」：「'+fu.name+'」攻擊 +'+n.value,'Faction tree: first unit Attack')}
    else if(n.effect==='first-unit-hp'){fu.hp=(fu.hp||0)+n.value;
     fu.curHp=(fu.curHp!=null?fu.curHp:fu.hp)+n.value;
     note('陣營技能樹「'+n.name+'」：「'+fu.name+'」生命 +'+n.value,'Faction tree: first unit Health')}
    else if(n.effect==='first-unit-haste'){fu.sick=false;fu.atk=(fu.atk||0)+n.value;
     note('陣營技能樹「'+n.name+'」：「'+fu.name+'」疾風攻擊 +'+n.value,'Faction tree: first unit haste')}})}
  s.lastUnits=G.p.units.length;
  if(typeof render==='function')render()}}
if(typeof endTurn==='function'){var _et=endTurn;
 endTurn=async function(){var s=st();
  var sealedBefore=(typeof G!=='undefined'&&G)?G.p.hand.filter(function(c){return c.sealed}).length:0;
  var played=s?s.played:0;
  await _et();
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
