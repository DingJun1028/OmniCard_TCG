/* 收藏圖鑑深化（同步 src/collection/collection-deep.mjs；docs/COLLECTION-DEEP.md）：
   完成度／缺卡清單／陣營收集與劇情融合，懶載不進首屏；只讀本機收藏、不改存檔、不發獎勵。 */
(function(){'use strict';
function esc(s){return String(s).replace(/[&<>"]/g,function(m){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
var RANK={cosmic:7,mythic:6,legendary:5,epic:4,rare:3,uncommon:2,common:1,
 UR:5,SSR:4,SR:3,R:2,N:1};
/* 陣營對照表（同步 sets/omnicard-68/cards.json 分母 53；未列者歸未標示，不捏造） */
var FACTION={"OMNI-CORE-01":"JunAiKey 萬能代理","DC01-001":"檔案主義者",
 "DC01-002":"奧林帕斯","DC01-003":"奧林帕斯","DC01-004":"奧林帕斯",
 "DC01-005":"暗網","DC01-006":"奧林帕斯","DC01-007":"奧林帕斯",
 "DC01-008":"奧林帕斯","DC01-009":"奧林帕斯","DC01-010":"奧林帕斯",
 "DC01-021":"奧林帕斯","DC01-022":"奧林帕斯","DC01-031":"奧林帕斯",
 "DC01-032":"奧林帕斯","DC01-041":"奧林帕斯","DC01-051":"奧林帕斯",
 "HERALD-HERMES-DAWN":"奧林帕斯","HERALD-HERMES-CRIMSON":"奧林帕斯",
 "HERALD-APOLLO-ARCHER":"奧林帕斯","HERALD-ATHENA-SHIELD":"奧林帕斯",
 "HERALD-HERMES-DUAL":"奧林帕斯","OMNICARD-001":"JunAiKey 萬能代理",
 "EVENT-DATA-STREAM-BREAK":"JunAiKey 萬能代理",
 "EVENT-ARTISAN-INTENT":"JunAiKey 萬能代理",
 "PROBLEM-DATA-STREAM-BREAK":"JunAiKey 萬能代理",
 "PROBLEM-ARTISAN-INTENT":"JunAiKey 萬能代理",
 "SOLUTION-DATA-STREAM-BREAK":"萬能代理","SOLUTION-ARTISAN-INTENT":"萬能代理",
 "EVENT-ENTROPY-SURGE":"JunAiKey 萬能代理","EVENT-MEMORY-LEAK":"JunAiKey 萬能代理",
 "EVENT-SIGNAL-JAM":"JunAiKey 萬能代理","EVENT-TRUST-FRACTURE":"JunAiKey 萬能代理",
 "EVENT-GOLDEN-LEDGER":"JunAiKey 萬能代理","EVENT-TIME-DRIFT":"JunAiKey 萬能代理",
 "EVENT-EARTH-TREMOR":"JunAiKey 萬能代理","EVENT-SPIRIT-RESONANCE":"JunAiKey 萬能代理",
 "PROBLEM-ENTROPY-SURGE":"JunAiKey 萬能代理","SOLUTION-ENTROPY-SURGE":"萬能代理",
 "PROBLEM-MEMORY-LEAK":"JunAiKey 萬能代理","SOLUTION-MEMORY-LEAK":"萬能代理",
 "PROBLEM-SIGNAL-JAM":"JunAiKey 萬能代理","SOLUTION-SIGNAL-JAM":"萬能代理",
 "PROBLEM-TRUST-FRACTURE":"JunAiKey 萬能代理",
 "SOLUTION-TRUST-FRACTURE":"萬能代理","PROBLEM-GOLDEN-LEDGER":"JunAiKey 萬能代理",
 "SOLUTION-GOLDEN-LEDGER":"萬能代理","PROBLEM-TIME-DRIFT":"JunAiKey 萬能代理",
 "SOLUTION-TIME-DRIFT":"萬能代理","PROBLEM-EARTH-TREMOR":"JunAiKey 萬能代理",
 "SOLUTION-EARTH-TREMOR":"萬能代理","PROBLEM-SPIRIT-RESONANCE":"JunAiKey 萬能代理",
 "SOLUTION-SPIRIT-RESONANCE":"萬能代理"};
function pct(n,d){return d?Math.round(n/d*1000)/10:0}
function groupBy(codex,owned,seen,keyOf){var groups={},order=[];
 codex.forEach(function(c){var key=keyOf(c)||'未標示';
  if(!groups[key]){groups[key]={key:key,total:0,owned:0,seen:0,missing:[]};
   order.push(key)}
  var g=groups[key];g.total++;
  if(owned[c.id])g.owned++;else{if(seen[c.id])g.seen++;g.missing.push(c.id)}});
 return order.map(function(k){var g=groups[k];
  g.missingCount=g.total-g.owned;g.percent=pct(g.owned,g.total);
  g.complete=g.owned>=g.total;return g})
  .sort(function(a,b){return b.percent-a.percent||b.total-a.total
   ||a.key.localeCompare(b.key)})}
function analyze(input){input=input||{};
 var codex=(Array.isArray(input.codex)?input.codex:[])
  .filter(function(c){return c&&typeof c.id==='string'&&c.id});
 var owned=(input.owned&&typeof input.owned==='object')?input.owned:{};
 var seen=(input.seen&&typeof input.seen==='object')?input.seen:{};
 var total=codex.length;
 var ownedCards=codex.filter(function(c){return owned[c.id]});
 var seenCards=codex.filter(function(c){return seen[c.id]&&!seen[c.id].trial});
 var copies=ownedCards.reduce(function(s,c){
  return s+Math.max(1,(owned[c.id].copies|0)||1)},0);
 var duplicates=ownedCards.filter(function(c){return (owned[c.id].copies|0)>1});
 var missing=codex.filter(function(c){return !owned[c.id]}).map(function(c){
  return{id:c.id,name:c.name||c.id,rarity:c.rarity||'未標示',
   faction:c.faction||'未標示',pool:c.pool||'未標示',seen:!!seen[c.id]}})
  .sort(function(a,b){return (b.seen-a.seen)
   ||((RANK[b.rarity]||0)-(RANK[a.rarity]||0))||a.id.localeCompare(b.id)});
 var byFaction=groupBy(codex,owned,seen,function(c){return c.faction});
 var byRarity=groupBy(codex,owned,seen,function(c){return c.rarity})
  .sort(function(a,b){return (RANK[b.key]||0)-(RANK[a.key]||0)});
 var byPool=groupBy(codex,owned,seen,function(c){return c.pool});
 var completeFactions=byFaction.filter(function(g){return g.complete}).length;
 var closestFaction=byFaction.filter(function(g){return !g.complete})
  .sort(function(a,b){return a.missingCount-b.missingCount
   ||b.percent-a.percent||a.key.localeCompare(b.key)})[0]||null;
 var percent=pct(ownedCards.length,total);
 var complete=total>0&&ownedCards.length>=total;
 var topMissing=missing.slice(0,5);
 var storyZh=total===0
  ?'機制：圖鑑分母為空，無法判讀完成度，不捏造進度。劇情：郵袋尚未開啟，JunAiKey 在 Core Bastion 前等第一張卡歸冊。'
  :'機制：圖鑑完成度 '+ownedCards.length+'/'+total+'（'+percent+'%），見過 '
   +seenCards.length+'、缺卡 '+missing.length+'、重複卡 '+duplicates.length
   +' 種（總張數 '+copies+'）；陣營全收集 '+completeFactions+'/'+byFaction.length
   +(closestFaction?'，最接近全收集「'+closestFaction.key+'」（缺 '
     +closestFaction.missingCount+'）':'，全陣營收集完成')
   +(topMissing.length?'，缺卡優先（見過優先、高稀有度優先）：'
     +topMissing.map(function(m){return m.name+(m.seen?'（見過）':'（未見）')})
      .join('、'):'')
   +'。劇情：每一張歸冊的卡都是信使郵路上的郵戳——封緘 Seal 鎖住缺口、奉獻 Devotion 換取歸途，JunAiKey 把散落維度的信件一封封收回 Core Bastion。'
   +(!ownedCards.length&&!seenCards.length
     ?'尚無收藏記錄，圖鑑待第一場對局掉落後開始累積，不捏造進度。':'');
 var storyEn=total===0
  ?'Mechanic: the codex denominator is empty; completion cannot be judged. Story: the mailbag is still sealed, and JunAiKey waits before the Core Bastion for the first card.'
  :'Mechanic: codex completion '+ownedCards.length+'/'+total+' ('+percent+'%), seen '
   +seenCards.length+', missing '+missing.length+', duplicate kinds '
   +duplicates.length+' ('+copies+' copies total); factions complete '
   +completeFactions+'/'+byFaction.length
   +(closestFaction?', closest faction "'+closestFaction.key+'" ('
     +closestFaction.missingCount+' missing)':', all factions complete')
   +(topMissing.length?'; priority missing (seen first, higher rarity first): '
     +topMissing.map(function(m){return m.id+(m.seen?' (seen)':' (unseen)')})
      .join(', '):'')
   +'. Story: every filed card is a stamp on the courier route — Seal holds the gap, Devotion buys the way home, and JunAiKey gathers scattered letters back to the Core Bastion.'
   +(!ownedCards.length&&!seenCards.length
     ?' No collection records yet; the codex starts with the first match drop.':'');
 return{total:total,owned:ownedCards.length,seen:seenCards.length,
  unseen:total-seenCards.length,missingCount:missing.length,percent:percent,
  copies:copies,duplicateKinds:duplicates.length,
  extraCopies:copies-ownedCards.length,complete:complete,missing:missing,
  byFaction:byFaction,byRarity:byRarity,byPool:byPool,
  completeFactions:completeFactions,closestFaction:closestFaction,
  storyZh:storyZh,storyEn:storyEn,valuesChanged:false,reward:null}}
function gather(){
 var codex=(typeof CODEX!=='undefined'?CODEX:[]).map(function(c){
  return{id:c.id,name:c.name,rarity:c.rarity,
   faction:c.faction||FACTION[c.id]||'未標示',pool:'omnicard68'}});
 var coll=(typeof COLL!=='undefined'&&COLL)?COLL:{owned:{},seen:{}};
 return{codex:codex,owned:coll.owned||{},seen:coll.seen||{}}}
function box(){var el=document.getElementById('colldeepbox');if(el)return el;
 var anchor=document.getElementById('collinfo');
 if(!anchor||!anchor.parentNode)return null;
 el=document.createElement('div');el.id='colldeepbox';
 el.setAttribute('aria-live','polite');el.setAttribute('aria-label','收藏圖鑑深化');
 anchor.parentNode.insertBefore(el,anchor.nextSibling);return el}
function render(){var a=analyze(gather()),el=box();if(!el)return a;
 var en=typeof LANG!=='undefined'&&LANG==='en';
 el.innerHTML='<h3>'+(en?'Codex Deep Dive':'收藏圖鑑深化')+'・'
  +a.owned+'/'+a.total+'（'+a.percent+'%）</h3>'
  +'<p style="font-size:13px;line-height:1.7">'+esc(en?a.storyEn:a.storyZh)+'</p>'
  +'<h4>'+(en?'By Faction':'陣營收集')+' '+a.completeFactions+'/'
  +a.byFaction.length+'</h4>'
  +a.byFaction.map(function(g){return'<div style="font-size:12px">'
    +(g.complete?'✓':'○')+' '+esc(g.key)+'・'+g.owned+'/'+g.total
    +'（'+g.percent+'%）</div>'}).join('')
  +'<h4>'+(en?'Missing ('+a.missingCount+')':'缺卡清單（'+a.missingCount+'）')
  +'</h4>'
  +(a.missing.length?a.missing.slice(0,12).map(function(m){
    return'<div style="font-size:12px">'+(m.seen?'◐':'○')+' '
     +esc(en?m.id:m.name)+'・'+esc(m.rarity)+'・'+esc(m.faction)+'・'
     +(m.seen?(en?'seen':'見過'):(en?'unseen':'未見'))+'</div>'}).join('')
   +'<div style="font-size:12px">…</div>'
   :'<div style="font-size:12px">'+(en?'Codex complete.':'圖鑑滿冊。')+'</div>');
 return a}
if(typeof renderCollection==='function'&&!renderCollection.__collDeep){
 var origRender=renderCollection;
 renderCollection=function(){var r=origRender();render();return r};
 renderCollection.__collDeep=true}
window.OmniCollectionDeep={analyze:analyze,render:render};
var _codexSearchSc=document.createElement('script');_codexSearchSc.src='codex-search.js';document.head.appendChild(_codexSearchSc);
render();
})();
