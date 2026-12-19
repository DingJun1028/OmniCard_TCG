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
 return Object.values(map).map(function(r){r.winRate=r.games?+(r.wins/r.games).toFixed(3):0;
   var tr=deckTrend(recs,r.id);r.recentWinRate=tr.recentWinRate;r.delta=tr.delta;r.streak=tr.streak;r.trend=tr.label;return r})
  .sort(function(a,b){return b.winRate-a.winRate||b.wins-a.wins||b.games-a.games||a.id.localeCompare(b.id)}).slice(0,10)}
/* 排行榜深化（同步 src/decks/deck-id.mjs）：勝率趨勢／對手分析／一鍵挑戰 */
function deckTrend(recs,id,win){win=win||10;var seq=[];
 (recs||[]).forEach(function(rec){if(rec.own&&rec.own.id===id)seq.push({won:!!rec.win,at:rec.at||null});
  else if(rec.foe&&rec.foe.id===id)seq.push({won:!rec.win,at:rec.at||null})});
 function rate(a){return a.length?+(a.filter(function(x){return x.won}).length/a.length).toFixed(3):null}
 var recent=seq.slice(-win),prev=seq.slice(-win*2,-win);
 var rw=rate(recent),pw=rate(prev);
 var delta=rw!==null&&pw!==null?+((rw-pw)*100).toFixed(1):null,streak=0;
 for(var i=seq.length-1;i>=0;i--){if(i===seq.length-1)streak=seq[i].won?1:-1;
  else if((seq[i].won&&streak>0)||(!seq[i].won&&streak<0))streak+=streak>0?1:-1;else break}
 var label=seq.length<3?'insufficient':delta===null?'flat':delta>=10?'rising':delta<=-10?'falling':'flat';
 return{id:id,games:seq.length,wins:seq.filter(function(x){return x.won}).length,
  recentWinRate:rw,prevWinRate:pw,delta:delta,streak:streak,label:label,
  lastAt:seq.length?seq[seq.length-1].at:null}}
function opponentAnalysis(recs,limit){var map={};
 (recs||[]).forEach(function(rec){if(!rec.foe)return;var key=rec.foe.id||('name:'+rec.foe.name);
  var r=map[key]||(map[key]={id:rec.foe.id||null,name:rec.foe.name,counts:rec.foe.counts||null,
   format:rec.foe.format||'standard',games:0,myWins:0,turns:0,turnGames:0,lastAt:null});
  r.games++;if(rec.win)r.myWins++;r.name=rec.foe.name;if(rec.foe.counts)r.counts=rec.foe.counts;
  if(isFinite(rec.turn)){r.turns+=rec.turn;r.turnGames++}if(rec.at)r.lastAt=rec.at});
 var rows=Object.values(map).map(function(r){r.myWinRate=r.games?+(r.myWins/r.games).toFixed(3):0;
   r.avgTurn=r.turnGames?+(r.turns/r.turnGames).toFixed(1):null;return r})
  .sort(function(a,b){return b.games-a.games||a.myWinRate-b.myWinRate||a.name.localeCompare(b.name)});
 var eligible=rows.filter(function(r){return r.games>=2});
 return{total:rows.reduce(function(s,r){return s+r.games},0),distinct:rows.length,
  rows:rows.slice(0,limit||10),mostFaced:rows[0]||null,
  hardest:eligible.length?eligible.slice().sort(function(a,b){return a.myWinRate-b.myWinRate||b.games-a.games})[0]:null}}
function challengePlan(row){if(!row||!row.counts)return{ok:false,reason:'無牌組內容（隨機牌組不可挑戰）'};
 var total=Object.values(row.counts).reduce(function(s,n){return s+(Number.isInteger(n)?n:0)},0);
 if(total!==30)return{ok:false,reason:'主牌組須 30 張（現 '+total+'）'};
 var id=deckId(row.counts,row.format);
 if(row.id&&row.id!==id)return{ok:false,reason:'牌組 ID 與內容不符，拒絕挑戰'};
 return{ok:true,foe:{name:String(row.name||'排行榜牌組').slice(0,40),id:id,counts:row.counts,
  format:row.format==='legacy'?'legacy':'standard'}}}
