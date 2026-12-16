/* 生涯戰績頁（同步 src/engine/career.mjs；docs/CAREER.md）：總勝率／賽制分佈／
   連勝紀錄／常用牌組與劇情融合，懶載不進首屏；只彙總本機記錄、不改存檔。 */
(function(){'use strict';
function esc(s){return String(s).replace(/[&<>"]/g,function(m){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
function rate(w,g){return g?+(w/g).toFixed(3):null}
function pct(r){return r===null?'—':Math.round(r*100)+'%'}
var TITLES=[[0,'初行信使','Novice Courier'],[10,'郵路熟手','Route Adept'],
 [30,'封緘行者','Seal Walker'],[60,'奉獻守望者','Devotion Warden'],
 [100,'JunAiKey 信使','JunAiKey Courier'],[200,'郵路傳奇','Legend of the Route']];
function titleOf(games){var cur=TITLES[0],next=null;
 TITLES.forEach(function(t){if(games>=t[0])cur=t;else if(!next)next=t});
 return{zh:cur[1],en:cur[2],next:next?{zh:next[1],en:next[2],remain:next[0]-games}:null}}
function analyze(input){var recs=(Array.isArray(input)?input.slice(-200):[])
  .filter(function(r){return r&&typeof r==='object'&&typeof r.win==='boolean'});
 var games=recs.length,wins=recs.filter(function(r){return r.win}).length;
 var losses=games-wins,winRate=rate(wins,games);
 var recent=recs.slice(-10),rw=recent.filter(function(r){return r.win}).length;
 var prev=recs.slice(-20,-10),pw=prev.filter(function(r){return r.win}).length;
 var recentRate=rate(rw,recent.length),prevRate=rate(pw,prev.length);
 var delta=recentRate!==null&&prevRate!==null?+((recentRate-prevRate)*100).toFixed(1):null;
 var run=0,bestWin=0,bestLoss=0;
 recs.forEach(function(r){run=r.win?(run>0?run+1:1):(run<0?run-1:-1);
  bestWin=Math.max(bestWin,run);bestLoss=Math.max(bestLoss,-run)});
 var fmap={standard:{games:0,wins:0},legacy:{games:0,wins:0},unknown:{games:0,wins:0}};
 recs.forEach(function(r){var f=r.own&&r.own.format==='legacy'?'legacy'
   :r.own&&r.own.format==='standard'?'standard':'unknown';
  fmap[f].games++;if(r.win)fmap[f].wins++});
 var formats=Object.keys(fmap).map(function(f){var v=fmap[f];
  return{format:f,games:v.games,wins:v.wins,losses:v.games-v.wins,
   winRate:rate(v.wins,v.games),share:games?+(v.games/games).toFixed(3):0}})
  .filter(function(x){return x.games>0});
 var dmap={};
 recs.forEach(function(r){if(!r.own)return;
  var key=r.own.id||('name:'+(r.own.name||'未命名牌組'));
  var d=dmap[key]||(dmap[key]={id:r.own.id||null,name:String(r.own.name||'未命名牌組').slice(0,40),
   format:r.own.format==='legacy'?'legacy':'standard',games:0,wins:0});
  d.games++;if(r.win)d.wins++;d.name=String(r.own.name||d.name).slice(0,40)});
 var favorites=Object.values(dmap).map(function(d){d.losses=d.games-d.wins;
   d.winRate=rate(d.wins,d.games);d.share=games?+(d.games/games).toFixed(3):0;return d})
  .sort(function(a,b){return b.games-a.games||b.wins-a.wins||a.name.localeCompare(b.name)})
  .slice(0,5);
 var turns=recs.filter(function(r){return isFinite(r.turn)&&r.turn>0});
 var avgTurn=turns.length?+(turns.reduce(function(a,r){return a+r.turn},0)/turns.length).toFixed(1):null;
 var title=titleOf(games);
 var sample=!games?'empty':games<10?'insufficient':games<30?'preliminary':'enough';
 var mainFormat=formats.length?formats.slice().sort(function(a,b){return b.games-a.games})[0]:null;
 var fmtZh=function(f){return f==='legacy'?'Legacy DC01':f==='standard'?'Standard':'未記錄'};
 var storyZh=!games
  ?'機制：尚無對局記錄，生涯頁待第一局完成後產生。劇情：郵袋已備好，信使尚未啟程，JunAiKey 在 Core Bastion 前等第一封信。'
  :'機制：生涯 '+games+' 場 '+wins+' 勝 '+losses+' 敗，勝率 '+pct(winRate)
   +(mainFormat?'，主戰賽制 '+fmtZh(mainFormat.format)+'（'+mainFormat.games+' 場）':'')
   +'，最佳 '+bestWin+' 連勝，目前'+(run>0?run+' 連勝':run<0?(-run)+' 連敗':'無連勝')
   +(favorites[0]?'，常用牌組「'+favorites[0].name+'」（'+favorites[0].games+' 場）':'')
   +'，稱號「'+title.zh+'」。劇情：信使的郵路以封緘控節奏、以奉獻換轉機，每一場都寫進 JunAiKey 的生涯郵戳，Core Bastion 見證勝負。'
   +(sample==='insufficient'?'樣本不足（<10 場），勝率僅供參考，不下結論。':'');
 var storyEn=!games
  ?'Mechanic: no match records yet; the career page appears after your first game. Story: the mailbag is ready and JunAiKey waits at the Core Bastion for the first letter.'
  :'Mechanic: '+games+' career games, '+wins+' wins, '+losses+' losses, '+pct(winRate)
   +' win rate, best '+bestWin+'-win streak, title "'+title.en+'"'
   +(favorites[0]?', most-played deck "'+favorites[0].name+'" ('+favorites[0].games+' games)':'')
   +'. Story: Seal sets the tempo and Devotion turns the route; every game is stamped into the JunAiKey career record before the Core Bastion.'
   +(sample==='insufficient'?' Sample under 10 games — win rate is indicative only.':'');
 return{games:games,wins:wins,losses:losses,winRate:winRate,recentRate:recentRate,
  prevRate:prevRate,delta:delta,avgTurn:avgTurn,
  streaks:{current:games?run:0,bestWin:bestWin,bestLoss:bestLoss},
  formats:formats,mainFormat:mainFormat,favorites:favorites,title:title,sample:sample,
  storyZh:storyZh,storyEn:storyEn,valuesChanged:false}}
function records(){try{var d=window.OmniSave?OmniSave.load('omnicard.deckrecords.v1')
 :JSON.parse(localStorage.getItem('omnicard.deckrecords.v1'));
 return Array.isArray(d)?d:[]}catch(e){return[]}}
function box(){var el=document.getElementById('careerbox');if(el)return el;
 var anchor=document.getElementById('deckidbox')||document.getElementById('sharebox');
 if(!anchor||!anchor.parentNode)return null;
 el=document.createElement('div');el.id='careerbox';
 el.setAttribute('aria-live','polite');el.setAttribute('aria-label','生涯戰績');
 anchor.parentNode.insertBefore(el,anchor.nextSibling);return el}
function render(){var a=analyze(records()),el=box();if(!el)return a;
 var en=typeof LANG!=='undefined'&&LANG==='en';
 var fmtName=function(f){return f==='legacy'?'Legacy DC01':f==='standard'?'Standard':(en?'Unrecorded':'未記錄')};
 var st=a.streaks;
 el.innerHTML='<h3>'+(en?'Career Record':'生涯戰績')+'・'+esc(en?a.title.en:a.title.zh)+'</h3>'
  +'<p style="font-size:13px;line-height:1.7">'+esc(en?a.storyEn:a.storyZh)+'</p>'
  +(a.games?'<p style="font-size:12px">'
   +(en?'Total ':'總計 ')+a.games+(en?' games・':' 場・')+a.wins+(en?'W ':'勝 ')+a.losses
   +(en?'L・':'敗・')+pct(a.winRate)
   +'・'+(en?'Recent 10 ':'近 10 場 ')+pct(a.recentRate)
   +(a.delta!==null?'（'+(a.delta>0?'+':'')+a.delta+'pp）':'')
   +(a.avgTurn!==null?'・'+(en?'Avg ':'平均 ')+a.avgTurn+(en?' turns':' 回合'):'')
   +'<br>'+(en?'Streaks: current ':'連勝紀錄：目前 ')
   +(st.current>0?st.current+(en?' wins':''+' 連勝'):st.current<0?(-st.current)+(en?' losses':' 連敗'):(en?'none':'無'))
   +'・'+(en?'best ':'最佳 ')+st.bestWin+(en?' wins':' 連勝')
   +'・'+(en?'worst ':'最長 ')+st.bestLoss+(en?' losses':' 連敗')
   +(a.title.next?'・'+(en?'Next title ':'下一稱號 ')+esc(en?a.title.next.en:a.title.next.zh)
     +'（'+(en?'':'再 ')+a.title.next.remain+(en?' games':' 場')+'）':'')
   +'</p>'
   +'<h4>'+(en?'Formats':'賽制分佈')+'</h4>'
   +a.formats.map(function(f){return'<div style="font-size:12px">'+fmtName(f.format)
     +'・'+f.games+(en?' games (':' 場（')+Math.round(f.share*100)+'%）・'
     +f.wins+(en?'W ':'勝 ')+f.losses+(en?'L・':'敗・')+pct(f.winRate)+'</div>'}).join('')
   +'<h4>'+(en?'Most-Played Decks':'常用牌組')+'</h4>'
   +(a.favorites.length?a.favorites.map(function(d,i){
     return'<div style="font-size:12px">'+(i+1)+'. '+esc(d.name)
      +(d.id?'・'+esc(d.id):'')+'・'+fmtName(d.format)+'・'+d.games+(en?' games (':' 場（')
      +Math.round(d.share*100)+'%）・'+d.wins+(en?'W ':'勝 ')+pct(d.winRate)+'</div>'}).join('')
     :'<p style="font-size:12px">'+(en?'No deck records yet.':'尚無牌組記錄。')+'</p>')
   :'');
 return a}
if(typeof settle==='function'&&!settle.__career){var origSettle=settle;
 settle=function(win){var r=origSettle(win);
  setTimeout(render,60);return r};
 settle.__career=true}
window.OmniCareer={analyze:analyze,render:render};
render();
var _achSc=document.createElement('script');_achSc.src='achievements.js';document.head.appendChild(_achSc);
})();
