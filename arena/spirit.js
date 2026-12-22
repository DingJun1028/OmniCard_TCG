/* 萬能精靈 Omni Spirit — 嚮導 AI（同步 src/spirit/omni-spirit.mjs；docs/OMNI-SPIRIT.md）存檔 omnicard.spirit.v1；形象圖懶載入等比例不變形。 */
(function(){
'use strict';
var KEY='omnicard.spirit.v1';
function slots(){return level(S.xp).level>=8?3:2} /* 強化：Lv.8 起裝備欄 3 件 */
var FACTIONS=[
 {id:'olympus',name:'奧林匹斯',en:'Olympus',token:'⚡',tokenName:'雷霆橄欖枝',color:'#d4af37',color2:'#1e3a8a',style:'白金神殿・雷霆與榮光',perk:{kind:'shield',amount:1},perkText:'開局主堡護盾 +1',perkEn:'Start: Bastion Shield +1'},
 {id:'asgard',name:'阿斯嘉',en:'Asgard',token:'ᚱ',tokenName:'盧恩霜紋',color:'#7dd3fc',color2:'#0f2a43',style:'霜藍英靈殿・盧恩與寒鐵',perk:{kind:'firstUnitHp',amount:1},perkText:'本局首個單位生命 +1',perkEn:'First unit +1 Health'},
 {id:'heliopolis',name:'太陽城',en:'Heliopolis',token:'☀',tokenName:'日輪金環',color:'#f59e0b',color2:'#451a03',style:'金橙日輪・審判與新生',perk:{kind:'heal',amount:2},perkText:'主堡生命首次降至 15 以下時回復 2（每局一次）',perkEn:'Heal 2 first time Bastion ≤15'},
 {id:'takamagahara',name:'高天原',en:'Takamagahara',token:'⛩',tokenName:'鳥居櫻紋',color:'#f9a8d4',color2:'#3b1030',style:'櫻粉霓虹・鳥居與夜櫻',perk:{kind:'cpu',amount:1},perkText:'首回合 CPU +1',perkEn:'First turn CPU +1'},
 {id:'courier',name:'維度信使',en:'Dimension Courier',token:'✉',tokenName:'信使紋',color:'#2dd4bf',color2:'#042f2e',style:'深青信使紋・維度之間',perk:{kind:'draw',amount:1},perkText:'開局多抽 1 張（手牌 6）',perkEn:'Draw 1 extra card at start'}];
var EQUIP=[
 {id:'truth-lens',name:'真見透鏡',en:'Truth Lens',icon:'◎',lv:1,kind:'insight',text:'提示升級：陷阱／嘲諷警示（智慧 +1 階）；技能樹 +1 技能點',textEn:'Hints +1 intel tier; +1 skill point'},
 {id:'overclock-core',name:'超頻核心',en:'Overclock Core',icon:'⬢',lv:2,kind:'cpu',amount:1,text:'首回合 CPU +1',textEn:'First turn CPU +1'},
 {id:'aegis-charm',name:'護盾信符',en:'Aegis Charm',icon:'⬣',lv:3,kind:'shield',amount:3,text:'開局主堡護盾 +3',textEn:'Start: Bastion Shield +3'},
 {id:'wing-boots',name:'疾行翼靴',en:'Wing Boots',icon:'🪽',lv:4,kind:'firstUnitHaste',text:'本局首個單位獲得速攻',textEn:'First unit gains Haste'},
 {id:'seal-breaker',name:'破封鑰',en:'Seal Breaker',icon:'🔑',lv:5,kind:'unseal',text:'每局一次：解除手牌 1 張封緘',textEn:'Once per game: unseal 1 hand card'},
 {id:'bastion-heart',name:'主堡之心',en:'Bastion Heart',icon:'♥',lv:6,kind:'heal',amount:4,threshold:10,text:'主堡生命首次降至 10 以下時回復 4（每局一次）',textEn:'Heal 4 first time Bastion ≤10'}];
var TIERS=[{tier:1,name:'初醒',en:'Awakening',lv:1,games:0},{tier:2,name:'明辨',en:'Discernment',lv:3,games:3},
 {tier:3,name:'謀略',en:'Strategy',lv:5,games:10},{tier:4,name:'全知',en:'Omniscience',lv:8,games:25}];
var GLOSS={'速攻':['打出當回合即可攻擊。','Can attack the turn it is played.'],
 '先攻':['攻擊時先造成傷害；擊殺對方則不受反擊。','Deals damage first; no counter if it kills.'],
 '貫穿':['多餘傷害穿透至主堡。','Excess damage carries to the Bastion.'],
 '帷幕':['不可被指定為攻擊／效果目標（依卡面）。','Cannot be targeted (per card text).'],
 '嘲諷':['敵方單位必須先攻擊嘲諷單位。','Enemy units must attack Taunt first.'],
 '飛行':['只能被飛行或遠程阻擋／攻擊（依卡面）。','Only blocked by Flying/ranged (per text).'],
 '滯空':['停留空中，飛行系規則（依卡面）。','Airborne; flying-family rules.'],
 '敏捷':['可額外行動／攻擊（依卡面）。','Extra action/attack (per text).'],
 '封緘':['Seal：被封緘的牌費用 +2（或依卡面延遲）。','Seal: sealed card costs +2.'],
 '覺醒':['本體在場＋付費姿態切換，保留已受傷害。','Base in play + pay; damage taken is kept.'],
 '奧義':['六式奧義獨立牌組，每副 1 張，施放後移出對局。','Secret Art: separate deck, removed after casting.'],
 '護盾':['主堡護盾先吸收普通傷害；真實傷害無視護盾。','Shield absorbs normal damage; true damage ignores it.'],
 '真實傷害':['無視護盾直接扣主堡生命。','Ignores Shield, hits Bastion directly.'],
 '奉獻':['Devotion：奉獻換取效果（母牌 [-X] 奉獻換取神器）。','Devotion: devote to gain an effect.'],
 'JunAiKey':['不可被攻擊指定；以忠誠值施放能力。','Cannot be attacked; uses Loyalty.'],
 '主堡':['Core Bastion：生命歸零即敗；空抽亦敗。','Bastion at 0 Health loses; empty draw loses.'],
 'CPU':['每回合運算點，上限成長至 10；出牌付費。','Per-turn compute, grows to 10.'],
 '陷阱':['蓋放於陷阱區，條件達成自動觸發。','Set face-down; triggers automatically.'],
 '環境':['全場共用 1 張，新環境取代舊環境進墓地。','Shared; new Environment replaces old.']};
var TUT=[
 ['我是萬能精靈，你的嚮導。點我隨時取得出牌提示；我會隨你的進度變聰明，也能養成、選陣營、裝備能力。','I am the Omni Spirit, your guide. Tap me for hints; I grow smarter as you progress.'],
 ['上方是對手主堡，下方是我方主堡。主堡生命歸零即分勝負；護盾會先吸收普通傷害。','Enemy Bastion on top, yours below. Shield absorbs normal damage first.'],
 ['CPU 是每回合的費用，上限逐回合成長。點手牌即可打出（費用不足會有非彈窗提示）。','CPU is per-turn cost, growing each turn. Tap a hand card to play it.'],
 ['選我方單位，再點敵方單位或「攻擊主堡」。速攻可立即攻擊；嘲諷必須先打。','Select your unit, then tap an enemy or Attack Bastion. Taunt first.'],
 ['陷阱蓋放後自動觸發；環境全場共用 1 張；奧義與覺醒在下方「奧義・覺醒」面板。','Traps trigger automatically; Environment is shared; Arts/Awakening in their panel.'],
 ['沒事可做時按「結束回合」。到「信使」面板可選我的陣營、裝備能力並養成我。祝首勝！','End turn when done. Choose my faction and equipment in the Courier panel. Good luck!']];
function spiritNew(){return{version:1,xp:0,faction:'courier',equipped:[],tutorialDone:false,hintsUsed:0,games:0,wins:0,bond:0,battleEffects:true}}
var S=spiritNew();
try{var d=JSON.parse(localStorage.getItem(KEY));if(d&&d.version===1)S=Object.assign(spiritNew(),d)}catch(e){}
function save(){S.updatedAt=new Date().toISOString();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function level(xp){var lv=1,rest=Math.max(0,xp|0);while(rest>=80*lv){rest-=80*lv;lv++}return{level:lv,into:rest,need:80*lv}}
function faction(){return FACTIONS.find(function(f){return f.id===S.faction})||FACTIONS[4]}
function tier(){var lv=level(S.xp).level,t=TIERS[0];
 TIERS.forEach(function(x){if(lv>=x.lv&&(S.games||0)>=x.games)t=x});
 var bonus=(S.equipped||[]).indexOf('truth-lens')>=0?1:0;
 return TIERS[Math.min(TIERS.length-1,TIERS.indexOf(t)+bonus)]}
function en(){return typeof LANG!=='undefined'&&LANG==='en'}
function T(zh,e){return en()?e:zh}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function gainXp(n){var b=level(S.xp).level;S.xp=Math.max(0,(S.xp|0)+n);var a=level(S.xp).level;
 if(a>b&&typeof toast==='function')toast(T('✨ 萬能精靈升至 Lv.'+a+'，智慧階級：'+tier().name,'✨ Omni Spirit Lv.'+a+', intel: '+tier().en));
 save();renderPanel();return a>b}

/* ---------- 戰局效果 ---------- */
function openingEffects(){var out={shield:0,cpu:0,draw:0,firstUnitHp:0,firstUnitHaste:false,unseal:false,heals:[]};
 if(S.battleEffects===false)return out;
 function apply(kind,amount,threshold){
  if(kind==='shield')out.shield+=amount||0;else if(kind==='cpu')out.cpu+=amount||0;
  else if(kind==='draw')out.draw+=amount||0;else if(kind==='firstUnitHp')out.firstUnitHp+=amount||0;
  else if(kind==='firstUnitHaste')out.firstUnitHaste=true;else if(kind==='unseal')out.unseal=true;
  else if(kind==='heal')out.heals.push({amount:amount||0,threshold:threshold==null?15:threshold})}
 var f=faction();apply(f.perk.kind,f.perk.amount,f.perk.kind==='heal'?15:undefined);
 (S.equipped||[]).forEach(function(id){var e=EQUIP.find(function(x){return x.id===id});
  if(e&&level(S.xp).level>=e.lv)apply(e.kind,e.amount,e.threshold)});
 return out}
function applyOpening(){if(typeof G==='undefined'||!G||G._spiritApplied)return;G._spiritApplied=true;
 var fx=openingEffects();G._spiritFx=fx;var notes=[],notesEn=[];
 if(fx.shield){G.p.shield=(G.p.shield||0)+fx.shield;notes.push('護盾 +'+fx.shield);notesEn.push('Shield +'+fx.shield)}
 if(fx.cpu){G.p.cpu+=fx.cpu;notes.push('首回合 CPU +'+fx.cpu);notesEn.push('first-turn CPU +'+fx.cpu)}
 for(var i=0;i<fx.draw&&G.p.deck.length;i++){var c=G.p.deck.pop();G.p.hand.push(c);
  if(typeof markSeen==='function')markSeen(c.id);notes.push('多抽 1 張');notesEn.push('drew 1 extra')}
 if(notes.length&&typeof log==='function')
  log('萬能精靈（'+faction().name+'・'+faction().tokenName+'）：'+notes.join('、'),
      'Omni Spirit ('+faction().en+'): '+notesEn.join(', '));
 if(typeof render==='function')render()}
function checkUnseal(){if(typeof G==='undefined'||!G||!G._spiritFx||!G._spiritFx.unseal)return;
 var sealed=G.p.hand.filter(function(c){return c.sealed});
 if(!sealed.length)return;
 sealed.sort(function(a,b){return b.cost-a.cost});delete sealed[0].sealed;G._spiritFx.unseal=false;
 if(typeof log==='function')log('萬能精靈・破封鑰：解除「'+sealed[0].name+'」的封緘',
  'Omni Spirit Seal Breaker: unsealed a hand card');
 if(typeof toast==='function')toast(T('🔑 破封鑰：已解除 1 張封緘','🔑 Seal Breaker: 1 card unsealed'))}

/* ---------- 提示引擎（同步 src/spirit/omni-spirit.mjs spiritHints） ---------- */
var KW_SCORE={'速攻':1.2,'先攻':1,'貫穿':0.8,'帷幕':0.8,'嘲諷':0.8,'飛行':0.6,'滯空':0.6,'敏捷':0.8};
function cardScore(c){var s=(c.atk||0)+(c.hp||0)*0.9-(c.cost||0)*0.4;
 Object.keys(KW_SCORE).forEach(function(k){if((c.kw||'').indexOf(k)>=0)s+=KW_SCORE[k]});
 if((c.type||'').indexOf('陷阱')>=0)s+=1.5;if((c.type||'').indexOf('環境')>=0)s+=1;
 return Math.round(s*10)/10}
function snapshot(){if(typeof G==='undefined'||!G)return null;
 var secretReady=false,awakeningReady=false;
 try{secretReady=!!(typeof secretCond==='function'&&secretCond(G.p,G.e).ok)}catch(e){}
 try{awakeningReady=(G.p.awakening||[]).some(function(c){return awakeningCond(G.p,c).ok})}catch(e){}
 return{cpu:G.p.cpu,hand:G.p.hand,myUnits:G.p.units,foeUnits:G.e.units,foeHp:G.e.hp,
  foeShield:G.e.shield||0,foeTraps:G.e.traps.length,myHp:G.p.hp,secretReady:secretReady,awakeningReady:awakeningReady}}
function hints(){var snap=snapshot();if(!snap)return[];var t=tier().tier,out=[];
 var ready=snap.myUnits.filter(function(u){return!u.sick&&!u.atkd&&(u.atk||0)>0});
 var readyAtk=ready.reduce(function(a,u){return a+(u.atk||0)},0);
 var foeTotal=snap.foeHp+snap.foeShield;
 var taunts=snap.foeUnits.filter(function(u){return(u.kw||'').indexOf('嘲諷')>=0});
 if(t>=2&&readyAtk>0&&readyAtk>=foeTotal&&!taunts.length)
  out.push({score:100,zh:'斬殺線！可攻擊單位總攻 '+readyAtk+' ≥ 對手主堡＋護盾 '+foeTotal+'，全軍攻擊主堡。',
   en:'Lethal! Ready attack '+readyAtk+' ≥ Bastion+Shield '+foeTotal+'.'});
 var playable=snap.hand.map(function(c,i){return{c:c,i:i,eff:c.cost+(c.sealed?2:0)}})
  .filter(function(x){return x.eff<=snap.cpu}).sort(function(a,b){return cardScore(b.c)-cardScore(a.c)});
 if(playable.length){var top=playable[0];
  out.push({score:60+cardScore(top.c),zh:'建議打出「'+top.c.name+'」（費 '+top.eff+
   (top.c.atk||top.c.hp?'，'+(top.c.atk||0)+'/'+(top.c.hp||0):'')+'）'+
   (t>=3&&playable[1]?'；替代：「'+playable[1].c.name+'」':'')+'。',
   en:'Play "'+(typeof enName==='function'?enName(top.c):top.c.name)+'" (cost '+top.eff+').'});
  if(t>=3){var spend=playable.reduce(function(a,x){return a+x.eff},0);
   if(spend<snap.cpu)out.push({score:30,zh:'費用曲線：可打出的牌共費 '+spend+'，CPU 將剩 '+(snap.cpu-spend)+'，可考慮保留奧義／覺醒費用。',
    en:'Curve: playable total '+spend+'; CPU left over.'})}}
 else if(snap.hand.length){var cheap=Math.min.apply(null,snap.hand.map(function(c){return c.cost+(c.sealed?2:0)}));
  out.push({score:20,zh:'手牌最便宜需 '+cheap+' 費，目前 CPU '+snap.cpu+'，先攻擊或結束回合累積 CPU。',
   en:'Cheapest needs '+cheap+'; you have '+snap.cpu+' CPU.'})}
 if(ready.length&&!out.some(function(h){return h.score===100}))
  out.push({score:50,zh:'有 '+ready.length+' 個單位可攻擊（總攻 '+readyAtk+'）'+
   (taunts.length?'，但須先處理嘲諷「'+taunts[0].name+'」。':'，可攻擊主堡或交換敵方單位。'),
   en:ready.length+' unit(s) can attack (total '+readyAtk+')'+(taunts.length?'; Taunt first.':'.')});
 if(t>=2&&snap.foeTraps>0)
  out.push({score:45,zh:'警示：對手陷阱區有 '+snap.foeTraps+' 張，攻擊／出牌可能觸發，先用低價值單位探路。',
   en:'Warning: enemy has '+snap.foeTraps+' set Trap(s); probe first.'});
 if(t>=3&&snap.secretReady)out.push({score:55,zh:'六式奧義已可打出，到「奧義・覺醒」面板確認時機。',en:'Secret Art ready; check the Arts panel.'});
 if(t>=3&&snap.awakeningReady)out.push({score:55,zh:'覺醒條件已達成（本體在場），可姿態切換並保留已受傷害。',en:'Awakening available; damage taken is kept.'});
 if(t>=4){var board=snap.myUnits.reduce(function(a,u){return a+(u.atk||0)+(u.curHp||0)},0)
   -snap.foeUnits.reduce(function(a,u){return a+(u.atk||0)+(u.curHp||0)},0);
  out.push({score:10,zh:'全盤評估：場面差 '+(board>=0?'+':'')+board+'，主堡 '+snap.myHp+' vs '+snap.foeHp+'。',
   en:'Evaluation: board diff '+board+', Bastions '+snap.myHp+' vs '+snap.foeHp+'.'})}
 if(!out.length)out.push({score:5,zh:'目前沒有明顯好棋，結束回合讓 CPU 成長。',en:'No clear play; end turn.'});
 return out.sort(function(a,b){return b.score-a.score})}
function keywordsPresent(){if(typeof G==='undefined'||!G)return[];
 var cards=[].concat(G.p.hand,G.p.units,G.e.units),found=[];
 cards.forEach(function(c){var hay=(c.kw||'')+' '+(c.text||'')+' '+(c.type||'');
  Object.keys(GLOSS).forEach(function(k){if(hay.indexOf(k)>=0&&found.indexOf(k)<0)found.push(k)})});
 return found}

/* ---------- UI ---------- */
var style=document.createElement('style');
style.textContent=
 '#spiritBtn{position:fixed;right:10px;bottom:calc(64px + env(safe-area-inset-bottom,0px));z-index:40;width:48px;height:48px;aspect-ratio:1/1;border-radius:50%;'+
 'border:2px solid var(--sp-color,#2dd4bf);background:radial-gradient(circle at 35% 30%,#ffffff33,transparent 55%),var(--sp-color2,#042f2e);'+
 'color:var(--sp-color,#2dd4bf);font-size:24px;line-height:1;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.55);padding:0}'+
 '#spiritBtn .lv{position:absolute;right:-4px;bottom:-4px;background:var(--sp-color,#2dd4bf);color:#0b1026;'+
 'font-size:10px;font-weight:800;border-radius:999px;padding:1px 6px}'+
 '#spiritBubble{position:fixed;right:10px;bottom:calc(var(--nav-h,56px) + var(--safe-b,0px) + 154px);z-index:56;width:min(92vw,340px);max-height:52svh;overflow:auto;'+
 'box-sizing:border-box;background:#0d122b;border:1.5px solid var(--sp-color,#2dd4bf);border-radius:16px;'+
 'padding:12px 14px;color:#e8ecff;font-size:14px;line-height:1.55;box-shadow:0 10px 32px rgba(0,0,0,.6);display:none}'+
 '#spiritBubble.open{display:block}'+
 '#spiritBubble h3{margin:0 0 6px;overflow-wrap:anywhere;padding-right:72px;font-size:15px;color:var(--sp-color,#2dd4bf)}'+
 '#spiritBubble .hint{margin:6px 0;padding:8px 10px;background:#ffffff10;border-radius:10px}'+
 '#spiritBubble button,.spiritZone button{margin:4px 4px 0 0}'+
 '.kwchip{display:inline-block;margin:3px 3px 0 0;padding:2px 9px;border-radius:999px;border:1px solid var(--sp-color,#2dd4bf);'+
 'color:var(--sp-color,#2dd4bf);background:transparent;font-size:12px;cursor:pointer}'+
 '#spiritTut{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(4,6,20,.94);padding:16px;box-sizing:border-box}'+
 '#spiritTut.open{display:flex}'+
 '#spiritTut .card{width:min(92vw,400px);box-sizing:border-box;background:#0d122b;border:1.5px solid var(--sp-color,#2dd4bf);'+
 'border-radius:18px;padding:18px;color:#e8ecff;line-height:1.65;box-shadow:0 14px 44px rgba(0,0,0,.65)}'+
 '#spiritTut .token{font-size:40px;text-align:center;color:var(--sp-color,#2dd4bf);line-height:1.2}'+
 '#spiritTut .dots{text-align:center;letter-spacing:4px;color:var(--sp-color,#2dd4bf);margin:8px 0}'+
 '.spiritZone .facbtn.on,.spiritZone .eqbtn.on{outline:2px solid var(--sp-color,#2dd4bf);font-weight:800}'+
 '.spiritZone .xpbar{height:8px;background:#ffffff1c;border-radius:999px;overflow:hidden;margin:6px 0}'+
 '.spiritZone .xpfill{height:100%;background:var(--sp-color,#2dd4bf)}'+
 '#spiritBtn img{width:100%;height:100%;aspect-ratio:1/1;object-fit:cover;border-radius:50%;display:block}'+
 '.spArt{width:64px;height:64px;aspect-ratio:1/1;object-fit:cover;border-radius:14px;border:1.5px solid var(--sp-color,#2dd4bf);float:right;margin:0 0 6px 10px}'+
 '.spArtTut{width:128px;height:128px;aspect-ratio:1/1;object-fit:cover;border-radius:18px;border:1.5px solid var(--sp-color,#2dd4bf);display:block;margin:0 auto}'+
 '.spiritZone .facbtn img{width:44px;height:44px;aspect-ratio:1/1;object-fit:cover;border-radius:10px;display:block;margin:0 auto 2px}'+
 '@media (prefers-reduced-motion:reduce){#spiritBtn,#spiritBubble{transition:none}}';
document.head.appendChild(style);
var btn=document.createElement('button');btn.id='spiritBtn';btn.type='button';
btn.setAttribute('aria-label','萬能精靈嚮導');
var bubble=document.createElement('div');bubble.id='spiritBubble';bubble.setAttribute('role','status');
bubble.setAttribute('aria-live','polite');
var tut=document.createElement('div');tut.id='spiritTut';tut.setAttribute('role','dialog');
tut.setAttribute('aria-modal','true');tut.setAttribute('aria-label','萬能精靈教學');
document.body.appendChild(btn);document.body.appendChild(bubble);document.body.appendChild(tut);
var tutStep=0,kwOpen=null;
/* 單一彈窗佇列：精靈教學／首局引導依序顯示，不同時遮手牌 */
var modalCur=null,modalQ=[];
function modalShow(id,fn){if(modalCur===id)return;
 if(modalCur){if(!modalQ.some(function(x){return x.id===id}))modalQ.push({id:id,fn:fn});return}
 modalCur=id;fn()}
function modalClose(id){modalQ=modalQ.filter(function(x){return x.id!==id});
 if(modalCur!==id)return;modalCur=null;var n=modalQ.shift();
 if(n){modalCur=n.id;n.fn()}}
window.OmniModalQueue={show:modalShow,close:modalClose,
 cancel:function(id){modalQ=modalQ.filter(function(x){return x.id!==id})},
 current:function(){return modalCur},queued:function(){return modalQ.map(function(x){return x.id})}};
var artLoading=false;
function art(id){return (window.SPIRIT_ART&&window.SPIRIT_ART[id])||''}
function artImg(id,cls){var a=art(id);return a?'<img class="'+cls+'" src="'+a+'" alt="" loading="lazy">':''}
function loadArt(){if(window.SPIRIT_ART||artLoading)return;artLoading=true;
 var sc=document.createElement('script');sc.src='spirit-art.js';
 sc.onload=function(){applyStyle();if(bubble.classList.contains('open'))renderBubble();
  if(tut.classList.contains('open'))renderTut();renderPanel()};
 sc.onerror=function(){artLoading=false};document.head.appendChild(sc)}
function applyStyle(){var f=faction();
 [btn,bubble,tut].forEach(function(el){el.style.setProperty('--sp-color',f.color);el.style.setProperty('--sp-color2',f.color2)});
 btn.innerHTML=(art(f.id)?artImg(f.id,''):esc(f.token))+'<span class="lv">Lv.'+level(S.xp).level+'</span>';
 btn.title=T('萬能精靈・'+f.name+'（'+f.tokenName+'）','Omni Spirit · '+f.en)}
function renderBubble(){var f=faction(),lv=level(S.xp),ti=tier();
 var hs=hints().slice(0,ti.tier+1);
 var kws=keywordsPresent();
 bubble.innerHTML=artImg(f.id,'spArt')+'<h3>'+esc(f.token)+' '+T('萬能精靈・'+f.name+'（'+f.tokenName+'）','Omni Spirit · '+f.en)+
  '</h3><div style="font-size:12px;opacity:.85">Lv.'+lv.level+'・'+T('智慧','Intel')+' '+T(ti.name,ti.en)+
  '（'+ti.tier+'/4）・'+T('羈絆','Bond')+' '+S.bond+'・'+esc(f.style)+'</div>'+
  hs.map(function(h){return '<div class="hint">'+esc(T(h.zh,h.en))+'</div>'}).join('')+
  (kws.length?'<div style="margin-top:8px;font-size:12px">'+T('關鍵詞（點看解釋）：','Keywords (tap):')+'<br>'+
   kws.map(function(k){return '<button class="kwchip" data-kw="'+esc(k)+'">'+esc(k)+'</button>'}).join('')+'</div>':'')+
  (kwOpen&&GLOSS[kwOpen]?'<div class="hint"><b>'+esc(kwOpen)+'</b>：'+esc(T(GLOSS[kwOpen][0],GLOSS[kwOpen][1]))+'</div>':'')+
  '<div><button id="spHintBtn">'+T('🔮 再想想','🔮 Think again')+'</button>'+
  '<button id="spTutBtn">'+T('📖 教學','📖 Tutorial')+'</button>'+
  '<button id="spPanelBtn">'+T('🌱 養成／陣營／裝備','🌱 Raise / Faction / Gear')+'</button>'+
  '<button id="spCloseBtn">'+T('關閉','Close')+'</button></div>';
 bubble.querySelectorAll('.kwchip').forEach(function(ch){ch.onclick=function(){kwOpen=ch.getAttribute('data-kw');renderBubble()}});
 document.getElementById('spHintBtn').onclick=function(){askHint();renderBubble()};
 document.getElementById('spTutBtn').onclick=function(){startTutorial()};
 document.getElementById('spPanelBtn').onclick=function(){bubble.classList.remove('open');
  if(typeof showPanel==='function')showPanel('panel-rpg',document.querySelectorAll('#bottomnav button')[4])};
 document.getElementById('spCloseBtn').onclick=function(){bubble.classList.remove('open')}}
function askHint(){S.hintsUsed=(S.hintsUsed||0)+1;
 if(typeof G!=='undefined'&&G&&!G._spiritHintXp){G._spiritHintXp=true;gainXp(2)}
 if(S.hintsUsed%10===0){S.bond=(S.bond||0)+1}
 save()}
btn.onclick=function(){var open=bubble.classList.toggle('open');
 if(open){askHint();renderBubble()}};
function startTutorial(){modalShow('spiritTut',function(){
 bubble.classList.remove('open');tutStep=0;renderTut();tut.classList.add('open');
 var b=document.getElementById('tutNext');if(b)b.focus()})}
function renderTut(){var f=faction();
 tut.innerHTML='<div class="card">'+(art(f.id)?artImg(f.id,'spArtTut'):'<div class="token">'+esc(f.token)+'</div>')+
  '<h3 style="text-align:center;margin:4px 0;color:'+f.color+'">'+
  T('萬能精靈教學','Omni Spirit Tutorial')+' '+(tutStep+1)+'/'+TUT.length+'</h3>'+
  '<p>'+esc(T(TUT[tutStep][0],TUT[tutStep][1]))+'</p>'+
  '<div class="dots">'+TUT.map(function(_,i){return i===tutStep?'●':'○'}).join('')+'</div>'+
  '<div style="text-align:center">'+
  (tutStep>0?'<button id="tutPrev">'+T('上一步','Back')+'</button> ':'')+
  '<button id="tutNext">'+(tutStep<TUT.length-1?T('下一步 ▶','Next ▶'):T('開始對戰 ✨','Start ✨'))+'</button> '+
  '<button id="tutSkip">'+T('跳過教學','Skip')+'</button></div></div>';
 var prev=document.getElementById('tutPrev');
 if(prev)prev.onclick=function(){tutStep--;renderTut()};
 document.getElementById('tutNext').onclick=function(){
  if(tutStep<TUT.length-1){tutStep++;renderTut()}else finishTutorial(true)};
 document.getElementById('tutSkip').onclick=function(){finishTutorial(false)}}
function finishTutorial(completed){tut.classList.remove('open');
 if(!S.tutorialDone){S.tutorialDone=true;S.bond=(S.bond||0)+2;save();gainXp(completed?30:10)}
 if(typeof toast==='function')toast(T('✨ 萬能精靈隨行中，點右下信物取得提示','✨ Omni Spirit is with you; tap the token for hints'));
 modalClose('spiritTut')}

/* ---------- 信使面板：養成區 ---------- */
var zone=null;
function renderPanel(){var panel=document.getElementById('panel-rpg');if(!panel)return;
 if(!zone){zone=document.createElement('div');zone.className='zone spiritZone';
  panel.insertBefore(zone,panel.firstChild)}
 var f=faction(),lv=level(S.xp),ti=tier();
 zone.style.setProperty('--sp-color',f.color);
 zone.innerHTML='<h2>'+esc(f.token)+' '+T('萬能精靈嚮導 AI','Omni Spirit Guide AI')+'</h2>'+
  '<div>Lv.'+lv.level+'・XP '+lv.into+'/'+lv.need+'・'+T('智慧','Intel')+' '+T(ti.name,ti.en)+'（'+ti.tier+'/4）・'+
  T('對局','Games')+' '+S.games+'・'+T('勝','Wins')+' '+S.wins+'・'+T('羈絆','Bond')+' '+S.bond+'・'+
  T('提示','Hints')+' '+S.hintsUsed+'</div>'+
  '<div class="xpbar"><div class="xpfill" style="width:'+Math.round(lv.into/lv.need*100)+'%"></div></div>'+
  '<div style="font-size:12px">'+T('隨等級與對局進度變聰明：初醒→明辨（Lv.3/3 局）→謀略（Lv.5/10 局）→全知（Lv.8/25 局）。',
   'Grows smarter with level and games: tiers unlock deeper hints.')+'</div>'+
  '<h3 style="margin:10px 0 4px">'+T('選擇陣營（信物相隨・陣營風格）','Faction (token & style)')+'</h3>'+
  FACTIONS.map(function(x){return '<button class="facbtn'+(x.id===S.faction?' on':'')+'" data-fac="'+x.id+
   '" title="'+esc(x.style)+'">'+artImg(x.id,'')+esc(x.token)+' '+T(x.name,x.en)+'</button>'}).join('')+
  '<div style="font-size:12px;margin-top:4px">'+esc(f.tokenName)+'・'+esc(f.style)+'・'+
  T('陣營效果（下局生效）：','Faction perk (next game): ')+esc(T(f.perkText,f.perkEn))+'</div>'+
  '<h3 style="margin:10px 0 4px">'+T('裝備能力（最多 '+slots()+' 件，Lv.8 起 3 件，下局生效）','Equipment (max '+slots()+', next game)')+'</h3>'+
  EQUIP.map(function(e){var locked=lv.level<e.lv,on=(S.equipped||[]).indexOf(e.id)>=0;
   return '<div><button class="eqbtn'+(on?' on':'')+'" data-eq="'+e.id+'" '+(locked?'disabled':'')+'>'+
    esc(e.icon)+' '+T(e.name,e.en)+(on?' ✓':'')+'</button> <small>'+
    (locked?T('需 Lv.'+e.lv+' 解鎖','Unlocks at Lv.'+e.lv):esc(T(e.text,e.textEn)))+'</small></div>'}).join('')+
  '<div style="font-size:12px;margin-top:6px">'+T('🌳 角色技能樹在本面板下方：技能點隨等級／羈絆成長，習得奧義銘文；主動節點到「奧義・覺醒」施放。','🌳 Skill tree below: points grow with level/bond.')+'</div>'+
  '<div style="margin-top:8px"><label><input type="checkbox" id="spEffects" '+(S.battleEffects!==false?'checked':'')+'> '+
  T('啟用戰局效果（雙人對戰建議關閉）','Battle effects on (off for 2P)')+'</label> '+
  '<button id="spTutReplay">'+T('📖 重播教學','📖 Replay tutorial')+'</button></div>';
 zone.querySelectorAll('.facbtn').forEach(function(b){b.onclick=function(){
  S.faction=b.getAttribute('data-fac');save();applyStyle();renderPanel();
  if(typeof RPG!=='undefined'&&RPG.slg){RPG.slg.faction=faction().name;
   if(typeof rpgSave==='function')rpgSave();if(typeof renderRpg==='function')renderRpg()}
  if(typeof toast==='function')toast(T('✨ 精靈化為'+faction().name+'風格，信物：'+faction().tokenName,
   '✨ Spirit now in '+faction().en+' style'))}});
 zone.querySelectorAll('.eqbtn').forEach(function(b){b.onclick=function(){
  var id=b.getAttribute('data-eq'),cur=S.equipped||(S.equipped=[]),i=cur.indexOf(id);
  if(i>=0)cur.splice(i,1);
  else if(cur.length>=slots()){if(typeof toast==='function')
   toast(T('裝備欄已滿（'+slots()+' 件），先卸下一件','Equipment full ('+slots()+'); unequip one first'));return}
  else cur.push(id);
  save();renderPanel()}});
 var chk=document.getElementById('spEffects');
 if(chk)chk.onchange=function(){S.battleEffects=chk.checked;save()};
 var rp=document.getElementById('spTutReplay');
 if(rp)rp.onclick=function(){startTutorial()}}

/* ---------- 掛鉤（包裝原函式，不改規則結算） ---------- */
if(typeof newGame==='function'){var _newGame=newGame;
 newGame=function(){_newGame();applyOpening();if(bubble.classList.contains('open'))renderBubble()}}
if(typeof play==='function'){var _play=play;
 play=function(i){var before=(typeof G!=='undefined'&&G)?G.p.units.length:0;_play(i);
  if(typeof G!=='undefined'&&G&&G._spiritFx&&G.p.units.length>before){
   var fx=G._spiritFx,u=G.p.units[G.p.units.length-1],notes=[];
   if(fx.firstUnitHp){u.hp+=fx.firstUnitHp;u.curHp+=fx.firstUnitHp;fx.firstUnitHp=0;notes.push(T('生命 +1','+1 Health'))}
   if(fx.firstUnitHaste&&u.sick){u.sick=false;fx.firstUnitHaste=false;notes.push(T('獲得速攻','gains Haste'))}
   if(notes.length){if(typeof log==='function')log('萬能精靈加護「'+u.name+'」：'+notes.join('、'),
     'Omni Spirit blesses a unit: '+notes.join(', '));
    if(typeof render==='function')render()}}
  checkUnseal()}}
if(typeof damageBastion==='function'){var _dmg=damageBastion;
 damageBastion=function(pl,amt,trueDamage){_dmg(pl,amt,trueDamage);
  if(typeof G!=='undefined'&&G&&pl===G.p&&G._spiritFx&&G._spiritFx.heals&&pl.hp>0){
   G._spiritFx.heals=G._spiritFx.heals.filter(function(h){
    if(pl.hp<=h.threshold){pl.hp+=h.amount;
     if(typeof log==='function')log('萬能精靈守護：主堡回復 '+h.amount+'（主堡 '+pl.hp+'）',
      'Omni Spirit guard: Bastion heals '+h.amount);
     if(typeof toast==='function')toast(T('♥ 萬能精靈守護：主堡 +'+h.amount,'♥ Spirit guard: Bastion +'+h.amount));
     return false}return true})}}}
if(typeof rpgOnSettle==='function'){var _settle=rpgOnSettle;
 rpgOnSettle=function(win,campaign){_settle(win,campaign);
  S.games=(S.games||0)+1;if(win)S.wins=(S.wins||0)+1;S.bond=(S.bond||0)+1;save();
  gainXp(win?40:20);applyStyle()}}
if(typeof render==='function'){var _render=render;
 render=function(){_render();checkUnseal();
  if(bubble.classList.contains('open')&&!tut.classList.contains('open'))renderBubble()}}
if(typeof applyLang==='function'){var _lang=applyLang;
 applyLang=function(){_lang();applyStyle();renderPanel();
  if(bubble.classList.contains('open'))renderBubble()}}
applyStyle();renderPanel();applyOpening();loadArt();
if(!S.tutorialDone)setTimeout(function(){if(!S.tutorialDone)startTutorial()},300);
window.OmniSpirit={state:function(){return S},hints:hints,faction:faction,tier:tier,gainXp:gainXp,slots:slots,level:function(){return level(S.xp).level},
 openingEffects:openingEffects,startTutorial:startTutorial};
})();