function rankStory(row){var map={
  rising:'機制：近況勝率上升，封緘節奏成形。劇情：信使的郵路越走越順，Core Bastion 前的信標逐封點亮。',
  falling:'機制：近況勝率下滑，檢視費用曲線與奉獻時機。劇情：郵路遇上逆風，JunAiKey 提醒先守主堡再談反擊。',
  insufficient:'機制：樣本不足（<3 場），不下結論。劇情：第一封信才剛寄出，郵戳未乾，不急著定版。',
  flat:'機制：勝率持平，穩定送達。劇情：郵路如常，封緘與奉獻各守其位。'};
 return map[row&&row.trend]||map.flat}
function trendText(r){var arrow=r.trend==='rising'?'▲':r.trend==='falling'?'▼':'—';
 return arrow+' 近10場 '+(r.recentWinRate===null?'—':Math.round(r.recentWinRate*100)+'%')
  +(r.delta===null?'':'（'+(r.delta>0?'+':'')+r.delta+'pp）')
  +(r.streak>1?'・'+r.streak+'連勝':r.streak<-1?'・'+(-r.streak)+'連敗':'')}
function foeCards(counts){var pools={'courier:':typeof COURIER124_POOL!=='undefined'?COURIER124_POOL:[],
   'omni:':typeof OMNI68_POOL!=='undefined'?OMNI68_POOL:[],'dc01:':typeof DC01_POOL!=='undefined'?DC01_POOL:[]};
 var deck=[],missing=[];
 Object.keys(counts).forEach(function(gid){var ns=Object.keys(pools).find(function(p){return gid.indexOf(p)===0});
  var bare=ns?gid.slice(ns.length):gid;
  var card=ns?pools[ns].find(function(c){return c.id===bare}):null;
  if(!card&&typeof CC01_POOL!=='undefined')card=CC01_POOL.find(function(c){return c.id===bare});
  if(!card){missing.push(gid);return}
  for(var i=0;i<counts[gid];i++)deck.push(Object.assign({},card))});
 return{deck:deck,missing:missing}}
function challengeDeck(row){var plan=challengePlan(row);
 if(!plan.ok)return toast('無法挑戰：'+plan.reason);
 var built=foeCards(plan.foe.counts);
 if(built.missing.length||built.deck.length!==30)
  return toast('無法挑戰：未知卡牌 '+built.missing.join('、'));
 if(typeof newGame!=='function'||typeof G==='undefined')return toast('對戰尚未就緒');
 newGame();
 var deck=built.deck;
 for(var i=deck.length-1;i>0;i--){var j=Math.floor(gameRandom()*(i+1));var t=deck[i];deck[i]=deck[j];deck[j]=t}
 G.e.deck=deck;G.e.hand=[];for(var k=0;k<5;k++)G.e.hand.push(G.e.deck.pop());
 G.e.awakening=[];G.e.side=[];G.e.units=[];G.e.traps=[];G.e.grave=[];
 if(G.deckMeta){G.deckMeta.foe=plan.foe.name;G.deckMeta.foeMain=plan.foe.counts;G.deckMeta.format=plan.foe.format}
 if(typeof aiMulligan==='function')aiMulligan();
 if(typeof log==='function')log('一鍵挑戰排行榜牌組「'+plan.foe.name+'」'+plan.foe.id+'——機制：以完整 30 張原牌組出戰。劇情：信使向榜首郵路下戰書，Core Bastion 前見真章。',
  'Challenging leaderboard deck "'+plan.foe.name+'" '+plan.foe.id);
 if(typeof goBattlefield==='function')goBattlefield();
 if(typeof render==='function')render();
 toast('挑戰「'+plan.foe.name+'」'+plan.foe.id)}
function b64e(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function deckCode(name,counts,format){var main={};Object.keys(counts).sort().forEach(function(g){main[g]=counts[g]});
 return 'OMNI-DECK-1.'+b64e(JSON.stringify({v:2,name:String(name||'自訂牌組').slice(0,40),
  format:format==='legacy'?'legacy':'standard',id:deckId(main,format),main:main}))}
function shareDeck(name,counts,format){
 var code=deckCode(name,counts,format),id=deckId(counts,format);
 var u=new URL(location.href);u.searchParams.set('ref','deck');u.searchParams.set('deck',code);u.hash='';
 var text='萬能卡牌 TCG 牌組「'+name+'」\n牌組 ID Deck ID：'+id+'\n牌組碼 Deck code：'+code+'\n'+u.toString();
 function done(){if(typeof toast==='function')toast('牌組已分享／複製 Deck shared/copied：'+id)}
 if(navigator.share)navigator.share({title:'萬能卡牌 TCG 牌組',text:text,url:u.toString()}).then(done,function(){});
 else if(navigator.clipboard)navigator.clipboard.writeText(text).then(done,function(){prompt('複製牌組分享',text)});
 else prompt('複製牌組分享',text)}

/* 8 套備份匯入匯出＋分享落地預覽（同步 src/decks/deck-id.mjs） */
function fnv(str){var h=0x811c9dc5;for(var i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),0x01000193)>>>0;
 return h.toString(16).padStart(8,'0')}
