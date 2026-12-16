/* 卡牌圖鑑搜尋篩選深化（同步 src/collection/codex-search.mjs；docs/CODEX-SEARCH.md）：
   關鍵字／費用／稀有度／機制篩選與劇情融合，懶載不進首屏；只讀圖鑑與收藏、不改存檔。
   未見卡僅以編號／費用／稀有度檢索，名稱與敘述不揭露。 */
(function(){'use strict';
function esc(s){return String(s).replace(/[&<>"]/g,function(m){
 return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})}
var MECH=[['haste','速攻','Haste',['速攻']],['first-strike','先攻','First Strike',['先攻']],
 ['taunt','嘲諷','Taunt',['嘲諷']],['pierce','貫穿','Pierce',['貫穿']],
 ['veil','帷幕','Veil',['帷幕']],['flying','飛行','Flying',['飛行']],
 ['stealth','隱匿','Stealth',['隱匿']],['trap','陷阱','Trap',['陷阱']],
 ['environment','環境','Environment',['環境']],['seal','封緘','Seal',['封緘']],
 ['devotion','奉獻','Devotion',['奉獻']],
 ['shield','護盾','Shield',['護盾','神盾','屏障']],
 ['draw','抽牌／檢索','Draw / Search',['抽','檢索']],
 ['heal','治療','Heal',['治療','回復','恢復']]];
var RANK={cosmic:7,mythic:6,legendary:5,epic:4,rare:3,uncommon:2,common:1,
 UR:5,SSR:4,SR:3,R:2,N:1};
var state={keyword:'',cost:'all',rarity:'all',mechanism:'all',status:'all'};
function mechsOf(c){var hay=[c.kw||'',c.type||'',c.text||''].join(' ');
 return MECH.filter(function(m){return m[3].some(function(k){
  return hay.indexOf(k)>=0})}).map(function(m){return m[0]})}
function gather(){var coll=(typeof COLL!=='undefined'&&COLL)?COLL:{owned:{},seen:{}};
 var owned=coll.owned||{},seen=coll.seen||{};
 var codex=(typeof CODEX!=='undefined'?CODEX:[]).map(function(c){
  var st=owned[c.id]?'owned':seen[c.id]?'seen':'unseen';
  /* 未見不揭露名稱／敘述／關鍵字，僅編號、費用、稀有度可檢索 */
  return{id:c.id,name:st==='unseen'?'？？？':c.name,type:c.type||'未標示',
   rarity:c.rarity||'未標示',cost:typeof c.cost==='number'?c.cost:null,
   kw:st==='unseen'?'':(c.kw||''),text:st==='unseen'?'':(c.text||''),
   status:st,copies:st==='owned'?Math.max(1,owned[c.id].copies|0||1):0}});
 codex.forEach(function(c){c.mechanisms=mechsOf(c)});return codex}
function filter(codex,q){var terms=q.keyword.trim().toLowerCase().split(/\s+/)
  .filter(Boolean);
 var cards=codex.filter(function(c){
  if(q.cost!=='all'){if(c.cost==null)return false;
   if(/\+$/.test(q.cost)){if(c.cost<parseInt(q.cost,10))return false}
   else if(c.cost!==parseInt(q.cost,10))return false}
  if(q.rarity!=='all'&&c.rarity!==q.rarity)return false;
  if(q.mechanism!=='all'&&c.mechanisms.indexOf(q.mechanism)<0)return false;
  if(q.status!=='all'&&c.status!==q.status)return false;
  if(terms.length){var hay=[c.id,c.name,c.type,c.rarity,c.kw,c.text,
    c.mechanisms.map(function(id){var m=MECH.filter(function(x){
     return x[0]===id})[0];return m?m[1]+' '+m[2]+' '+m[0]:''}).join(' ')]
    .join(' ').toLowerCase();
   if(!terms.every(function(t){return hay.indexOf(t)>=0}))return false}
  return true}).sort(function(a,b){
   return((a.cost==null?99:a.cost)-(b.cost==null?99:b.cost))
    ||((RANK[b.rarity]||0)-(RANK[a.rarity]||0))||a.id.localeCompare(b.id)});
 var active=[];
 if(q.keyword.trim())active.push('關鍵字「'+q.keyword.trim()+'」');
 if(q.cost!=='all')active.push('費用 '+q.cost);
 if(q.rarity!=='all')active.push('稀有度 '+q.rarity);
 if(q.mechanism!=='all'){var m=MECH.filter(function(x){
   return x[0]===q.mechanism})[0];active.push('機制 '+(m?m[1]+' '+m[2]:q.mechanism))}
 if(q.status!=='all')active.push('狀態 '+q.status);
 return{total:codex.length,matched:cards.length,cards:cards,
  storyZh:'機制：圖鑑 '+codex.length+' 張，篩選（'
   +(active.length?active.join('、'):'無篩選')+'）命中 '+cards.length+' 張'
   +(codex.length&&!cards.length?'；無命中，不放寬條件、不捏造卡牌':'')
   +'。劇情：信使依郵戳、費用與封緘 Seal 的印記翻找郵袋，奉獻 Devotion 的卡在燈下排隊，JunAiKey 把命中的信件一封封攤在 Core Bastion 前。',
  storyEn:'Mechanic: codex '+codex.length+' cards, filters matched '
   +cards.length+(codex.length&&!cards.length
    ?'; no matches, conditions are not relaxed and no cards are invented':'')
   +'. Story: the courier searches the mailbag by postmark, cost and the mark of Seal; Devotion cards queue under the lamp as JunAiKey lays each matched letter before the Core Bastion.',
  valuesChanged:false,reward:null}}
function box(){var el=document.getElementById('codexsearchbox');if(el)return el;
 var anchor=document.getElementById('colldeepbox')
  ||document.getElementById('collinfo');
 if(!anchor||!anchor.parentNode)return null;
 el=document.createElement('div');el.id='codexsearchbox';
 anchor.parentNode.insertBefore(el,anchor.nextSibling);return el}
function opts(values,cur,allLabel){return '<option value="all"'
 +(cur==='all'?' selected':'')+'>'+esc(allLabel)+'</option>'
 +values.map(function(v){return '<option value="'+esc(v[0])+'"'
  +(cur===String(v[0])?' selected':'')+'>'+esc(v[1])+'</option>'}).join('')}
function render(){var el=box();if(!el)return null;
 var en=typeof LANG!=='undefined'&&LANG==='en';
 var codex=gather(),r=filter(codex,state);
 var costs=[],rarities=[];
 codex.forEach(function(c){if(c.cost!=null&&costs.indexOf(c.cost)<0)costs.push(c.cost);
  if(rarities.indexOf(c.rarity)<0)rarities.push(c.rarity)});
 costs.sort(function(a,b){return a-b});
 rarities.sort(function(a,b){return(RANK[b]||0)-(RANK[a]||0)});
 var sel='style="max-width:31%;margin:2px"';
 el.innerHTML='<h3>'+(en?'Codex Search':'圖鑑搜尋篩選')+'・'+r.matched+'/'
  +r.total+'</h3>'
  +'<input id="codexkw" type="search" value="'+esc(state.keyword)+'" '
  +'placeholder="'+(en?'Keyword: name / ID / text / Seal':'關鍵字：名稱／編號／敘述／封緘')
  +'" aria-label="'+(en?'Codex keyword':'圖鑑關鍵字')
  +'" style="width:100%;box-sizing:border-box;margin:2px 0">'
  +'<select id="codexcost" '+sel+' aria-label="'+(en?'Cost':'費用')+'">'
  +opts(costs.map(function(c){return[c,(en?'Cost ':'費用 ')+c]}),state.cost,
    en?'All costs':'全部費用')+'</select>'
  +'<select id="codexrarity" '+sel+' aria-label="'+(en?'Rarity':'稀有度')+'">'
  +opts(rarities.map(function(x){return[x,x]}),state.rarity,
    en?'All rarities':'全部稀有度')+'</select>'
  +'<select id="codexmech" '+sel+' aria-label="'+(en?'Mechanism':'機制')+'">'
  +opts(MECH.map(function(m){return[m[0],en?m[2]:m[1]+' '+m[2]]}),
    state.mechanism,en?'All mechanisms':'全部機制')+'</select>'
  +'<select id="codexstatus" '+sel+' aria-label="'+(en?'Status':'狀態')+'">'
  +opts([['owned',en?'Owned':'擁有'],['seen',en?'Seen':'見過'],
    ['unseen',en?'Unseen':'未見']],state.status,
    en?'All statuses':'全部狀態')+'</select>'
  +'<button id="codexclear" type="button">'+(en?'Clear':'清除篩選')+'</button>'
  +'<p style="font-size:13px;line-height:1.7" aria-live="polite">'
  +esc(en?r.storyEn:r.storyZh)+'</p>'
  +(r.cards.length?r.cards.slice(0,24).map(function(c){
     var m=c.mechanisms.map(function(id){var x=MECH.filter(function(y){
       return y[0]===id})[0];return x?(en?x[2]:x[1]):id}).join('／');
     return '<div style="font-size:12px">'
      +(c.status==='owned'?'✓':c.status==='seen'?'◐':'○')+' '+esc(c.name)
      +'・'+esc(c.id)+'・'+(c.cost==null?'—':c.cost)+(en?' cost':' 費')
      +'・'+esc(c.rarity)+(m?'・'+esc(m):'')
      +(c.status==='owned'?' ×'+c.copies:'')+'</div>'}).join('')
    +(r.matched>24?'<div style="font-size:12px">… '+(en?'showing 24 of '
      :'顯示前 24／')+r.matched+'</div>':'')
   :'<div style="font-size:12px">'+(en?'No matches.':'無命中。')+'</div>');
 var kw=document.getElementById('codexkw');
 if(kw)kw.addEventListener('input',function(){state.keyword=kw.value;
  var pos=kw.selectionStart;render();
  var again=document.getElementById('codexkw');
  if(again){again.focus();try{again.setSelectionRange(pos,pos)}catch(e){}}});
 [['codexcost','cost'],['codexrarity','rarity'],['codexmech','mechanism'],
  ['codexstatus','status']].forEach(function(pair){
   var s=document.getElementById(pair[0]);
   if(s)s.addEventListener('change',function(){state[pair[1]]=s.value;render()})});
 var clear=document.getElementById('codexclear');
 if(clear)clear.addEventListener('click',function(){
  state={keyword:'',cost:'all',rarity:'all',mechanism:'all',status:'all'};
  render()});
 return r}
if(typeof renderCollection==='function'&&!renderCollection.__codexSearch){
 var origRender=renderCollection;
 renderCollection=function(){var r=origRender();render();return r};
 renderCollection.__codexSearch=true}
window.OmniCodexSearch={filter:filter,render:render,state:function(){return state}};
render();
})();
