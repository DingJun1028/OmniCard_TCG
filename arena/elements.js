/* 二十種獨創元素 Omni Elements — 競技場內嵌版（核心邏輯同步 src/elements/omni-elements.mjs，規格 docs/OMNI-ELEMENTS.md）
   信使郵務 × 封緘 × 維度 × 主堡 × 奉獻。自動元素每回合至多 1 次；主動元素每局 1 次付 CPU。
   僅我方（單人／本地），左下 ✦ 面板可整體關閉（雙人對戰建議關閉）。存檔 omnicard.elements.v1。 */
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
var S={version:1,enabled:true,totalUsed:0};
try{var d=JSON.parse(localStorage.getItem(KEY));if(d&&d.version===1)S=Object.assign(S,d)}catch(e){}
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
 if(!G._el)G._el={played:0,chain:false,reply:false,used:{},bonusCpu:0,foePenalty:0,
  lastTurn:G.turn||1,lastUnits:G.p.units.length,turnStartDone:false};
 return G._el}
function turnStart(){var s=st();if(!s||!on())return;
 s.played=0;s.chain=false;s.reply=false;
 if(s.bonusCpu){G.p.cpu+=s.bonusCpu;note('逆郵資：本回合 CPU +'+s.bonusCpu,'Reverse Postage: +'+s.bonusCpu+' CPU');s.bonusCpu=0}
 if(G.p.units.length){var u=G.p.units[Math.floor(Math.random()*G.p.units.length)];
  u.tempAtk=(u.tempAtk||0)+1;note('維度漂移：「'+u.name+'」本回合攻擊 +1','Dimension Drift: a unit +1 Attack')}
 if(G.p.hp>0&&G.p.hp<=10){G.p.hp+=1;note('主堡心跳：主堡回復 1（'+G.p.hp+'）','Bastion Heartbeat: heal 1')}
 var env=G.env||G.environment||(G.p&&G.p.env);
 if(env){G.p.shield=(G.p.shield||0)+1;note('環境共鳴：護盾 +1','Environment Resonance: Shield +1')}
 if(G.e.traps.length){G.p.shield=(G.p.shield||0)+1;
  note('陷阱預感：對手有 '+G.e.traps.length+' 張陷阱，護盾 +1','Trap Premonition: '+G.e.traps.length+' enemy Trap(s), Shield +1')}
 if(typeof render==='function')render()}

/* 主動元素（同步 core applyActive） */
function activate(id){var s=st();var el=EL.find(function(x){return x[0]===id});
 if(!s||!el||el[4]!=='active')return false;
 if(!on()){if(typeof toast==='function')toast(T('獨創元素已關閉','Omni Elements are off'));return false}
 if(s.used[id]){if(typeof toast==='function')toast(T('本局已使用','Already used this game'));return false}
 if(G.p.cpu<el[5]){if(typeof toast==='function')toast(T('CPU 不足（需 '+el[5]+'，目前 '+G.p.cpu+'）','Not enough CPU'));return false}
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
 p.cpu-=el[5];s.used[id]=true;S.totalUsed=(S.totalUsed||0)+1;save();
 note(msg,msgEn);renderPanel();
 if(typeof render==='function')render();
 return true}
function fail(zh,e){if(typeof toast==='function')toast(T(zh,e));return false}

/* ---------- UI：左下 ✦ 按鈕＋面板（避開右下精靈與手牌） ---------- */
var style=document.createElement('style');
style.textContent=
 '#elBtn{position:fixed;left:10px;bottom:64px;z-index:55;width:48px;height:48px;aspect-ratio:1/1;border-radius:50%;'+
 'border:2px solid #d4af37;background:radial-gradient(circle at 35% 30%,#ffffff33,transparent 55%),#1a1430;'+
 'color:#d4af37;font-size:22px;line-height:1;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.55);padding:0}'+
 '#elPanel{position:fixed;left:10px;bottom:120px;z-index:56;width:min(94vw,360px);max-height:66vh;overflow:auto;'+
 'box-sizing:border-box;background:#0d122b;border:1.5px solid #d4af37;border-radius:16px;padding:12px 14px;'+
 'color:#e8ecff;font-size:13px;line-height:1.5;box-shadow:0 10px 32px rgba(0,0,0,.6);display:none}'+
 '#elPanel.open{display:block}#elPanel h3{margin:0 0 4px;color:#d4af37;font-size:15px}'+
 '#elPanel .row{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-top:1px solid #ffffff14}'+
 '#elPanel .ic{font-size:18px;min-width:30px;text-align:center}'+
 '#elPanel .grow{flex:1;min-width:0}#elPanel small{opacity:.8;display:block}'+
 '#elPanel button{white-space:nowrap}'+
 '@media (prefers-reduced-motion:reduce){#elBtn,#elPanel{transition:none}}';