function exportBackup(){var norm=slots();
 var body={kind:'omnicard-deckslots',v:1,exportedAt:new Date().toISOString(),
  slots:norm.map(function(x){return x&&{name:x.name,format:x.format,id:x.id,counts:x.counts}})};
 body.checksum=fnv(JSON.stringify(body.slots));return body}
function parseBackup(text){var d;try{d=JSON.parse(text)}catch(e){return{ok:false,reason:'備份檔不是合法 JSON'}}
 if(!d||d.kind!=='omnicard-deckslots')return{ok:false,reason:'不是 8 套牌組備份檔'};
 if(d.v!==1)return{ok:false,reason:'不支援的備份版本 v'+d.v};
 if(!Array.isArray(d.slots)||d.slots.length>MAX)return{ok:false,reason:'備份槽位須為至多 8 槽陣列'};
 if(d.checksum&&d.checksum!==fnv(JSON.stringify(d.slots)))return{ok:false,reason:'備份 checksum 不符，檔案可能損毀'};
 for(var i=0;i<d.slots.length;i++){var x=d.slots[i];if(!x)continue;
  if(!x.counts||typeof x.counts!=='object')return{ok:false,reason:'備份槽缺少牌組內容'};
  if(x.id&&x.id!==deckId(x.counts,x.format))return{ok:false,reason:'牌組 ID 與內容不符：'+x.id}}
 var norm=normalizeSlots(d.slots);
 return{ok:true,slots:norm,exportedAt:d.exportedAt||null,filled:norm.filter(Boolean).length}}
function importPlan(cur,inc,mode){cur=normalizeSlots(cur);inc=normalizeSlots(inc);
 var rows=inc.map(function(x,i){return{slot:i+1,incoming:x,current:cur[i],
  action:!x?(mode==='replace'&&cur[i]?'clear':'skip-empty'):!cur[i]?'fill'
   :cur[i].id===x.id?'same':mode==='replace'?'overwrite':'skip-conflict'}});
 var next=cur.map(function(c,i){return rows[i].action==='fill'||rows[i].action==='overwrite'?inc[i]
  :rows[i].action==='clear'?null:c});
 function count(a){return rows.filter(function(r){return r.action===a}).length}
 return{mode:mode,rows:rows,next:next,summary:{fill:count('fill'),overwrite:count('overwrite'),
  clear:count('clear'),same:count('same'),skipped:count('skip-conflict')+count('skip-empty')}}}
function b64d(str){str=str.replace(/-/g,'+').replace(/_/g,'/');while(str.length%4)str+='=';
 return decodeURIComponent(escape(atob(str)))}
function decodeDeckCode(code){var raw=String(code||'').trim();
 if(raw.indexOf('OMNI-DECK-1.')!==0)return{ok:false,reason:'須以 OMNI-DECK-1. 開頭'};
 var d;try{d=JSON.parse(b64d(raw.slice(12)))}catch(e){return{ok:false,reason:'牌組碼損毀，無法解析'}}
 if(!d||(d.v!==1&&d.v!==2)||!d.main||typeof d.main!=='object'||Array.isArray(d.main))
  return{ok:false,reason:'牌組碼格式不合法'};
 var format=d.format==='legacy'?'legacy':'standard',counts={},total=0,gids=Object.keys(d.main);
 for(var i=0;i<gids.length;i++){var gid=gids[i],n=d.main[gid];
  if(!/^(courier|omni|dc01|cc01):[A-Za-z0-9-]+$/.test(gid)||!Number.isInteger(n)||n<1)
   return{ok:false,reason:'不合法卡號或張數：'+gid};
  counts[gid]=n;total+=n}
 var id=deckId(counts,format);
 if(d.id&&d.id!==id)return{ok:false,reason:'牌組 ID 與內容不符，拒絕預覽'};
 return{ok:true,name:String(d.name||'匯入牌組').slice(0,40),counts:counts,format:format,id:id,
  total:total,complete:total===30,legacyCode:d.v===1,kinds:gids.length}}
