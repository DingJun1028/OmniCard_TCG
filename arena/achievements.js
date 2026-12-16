/* 成就系統（同步 src/engine/achievements.mjs；docs/ACHIEVEMENTS.md）：對局／連勝／
   牌組／劇情成就與稱號劇情融合，懶載不進首屏；只讀本機記錄、不改存檔、不發獎勵。 */
(function(){'use strict';
function esc(s){return String(s).replace(/[&<>"]/g,function(m){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
var TITLES=[[0,'郵路新芽','Route Sprout'],[4,'封緘學徒','Seal Apprentice'],
 [8,'奉獻行者','Devotion Walker'],[12,'JunAiKey 守望者','JunAiKey Warden'],
 [16,'郵路傳奇候補','Route Legend in Waiting']];
var DEFS=[
 ['match-first','match','games',1,'第一封信','First Letter'],
 ['match-first-win','match','wins',1,'郵路首勝','First Route Victory'],
 ['match-wins-10','match','wins',10,'十勝郵戳','Ten-Win Stamp'],
 ['match-wins-50','match','wins',50,'五十勝郵戳','Fifty-Win Stamp'],
 ['match-games-100','match','games',100,'百局信使','Hundred-Game Courier'],
 ['streak-3','streak','bestWinStreak',3,'三連封緘','Triple Seal'],
 ['streak-5','streak','bestWinStreak',5,'五連郵路','Five-Route Streak'],
 ['streak-10','streak','bestWinStreak',10,'十連奉獻','Tenfold Devotion'],
 ['deck-variety-3','deck','distinctDecks',3,'三套郵袋','Three Mailbags'],
 ['deck-variety-5','deck','distinctDecks',5,'五套郵袋','Five Mailbags'],
 ['deck-formats','deck','formatsWon',2,'雙賽制信使','Dual-Format Courier'],
 ['deck-loyal-20','deck','topDeckGames',20,'本命牌組','Signature Deck'],
 ['deck-slots-8','deck','filledSlots',8,'八槽滿載','Eight Slots Loaded'],
 ['story-first','story','stagesCleared',1,'正傳啟程','Saga Begins'],
 ['story-10','story','stagesCleared',10,'十關郵路','Ten-Stage Route'],
 ['story-34','story','stagesCleared',34,'正傳全通','Saga Complete'],
 ['story-stars-50','story','totalStars',50,'五十星郵戳','Fifty-Star Stamp'],
 ['story-stars-102','story','totalStars',102,'滿星傳奇','Full-Star Legend']];
function clampInt(v,lo,hi){return Math.max(lo,Math.min(hi,Math.floor(Number(v)||0)))}
function titleOf(u){var cur=TITLES[0],next=null;
 TITLES.forEach(function(t){if(u>=t[0])cur=t;else if(!next)next=t});
 return{zh:cur[1],en:cur[2],next:next?{zh:next[1],en:next[2],remain:next[0]-u}:null}}
function metrics(input){input=input||{};
 var recs=(Array.isArray(input.records)?input.records.slice(-200):[])
  .filter(function(r){return r&&typeof r==='object'&&typeof r.win==='boolean'});
 var games=recs.length,wins=recs.filter(function(r){return r.win}).length;
 var run=0,best=0,decks={},fw={};
 recs.forEach(function(r){run=r.win?run+1:0;best=Math.max(best,run);
  if(r.own){var k=r.own.id||('name:'+(r.own.name||'未命名牌組'));
   decks[k]=(decks[k]||0)+1;
   if(r.win&&(r.own.format==='standard'||r.own.format==='legacy'))fw[r.own.format]=1}});
 var starVals=[];
 if(input.campaign&&typeof input.campaign==='object'&&input.campaign.stars
   &&typeof input.campaign.stars==='object')
  starVals=Object.values(input.campaign.stars).map(function(v){return clampInt(v,0,3)});
 var slots=Array.isArray(input.deckSlots)?input.deckSlots.slice(0,8):[];
 var top=0;Object.values(decks).forEach(function(v){top=Math.max(top,v)});
 return{games:games,wins:wins,losses:games-wins,bestWinStreak:best,
  distinctDecks:Object.keys(decks).length,topDeckGames:top,
  formatsWon:Object.keys(fw).length,
  filledSlots:slots.filter(function(s){return s&&typeof s==='object'
   &&(s.id||s.name||(Array.isArray(s.cards)&&s.cards.length))}).length,
  stagesCleared:Math.min(34,starVals.filter(function(v){return v>0}).length),
  totalStars:Math.min(102,starVals.reduce(function(a,v){return a+v},0))}}
function analyze(input){var m=metrics(input);
 var list=DEFS.map(function(d){var value=m[d[2]]||0;
  return{id:d[0],cat:d[1],metric:d[2],target:d[3],zh:d[4],en:d[5],value:value,
   unlocked:value>=d[3],remain:Math.max(0,d[3]-value),
   progress:+(Math.min(1,value/d[3])).toFixed(3),reward:null}});
 var unlocked=list.filter(function(a){return a.unlocked}).length;
 var byCat={};list.forEach(function(a){byCat[a.cat]=byCat[a.cat]||{total:0,unlocked:0};
  byCat[a.cat].total++;if(a.unlocked)byCat[a.cat].unlocked++});
 var next=list.filter(function(a){return!a.unlocked})
  .sort(function(x,y){return y.progress-x.progress||x.remain-y.remain})[0]||null;
 var title=titleOf(unlocked);
 var storyZh='機制：成就 '+unlocked+'/'+list.length+' 解鎖（對局 '
  +byCat.match.unlocked+'/'+byCat.match.total+'、連勝 '+byCat.streak.unlocked+'/'
  +byCat.streak.total+'、牌組 '+byCat.deck.unlocked+'/'+byCat.deck.total+'、劇情 '
  +byCat.story.unlocked+'/'+byCat.story.total+'），稱號「'+title.zh+'」'
  +(next?'，最接近「'+next.zh+'」（'+next.value+'/'+next.target+'）':'，全成就達成')
  +'。劇情：每一枚郵戳都是信使在 Core Bastion 前的見證——封緘 Seal 控節奏、奉獻 Devotion 換轉機，JunAiKey 把勝負與正傳星光一併收進郵袋。'
  +(!m.games&&!m.stagesCleared?'尚無對局與關卡記錄，成就待第一封信送達後開始累積，不捏造進度。':'');
 var storyEn='Mechanic: '+unlocked+'/'+list.length+' achievements unlocked (match '
  +byCat.match.unlocked+'/'+byCat.match.total+', streak '+byCat.streak.unlocked+'/'
  +byCat.streak.total+', deck '+byCat.deck.unlocked+'/'+byCat.deck.total+', story '
  +byCat.story.unlocked+'/'+byCat.story.total+'), title "'+title.en+'"'
  +(next?', closest "'+next.en+'" ('+next.value+'/'+next.target+')':', all achievements complete')
  +'. Story: every stamp witnesses the courier before the Core Bastion — Seal sets the tempo, Devotion turns the route, and JunAiKey gathers wins and saga stars into one mailbag.'
  +(!m.games&&!m.stagesCleared?' No match or stage records yet; progress starts with the first letter.':'');
 return{metrics:m,list:list,unlocked:unlocked,total:list.length,byCat:byCat,
  next:next,title:title,storyZh:storyZh,storyEn:storyEn,valuesChanged:false}}
function load(key){try{var d=window.OmniSave?OmniSave.load(key)
 :JSON.parse(localStorage.getItem(key));return d}catch(e){return null}}
function gather(){var recs=load('omnicard.deckrecords.v1');
 var slots=load('omnicard.deckslots.v2');
 return{records:Array.isArray(recs)?recs:[],campaign:load('omnicard.campaign.v1'),
  deckSlots:Array.isArray(slots)?slots:(slots&&Array.isArray(slots.slots)?slots.slots:[])}}
function box(){var el=document.getElementById('achievebox');if(el)return el;
 var anchor=document.getElementById('careerbox')||document.getElementById('deckidbox');
 if(!anchor||!anchor.parentNode)return null;
 el=document.createElement('div');el.id='achievebox';
 el.setAttribute('aria-live','polite');el.setAttribute('aria-label','成就');
 anchor.parentNode.insertBefore(el,anchor.nextSibling);return el}
function render(){var a=analyze(gather()),el=box();if(!el)return a;
 var en=typeof LANG!=='undefined'&&LANG==='en';
 var catName={match:en?'Match':'對局',streak:en?'Streak':'連勝',
  deck:en?'Deck':'牌組',story:en?'Story':'劇情'};
 el.innerHTML='<h3>'+(en?'Achievements':'成就')+'・'+a.unlocked+'/'+a.total+'・'
  +esc(en?a.title.en:a.title.zh)+'</h3>'
  +'<p style="font-size:13px;line-height:1.7">'+esc(en?a.storyEn:a.storyZh)+'</p>'
  +(a.title.next?'<p style="font-size:12px">'+(en?'Next title ':'下一稱號 ')
   +esc(en?a.title.next.en:a.title.next.zh)+'（'+a.title.next.remain
   +(en?' more)':' 枚）')+'</p>':'')
  +['match','streak','deck','story'].map(function(cat){
   return'<h4>'+catName[cat]+' '+a.byCat[cat].unlocked+'/'+a.byCat[cat].total+'</h4>'
    +a.list.filter(function(x){return x.cat===cat}).map(function(x){
     return'<div style="font-size:12px">'+(x.unlocked?'✓':'○')+' '
      +esc(en?x.en:x.zh)+'・'+x.value+'/'+x.target+'</div>'}).join('')}).join('');
 return a}
if(typeof settle==='function'&&!settle.__achieve){var origSettle=settle;
 settle=function(win){var r=origSettle(win);setTimeout(render,80);return r};
 settle.__achieve=true}
window.OmniAchievements={analyze:analyze,render:render};
render();
var _collDeepSc=document.createElement('script');_collDeepSc.src='collection-deep.js';document.head.appendChild(_collDeepSc);
})();
