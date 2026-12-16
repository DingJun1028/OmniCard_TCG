/* 對局結算深化（同步 src/engine/match-result.mjs；docs/MATCH-RESULT.md）：
   勝負原因判讀／關鍵回合／牌組表現與劇情融合，懶載不進首屏；只判讀不改規則數值存檔。 */
(function(){'use strict';
var REASONS={'bastion-break':['擊破對手主堡','Enemy Core Bastion destroyed'],
 'bastion-fallen':['我方主堡被擊破','Your Core Bastion destroyed'],
 'enemy-deck-out':['對手空抽即敗','Opponent decked out'],
 'deck-out':['我方空抽即敗','You decked out'],
 unknown:['勝因資料不足，不猜測','Cause unknown — not enough data']};
var MECH=[['封緘','Seal',['封緘']],['奉獻','Devotion',['奉獻']],
 ['護盾','Shield',['護盾','神盾','屏障']],['抽牌／檢索','Draw / Search',['抽','檢索']],
 ['嘲諷','Taunt',['嘲諷']],['貫穿','Pierce',['貫穿']],['速攻','Haste',['速攻']],
 ['治療','Heal',['治療','回復','恢復']]];
function num(v,d){return Number.isFinite(+v)?+v:(d||0)}
function esc(s){return String(s).replace(/[&<>"]/g,function(m){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
function reasonOf(x){if(x.win&&x.ehp<=0)return'bastion-break';
 if(!x.win&&x.php<=0)return'bastion-fallen';
 if(x.win&&x.eDeckLeft===0)return'enemy-deck-out';
 if(!x.win&&x.pDeckLeft===0)return'deck-out';return'unknown'}
function keyTurns(stepsIn){var steps=(Array.isArray(stepsIn)?stepsIn.slice(0,500):[])
 .filter(function(s){return s&&typeof s==='object'})
 .map(function(s,i){return{step:i,turn:Math.max(0,num(s.turn)),php:num(s.php),ehp:num(s.ehp),
  log:String(s.log||'').slice(0,160)}});
 if(!steps.length)return{steps:0,firstBlood:null,biggestSwing:null,comeback:false,
  maxDeficit:0,maxLead:0,lethal:null};
 var first=null,big=null,maxDef=0,maxLead=0;
 steps.forEach(function(s,i){var diff=s.php-s.ehp;
  maxLead=Math.max(maxLead,diff);maxDef=Math.max(maxDef,-diff);
  if(i>0){if(!first&&(s.ehp<steps[0].ehp||s.php<steps[0].php))
    first={step:i,turn:s.turn,side:s.ehp<steps[0].ehp?'enemy':'player'};
   var swing=diff-(steps[i-1].php-steps[i-1].ehp);
   if(!big||Math.abs(swing)>Math.abs(big.swing))
    big={step:i,turn:s.turn,swing:swing,log:s.log}}});
 var last=steps[steps.length-1];
 return{steps:steps.length,firstBlood:first,
  biggestSwing:big&&big.swing!==0?big:null,
  comeback:maxDef>=8&&last.php>last.ehp,maxDeficit:maxDef,maxLead:maxLead,
  lethal:last.ehp<=0||last.php<=0?{step:last.step,turn:last.turn}:null}}
function catalog(){var map=new Map();
 [typeof COURIER124_POOL!=='undefined'?COURIER124_POOL:[],
  typeof OMNI68_POOL!=='undefined'?OMNI68_POOL:[],
  typeof DC01_POOL!=='undefined'?DC01_POOL:[]]
 .forEach(function(pool){pool.forEach(function(c){if(!map.has(c.id))map.set(c.id,c)})});
 return map}
function deckPerf(playedIn,cat){var played=(Array.isArray(playedIn)?playedIn.slice(0,100):[]);
 var ids=played.map(function(c){return String(typeof c==='string'?c:(c&&c.id)||'')})
  .filter(Boolean),types={},mech=MECH.map(function(){return 0});
 var costSum=0,costed=0,unknown=0;
 played.forEach(function(c){var id=String(typeof c==='string'?c:(c&&c.id)||'');
  var card=(c&&typeof c==='object')?c:cat.get(id);
  if(!card){unknown++;return}
  if(Number.isFinite(+card.cost)){costSum+=Math.max(0,+card.cost);costed++}
  if(card.type)types[card.type]=(types[card.type]||0)+1;
  var hay=(card.kw||'')+' '+(card.type||'')+' '+(card.text||'');
  MECH.forEach(function(m,i){if(m[2].some(function(k){return hay.includes(k)}))mech[i]++})});
 return{played:ids.length,distinct:new Set(ids).size,unknown:unknown,deckTotal:30,
  playedShare:Math.min(100,+(ids.length/30*100).toFixed(1)),
  avgCost:costed?+(costSum/costed).toFixed(2):null,costed:costed,
  types:Object.keys(types).map(function(n){return{name:n,count:types[n]}})
   .sort(function(a,b){return b.count-a.count}),
  mechanisms:MECH.map(function(m,i){return{zh:m[0],en:m[1],count:mech[i]}})
   .filter(function(m){return m.count>0})}}
function analyze(x){x=x||{};var win=!!x.win,turn=Math.max(0,num(x.turn));
 var php=num(x.php),ehp=num(x.ehp),reason=reasonOf(x),keys=keyTurns(x.steps);
 var deck=deckPerf(x.playedCards,x.catalog||catalog());
 var pace=!turn?'unknown':turn<=6?'fast':turn<=10?'mid':'long';
 var paceZh={fast:'快攻節奏',mid:'中速拉鋸',long:'長局消耗',unknown:'回合未記錄'}[pace];
 var paceEn={fast:'fast pace',mid:'midrange grind',long:'long attrition game',
  unknown:'turn not recorded'}[pace];
 var margin=php-ehp,close=Math.abs(margin)<=5&&reason!=='unknown',sug=[];
 if(!win&&reason==='deck-out')sug.push('空抽敗北：降低抽牌密度或提高收尾速度。劇情：郵袋見底，信使無信可送。');
 if(!win&&turn>0&&turn<=6)sug.push('早期被擊破：補低費站場與嘲諷／護盾。劇情：特快郵路需要先鋒守住 Core Bastion。');
 if(!win&&deck.played>0&&deck.playedShare<30)
  sug.push('僅打出 '+deck.played+' 張（'+deck.playedShare+'%）：檢查費用曲線是否卡手。劇情：信件積在郵局，曲線即排班。');
 if(win&&keys.comeback)
  sug.push('曾落後 '+keys.maxDeficit+' 點主堡差完成逆轉：保留這套防守節奏。劇情：封緘控費、奉獻換器，郵路絕處逢生。');
 if(close)sug.push('主堡差 5 點內的接近局：單張對策或先後手即可翻盤，勿急著大改牌組。');
 if(!keys.steps)sug.push('無回放步驟，關鍵回合無法判讀，不猜測。');
 var storyZh='機制：'+REASONS[reason][0]+'，'+paceZh+'，第 '+(turn||'?')
  +' 回合，主堡 '+php+' 對 '+ehp
  +(keys.biggestSwing?'，最大擺盪在第 '+keys.biggestSwing.turn+' 回合（'
   +(keys.biggestSwing.swing>0?'+':'')+keys.biggestSwing.swing+'）':'')
  +'，打出 '+deck.played+' 張。劇情：信使完成本趟郵路，JunAiKey 守望 Core Bastion，封緘與奉獻寫進結算。';
 var storyEn='Mechanic: '+REASONS[reason][1]+', '+paceEn+', turn '+(turn||'?')
  +', Bastion '+php+' vs '+ehp+', '+deck.played
  +' cards played. Story: the courier route is complete; JunAiKey watches the Core Bastion, Seal and Devotion sealed into the result.';
 return{win:win,reason:reason,reasonZh:REASONS[reason][0],reasonEn:REASONS[reason][1],
  turn:turn,php:php,ehp:ehp,margin:margin,close:close,pace:pace,paceZh:paceZh,
  paceEn:paceEn,keyTurns:keys,deck:deck,suggestions:sug,storyZh:storyZh,
  storyEn:storyEn,valuesChanged:false}}
function replaySteps(){try{var d=window.OmniSave?OmniSave.load('omnicard.replay.v1')
 :JSON.parse(localStorage.getItem('omnicard.replay.v1'));
 return Array.isArray(d)?d:[]}catch(e){return[]}}
function box(){var el=document.getElementById('matchresultbox');if(el)return el;
 var share=document.getElementById('sharebox');if(!share||!share.parentNode)return null;
 el=document.createElement('div');el.id='matchresultbox';
 el.setAttribute('aria-live','polite');el.setAttribute('aria-label','對局結算判讀');
 share.parentNode.insertBefore(el,share.nextSibling);return el}
function render(win){if(typeof G==='undefined'||!G)return null;
 var a=analyze({win:win,turn:G.turn,php:G.p.hp,ehp:G.e.hp,
  pshield:G.p.shield,eshield:G.e.shield,
  pDeckLeft:G.p.deck.length,eDeckLeft:G.e.deck.length,
  playedCards:G.playedCards||[],steps:replaySteps()});
 var el=box();if(!el)return a;var en=typeof LANG!=='undefined'&&LANG==='en';
 var k=a.keyTurns,d=a.deck;
 el.innerHTML='<h3>'+(en?'Match Result':'對局結算判讀')+' '
  +(a.win?'🏆 '+(en?'Victory':'勝利'):(en?'Defeat':'敗北'))+'</h3>'
  +'<p style="font-size:13px;line-height:1.7">'+esc(en?a.storyEn:a.storyZh)+'</p>'
  +'<p style="font-size:12px">'
  +(en?'Key turns: ':'關鍵回合：')
  +(k.firstBlood?(en?'first blood turn ':'首傷第 ')+k.firstBlood.turn+(en?'':' 回合'):'—')
  +'・'+(k.biggestSwing?(en?'biggest swing turn ':'最大擺盪第 ')
   +k.biggestSwing.turn+(en?'':' 回合')+' ('+(k.biggestSwing.swing>0?'+':'')
   +k.biggestSwing.swing+')':'—')
  +(k.comeback?'・'+(en?'comeback':'逆轉'):'')
  +'<br>'+(en?'Deck: ':'牌組表現：')+d.played+'/30 ('+d.playedShare+'%)'
  +(d.avgCost!==null?'・'+(en?'avg cost ':'平均 ')+d.avgCost+(en?'':' 費'):'')
  +(d.mechanisms.length?'・'+d.mechanisms.map(function(m){
    return esc(en?m.en:m.zh)+' '+m.count}).join('／'):'')
  +'</p>'
  +(a.suggestions.length?'<ul style="font-size:12px;margin:4px 0;padding-left:18px">'
   +a.suggestions.map(function(s){return'<li>'+esc(s)+'</li>'}).join('')+'</ul>':'');
 return a}
if(typeof settle==='function'&&!settle.__matchResult){var origSettle=settle;
 settle=function(win){var fresh=typeof G!=='undefined'&&G&&!G.settled;
  var r=origSettle(win);if(fresh)render(win);return r};
 settle.__matchResult=true}
if(typeof newGame==='function'&&!newGame.__matchResult){var origNew=newGame;
 newGame=function(seed){var el=document.getElementById('matchresultbox');
  if(el)el.innerHTML='';return origNew(seed)};
 newGame.__matchResult=true}
window.OmniMatchResult={analyze:analyze,render:render};
var _carSc=document.createElement('script');_carSc.src='career.js';document.head.appendChild(_carSc);
})();