document.head.appendChild(style);
var btn=document.createElement('button');btn.id='elBtn';btn.type='button';btn.textContent='✦';
btn.setAttribute('aria-label','二十種獨創元素');
var panel=document.createElement('div');panel.id='elPanel';panel.setAttribute('role','dialog');
panel.setAttribute('aria-label','二十種獨創元素');
document.body.appendChild(btn);document.body.appendChild(panel);
function renderPanel(){var s=st();
 panel.innerHTML='<h3>✦ '+T('二十種獨創元素','20 Omni Elements')+'</h3>'+
 '<div><label><input type="checkbox" id="elOn" '+(on()?'checked':'')+'> '+
 T('啟用（僅我方，雙人建議關閉）','Enabled (you only; off for 2P)')+'</label> '+
 '<button id="elClose">'+T('關閉','Close')+'</button></div>'+
 '<small>'+T('自動元素每回合至多 1 次；主動元素每局 1 次付 CPU。累計使用 '+S.totalUsed+' 次。',
  'Auto: once/turn. Active: once/game, pay CPU.')+'</small>'+
 EL.map(function(x){var used=s&&s.used[x[0]];
  return '<div class="row"><div class="ic">'+esc(x[1])+'</div><div class="grow"><b>'+
   esc(T(x[2],x[3]))+'</b> <small>'+esc(T(x[6],x[7]))+'</small></div>'+
   (x[4]==='active'
     ? '<button data-el="'+x[0]+'" '+(used||!on()?'disabled':'')+'>'+
       (used?T('已用','Used'):x[5]+' CPU')+'</button>'
     : '<small>'+T('自動','Auto')+'</small>')+'</div>'}).join('');
 panel.querySelectorAll('[data-el]').forEach(function(b){
  b.onclick=function(){activate(b.getAttribute('data-el'))}});
 var chk=document.getElementById('elOn');
 if(chk)chk.onchange=function(){S.enabled=chk.checked;save();renderPanel()};
 var _c=document.getElementById('elClose');if(_c)_c.onclick=function(){panel.classList.remove('open')}}
btn.onclick=function(){var open=panel.classList.toggle('open');if(open)renderPanel()};

/* ---------- 掛鉤 ---------- */
if(typeof newGame==='function'){var _ng=newGame;
 newGame=function(){_ng();if(typeof G!=='undefined'&&G){G._el=null;st()}
  if(panel.classList.contains('open'))renderPanel()}}
if(typeof play==='function'){var _play=play;
 play=function(i){var s=st();var before=(typeof G!=='undefined'&&G)?G.p.units.length:0;
  var handBefore=(typeof G!=='undefined'&&G)?G.p.hand.length:0;
  _play(i);
  if(!s||!on()||typeof G==='undefined'||!G)return;
  if(G.p.hand.length<handBefore||G.p.units.length>before)s.played++;
  if(s.played>=3&&!s.chain){s.chain=true;
   note('郵戳連鎖：抽 '+draw(1)+' 張','Postmark Chain: drew 1')}
  if(G.p.units.length>before&&before>=3){var u=G.p.units[G.p.units.length-1];
   u.hp=(u.hp||0)+1;u.curHp=(u.curHp!=null?u.curHp:u.hp)+1;
   note('信使足跡：「'+u.name+'」生命 +1','Courier Footprint: +1 Health')}
  s.lastUnits=G.p.units.length;
  if(typeof render==='function')render()}}
if(typeof endTurn==='function'){var _et=endTurn;
 endTurn=function(){var s=st();
  var sealedBefore=(typeof G!=='undefined'&&G)?G.p.hand.filter(function(c){return c.sealed}).length:0;
  var played=s?s.played:0;
  _et();
  if(!s||!on()||typeof G==='undefined'||!G)return;
  var gain=Math.min(3,sealedBefore);
  if(gain>0){G.p.shield=(G.p.shield||0)+gain;
   note('封緘回響：護盾 +'+gain,'Seal Echo: Shield +'+gain)}
  if(played===0)s.bonusCpu+=1;
  if(s.foePenalty&&G.e){G.e.cpu=Math.max(0,(G.e.cpu||0)-s.foePenalty);
   note('逆轉郵戳：對手 CPU -'+s.foePenalty,'Reverse Postmark: enemy CPU down');s.foePenalty=0}
  s.played=0;s.chain=false;s.reply=false;
  /* 對手回合結束回到我方時由 render 輪詢 turn 變化觸發 turnStart */
  if(typeof render==='function')render()}}
if(typeof render==='function'){var _render=render;
 render=function(){_render();var s=st();if(!s||!on()||typeof G==='undefined'||!G)return;
  if(G.p.units.length<s.lastUnits&&!s.reply){s.reply=true;
   note('墓地回信：抽 '+draw(1)+' 張','Graveyard Reply: drew 1');_render()}
  s.lastUnits=G.p.units.length;
  if((G.turn||1)!==s.lastTurn){s.lastTurn=G.turn||1;turnStart()}}}
if(typeof applyLang==='function'){var _lang=applyLang;
 applyLang=function(){_lang();if(panel.classList.contains('open'))renderPanel()}}
window.OmniElements={list:EL,activate:activate,state:function(){return S},
 enabled:on,setEnabled:function(v){S.enabled=!!v;save();renderPanel()}};
})();
