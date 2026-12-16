/* 牌組 ID（同步 src/decks/deck-id.mjs；docs/DECK-ID.md）：自組 8 槽／對手記錄／
   本機排行榜／一鍵分享，懶載不進首屏；只存本機、不蒐個資、不自動上傳。 */
(function(){'use strict';
var MAX=8,SLOT_KEY='omnicard.deckslots.v2',REC_KEY='omnicard.deckrecords.v1',DECK_KEY='omnicard.decks.v1';
function load(k){try{return window.OmniSave?OmniSave.load(k):JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function save(k,v){try{window.OmniSave?OmniSave.save(k,v):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
function canonical(counts,format){return (format||'standard')+'|'+Object.keys(counts||{}).filter(function(g){return counts[g]>0}).sort().map(function(g){return g+'x'+counts[g]}).join(',')}
function deckId(counts,format){var s=canonical(counts,format);if(s.indexOf('x')<0)return null;
 var h1=0x811c9dc5,h2=0x01000193;
 for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);h1=Math.imul(h1^c,0x01000193)>>>0;h2=Math.imul(h2^(c+i),0x85ebca6b)>>>0}
 return 'OMNI-DK-'+(h1.toString(36)+h2.toString(36)).toUpperCase().replace(/[^0-9A-Z]/g,'').padStart(8,'0').slice(0,8)}
function cleanCounts(counts){var o={};Object.keys(counts||{}).forEach(function(g){if(Number.isInteger(counts[g])&&counts[g]>0)o[g]=counts[g]});return o}
function normalizeSlots(input){var out=Array(MAX).fill(null);
 function put(i,name,counts,format){if(i>=MAX)return;var c=cleanCounts(counts);if(!Object.keys(c).length)return;
  out[i]={name:String(name||('自組牌組 '+(i+1))).slice(0,40),counts:c,format:format==='legacy'?'legacy':'standard',id:deckId(c,format)}}
 if(Array.isArray(input))input.slice(0,MAX).forEach(function(s,i){if(s)put(i,s.name,s.counts,s.format)});
 else if(input&&typeof input==='object')Object.keys(input).slice(0,MAX).forEach(function(name,i){put(i,name,input[name])});
 return out}
function slots(){var v=load(SLOT_KEY);
 if(!v){var old=load(DECK_KEY);v=old&&old.slots?normalizeSlots(old.slots):Array(MAX).fill(null);save(SLOT_KEY,v)}
 return normalizeSlots(v)}
function records(){var r=load(REC_KEY);return Array.isArray(r)?r:[]}
function leaderboard(recs){var map={};
 function add(d,won){if(!d||!d.id)return;var r=map[d.id]||(map[d.id]={id:d.id,name:d.name,counts:d.counts,format:d.format,games:0,wins:0});
  r.games++;if(won)r.wins++;r.name=d.name}
 (recs||[]).forEach(function(rec){add(rec.own,rec.win);add(rec.foe,!rec.win)});
 return Object.values(map).map(function(r){r.winRate=r.games?+(r.wins/r.games).toFixed(3):0;return r})
  .sort(function(a,b){return b.winRate-a.winRate||b.wins-a.wins||b.games-a.games||a.id.localeCompare(b.id)}).slice(0,10)}
function b64e(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function deckCode(name,counts){var main={};Object.keys(counts).sort().forEach(function(g){main[g]=counts[g]});
 return 'OMNI-DECK-1.'+b64e(JSON.stringify({v:1,name:String(name||'自訂牌組').slice(0,40),main:main}))}
function shareDeck(name,counts,format){
 var code=deckCode(name,counts),id=deckId(counts,format);
 var u=new URL(location.href);u.searchParams.set('ref','deck');u.searchParams.set('deck',code);u.hash='';
 var text='萬能卡牌 TCG 牌組「'+name+'」\n牌組 ID Deck ID：'+id+'\n牌組碼 Deck code：'+code+'\n'+u.toString();
 function done(){if(typeof toast==='function')toast('牌組已分享／複製 Deck shared/copied：'+id)}
 if(navigator.share)navigator.share({title:'萬能卡牌 TCG 牌組',text:text,url:u.toString()}).then(done,function(){});
 else if(navigator.clipboard)navigator.clipboard.writeText(text).then(done,function(){prompt('複製牌組分享',text)});
 else prompt('複製牌組分享',text)}
function currentDeck(){var d=load(DECK_KEY)||{};var fmt=(document.getElementById('bformat')||{}).value||'standard';
 return{name:String(d.name||'自訂牌組').slice(0,40),counts:cleanCounts(d.current),format:fmt}}
function render(){var box=document.getElementById('deckidbox');if(!box)return;
 var cur=currentDeck(),curId=deckId(cur.counts,cur.format),sl=slots(),recs=records(),board=leaderboard(recs);
 var foes=recs.slice().reverse().filter(function(r){return r.foe}).slice(0,5);
 box.innerHTML='<h3>牌組 ID Deck ID</h3>'
 +'<p style="font-size:12px">目前牌組「'+esc(cur.name)+'」：<b>'+(curId||'（尚未選牌）')+'</b> '
 +'<button type="button" data-dk-share="cur" '+(curId?'':'disabled')+'>一鍵分享 Share</button></p>'
 +'<h4>自組 8 套牌組 My Decks (8)</h4>'
 +sl.map(function(s,i){return '<div class="brow"><span>槽 '+(i+1)+'：'+(s?esc(s.name)+'・'+s.id+'（'+Object.values(s.counts).reduce(function(a,n){return a+n},0)+'/30）':'（空）')+'</span>'
  +'<button type="button" data-dk-save="'+i+'">存入</button>'
  +(s?'<button type="button" data-dk-load="'+i+'">載入</button><button type="button" data-dk-share="'+i+'">分享</button><button type="button" data-dk-del="'+i+'">刪除</button>':'')
  +'</div>'}).join('')
 +'<h4>排行榜牌組 Leaderboard（本機）</h4>'
 +(board.length?board.map(function(r,i){return '<div class="brow"><span>'+(i+1)+'. '+esc(r.name)+'・'+r.id+'・'+r.wins+'勝/'+r.games+'場（'+Math.round(r.winRate*100)+'%）</span>'
   +'<button type="button" data-dk-board="'+esc(r.id)+'">分享</button></div>'}).join(''):'<p style="font-size:12px">尚無對局記錄，完成一局後入榜。</p>')
 +'<h4>對手牌組記錄 Opponent Decks</h4>'
 +(foes.length?foes.map(function(r){return '<div style="font-size:12px">'+esc(r.foe.name)+'・'+(r.foe.id||'隨機牌組')+'・'+(r.win?'我方勝':'我方敗')+(r.turn?'・'+r.turn+' 回合':'')+'</div>'}).join(''):'<p style="font-size:12px">尚無對手記錄。</p>');
 box.querySelectorAll('[data-dk-save]').forEach(function(b){b.onclick=function(){var i=+b.dataset.dkSave,c=currentDeck();
  if(!Object.keys(c.counts).length)return toast('目前牌組是空的');
  var next=slots();next[i]={name:c.name,counts:c.counts,format:c.format,id:deckId(c.counts,c.format)};save(SLOT_KEY,next);render();toast('已存入槽 '+(i+1)+'：'+next[i].id)}});
 box.querySelectorAll('[data-dk-load]').forEach(function(b){b.onclick=function(){var s=slots()[+b.dataset.dkLoad];if(!s)return;
  var d=load(DECK_KEY)||{version:1};d.current=s.counts;d.name=s.name;save(DECK_KEY,d);
  var nm=document.getElementById('bname');if(nm)nm.value=s.name;
  var bf=document.getElementById('bformat');if(bf)bf.value=s.format;
  if(typeof renderBuilder==='function')renderBuilder();render();toast('已載入「'+s.name+'」'+s.id)}});
 box.querySelectorAll('[data-dk-del]').forEach(function(b){b.onclick=function(){var next=slots();next[+b.dataset.dkDel]=null;save(SLOT_KEY,next);render()}});
 box.querySelectorAll('[data-dk-share]').forEach(function(b){b.onclick=function(){
  if(b.dataset.dkShare==='cur'){var c=currentDeck();shareDeck(c.name,c.counts,c.format)}
  else{var s=slots()[+b.dataset.dkShare];if(s)shareDeck(s.name,s.counts,s.format)}}});
 box.querySelectorAll('[data-dk-board]').forEach(function(b){b.onclick=function(){
  var r=leaderboard(records()).find(function(x){return x.id===b.dataset.dkBoard});
  if(r&&r.counts)shareDeck(r.name,r.counts,r.format)}})}
/* 對局結算記錄：own/foe 由 newGame 的 G.deckMeta 提供（預組 main 裸卡號轉全域 ID） */
function nsCounts(main,pool){if(!main)return null;var ns=pool==='courier124'?'courier':pool==='cc01'?'courier':'dc01';var o={};
 Object.keys(main).forEach(function(id){o[id.includes(':')?id:ns+':'+id]=main[id]});return o}
function side(name,main,pool,format){var counts=main&&Object.keys(main).some(function(k){return k.includes(':')})?cleanCounts(main):nsCounts(main,pool);
 return{name:String(name||'未命名牌組').slice(0,40),counts:counts,format:format||'standard',id:counts?deckId(counts,format):null}}
if(typeof settle==='function'&&!settle.__deckId){var _settle=settle;
 settle=function(win){var fresh=typeof G!=='undefined'&&G&&!G.settled;_settle(win);
  if(!fresh||!G.deckMeta)return;var m=G.deckMeta;
  var rec={own:side(m.own,m.ownMain,m.pool,m.format),foe:side(m.foe,m.foeMain,m.pool,m.format),
   win:!!win,turn:G.turn||null,at:new Date().toISOString()};
  save(REC_KEY,records().concat([rec]).slice(-200));render()};
 settle.__deckId=true}
window.OmniDeckId={deckId:deckId,slots:slots,records:records,leaderboard:function(){return leaderboard(records())},
 shareDeck:shareDeck,render:render};
render();
})();