function landingPreview(){try{var q=new URLSearchParams(location.search);
 if(q.get('ref')!=='deck'||!q.get('deck'))return null;
 var p=decodeDeckCode(q.get('deck'));if(p.ok)p.code=q.get('deck');return p}catch(e){return null}}
var pendingBackup=null;
function backupHtml(){var h='<h4>8 套備份 Backup</h4><p style="font-size:12px">'
 +'<button type="button" data-dk-export>匯出 8 套備份 Export</button> '
 +'<label>匯入備份 <input type="file" data-dk-import accept="application/json,.json"></label></p>'
 +'<div data-dk-backup-preview style="font-size:12px"></div>';
 return h}
function landingHtml(){var p=landingPreview();if(!p)return '';
 if(!p.ok)return '<h4>分享牌組預覽 Shared Deck</h4><p style="font-size:12px">✗ '+esc(p.reason)+'</p>';
 return '<h4>分享牌組預覽 Shared Deck（未覆寫目前牌組）</h4>'
  +'<p style="font-size:12px">「'+esc(p.name)+'」・'+p.id+'・'+(p.format==='legacy'?'Legacy':'Standard')
  +'・'+p.total+'/30 張・'+p.kinds+' 種卡'+(p.legacyCode?'・舊版牌組碼（賽制預設 Standard）':'')
  +(p.complete?'':'・未滿 30 張')+'<br>機制：先預覽再決定匯入或存槽。劇情：信使拆封前先核郵戳，Core Bastion 不收來路不明的牌組。</p>'
  +'<p><button type="button" data-dk-landing-import>預覽匯入 Preview import</button> '
  +'<button type="button" data-dk-landing-save>存入空槽 Save to empty slot</button> '
  +(p.complete?'<button type="button" data-dk-landing-challenge>一鍵挑戰 Challenge</button>':'')+'</p>'}
function opponentHtml(recs){var a=opponentAnalysis(recs,5);
 if(!a.rows.length)return '<p style="font-size:12px">尚無對手分析，完成一局後產生。</p>';
 var head='<p style="font-size:12px">共 '+a.total+' 場・'+a.distinct+' 套對手牌組'
  +(a.mostFaced?'・最常遇「'+esc(a.mostFaced.name)+'」（'+a.mostFaced.games+' 場）':'')
  +(a.hardest?'・最難打「'+esc(a.hardest.name)+'」（我方勝率 '+Math.round(a.hardest.myWinRate*100)+'%）':'')+'</p>';
 return head+a.rows.map(function(r){return '<div class="brow"><span>'+esc(r.name)+'・'+(r.id||'隨機牌組')
  +'・我方 '+r.myWins+'勝/'+r.games+'場（'+Math.round(r.myWinRate*100)+'%）'
  +(r.avgTurn?'・平均 '+r.avgTurn+' 回合':'')+'</span>'
  +(r.id&&r.counts?'<button type="button" data-dk-foe="'+esc(r.id)+'">一鍵挑戰</button>':'')+'</div>'}).join('')}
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
 +landingHtml()+backupHtml()
 +'<h4>排行榜牌組 Leaderboard（本機・勝率趨勢）</h4>'
 +(board.length?board.map(function(r,i){return '<div class="brow"><span>'+(i+1)+'. '+esc(r.name)+'・'+r.id+'・'+r.wins+'勝/'+r.games+'場（'+Math.round(r.winRate*100)+'%）<br><small>'+esc(trendText(r))+'｜'+esc(rankStory(r))+'</small></span>'
   +'<button type="button" data-dk-challenge="'+esc(r.id)+'">一鍵挑戰</button>'
   +'<button type="button" data-dk-board="'+esc(r.id)+'">分享</button></div>'}).join(''):'<p style="font-size:12px">尚無對局記錄，完成一局後入榜。</p>')
 +'<h4>對手牌組分析 Opponent Analysis</h4>'+opponentHtml(recs)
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
  if(r&&r.counts)shareDeck(r.name,r.counts,r.format)}});
 box.querySelectorAll('[data-dk-challenge]').forEach(function(b){b.onclick=function(){
  var r=leaderboard(records()).find(function(x){return x.id===b.dataset.dkChallenge});
  if(r)challengeDeck(r)}});
 box.querySelectorAll('[data-dk-foe]').forEach(function(b){b.onclick=function(){
  var r=opponentAnalysis(records()).rows.find(function(x){return x.id===b.dataset.dkFoe});
  if(r)challengeDeck(r)}});
 var ex=box.querySelector('[data-dk-export]');if(ex)ex.onclick=function(){
  var blob=new Blob([JSON.stringify(exportBackup(),null,2)],{type:'application/json'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='omnicard-deckslots-backup.json';a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href)},1000);toast('8 套備份已匯出')};
 var imp=box.querySelector('[data-dk-import]');if(imp)imp.onchange=function(){
  var f=imp.files&&imp.files[0];if(!f)return;
  f.text().then(function(text){var p=parseBackup(text),pv=box.querySelector('[data-dk-backup-preview]');
   if(!p.ok){pendingBackup=null;pv.innerHTML='✗ '+esc(p.reason);return}
   pendingBackup=p;var fill=importPlan(slots(),p.slots,'fill'),rep=importPlan(slots(),p.slots,'replace');
   pv.innerHTML='備份預覽：'+p.filled+'/8 套'+(p.exportedAt?'・匯出於 '+esc(p.exportedAt):'')
    +'<br>填空匯入：填入 '+fill.summary.fill+'、相同 '+fill.summary.same+'、跳過衝突 '+fill.summary.skipped
    +'<br>覆蓋匯入：覆寫 '+rep.summary.overwrite+'、清空 '+rep.summary.clear
    +'<br><button type="button" data-dk-apply="fill">填空匯入（不覆寫）</button> '
    +'<button type="button" data-dk-apply="replace">覆蓋全部匯入</button> '
    +'<button type="button" data-dk-apply="cancel">取消</button>';
   pv.querySelectorAll('[data-dk-apply]').forEach(function(b){b.onclick=function(){
    if(b.dataset.dkApply==='cancel'||!pendingBackup){pendingBackup=null;render();return}
    var plan=importPlan(slots(),pendingBackup.slots,b.dataset.dkApply);
    save(SLOT_KEY,plan.next);pendingBackup=null;render();
    toast('8 套備份已匯入（'+b.dataset.dkApply+'）')}})})};
 var li=box.querySelector('[data-dk-landing-import]');if(li)li.onclick=function(){var p=landingPreview();if(!p||!p.ok)return;
  var inp=document.getElementById('bcode');if(inp)inp.value=p.code;
  var bf=document.getElementById('bformat');if(bf)bf.value=p.format;
  if(typeof builderImport==='function')builderImport()};
 var ls=box.querySelector('[data-dk-landing-save]');if(ls)ls.onclick=function(){var p=landingPreview();if(!p||!p.ok)return;
  var next=slots(),i=next.indexOf(null);
  if(i<0)return toast('8 槽已滿，請先刪除一槽或用備份匯入覆蓋');
  next[i]={name:p.name,counts:p.counts,format:p.format,id:p.id};save(SLOT_KEY,next);render();
  toast('已存入槽 '+(i+1)+'：'+p.id)};
 var lc=box.querySelector('[data-dk-landing-challenge]');if(lc)lc.onclick=function(){var p=landingPreview();
  if(p&&p.ok)challengeDeck({name:p.name,counts:p.counts,format:p.format,id:p.id})};
}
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
 deckTrend:function(id){return deckTrend(records(),id)},
 opponentAnalysis:function(){return opponentAnalysis(records())},
 challengePlan:challengePlan,challengeDeck:challengeDeck,rankStory:rankStory,
 shareDeck:shareDeck,render:render,exportBackup:exportBackup,parseBackup:parseBackup,
 importPlan:importPlan,decodeDeckCode:decodeDeckCode,landingPreview:landingPreview};
render();
var _curveSc=document.createElement('script');_curveSc.src='deck-curve.js';document.head.appendChild(_curveSc);
var _zoomSc=document.createElement('script');_zoomSc.src='card-zoom.js';document.head.appendChild(_zoomSc);
})();
