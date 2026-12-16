/* 構築器曲線分析（同步 src/decks/deck-curve.mjs；docs/DECK-CURVE.md）：
   費用曲線／陣營佔比／機制覆蓋／劇情融合建議，懶載不進首屏；只分析不改牌組。 */
(function(){'use strict';
var MECH=[['速攻','Haste',['速攻']],['先攻','First Strike',['先攻']],['嘲諷','Taunt',['嘲諷']],
 ['貫穿','Pierce',['貫穿']],['帷幕','Veil',['帷幕']],['飛行','Flying',['飛行']],
 ['隱匿','Stealth',['隱匿']],['陷阱','Trap',['陷阱']],['環境','Environment',['環境']],
 ['封緘','Seal',['封緘']],['奉獻','Devotion',['奉獻']],['護盾','Shield',['護盾','神盾','屏障']],
 ['抽牌／檢索','Draw / Search',['抽','檢索']],['治療','Heal',['治療','回復','恢復']]];
var GROUPS=[['進攻','Offense',[0,3,5,1]],['防守','Defense',[2,11,7,13]],
 ['干擾','Disruption',[9,6,4]],['資源','Resources',[12,10]]];
function esc(s){return String(s).replace(/[&<>"']/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]})}
function catalog(){var map=new Map();
 function add(pool,ns,poolName){(pool||[]).forEach(function(c){
  if(!String(c.type).includes('覺醒'))map.set(ns+':'+c.id,Object.assign({},c,{pool:poolName,gid:ns+':'+c.id}))})}
 add(typeof COURIER124_POOL!=='undefined'?COURIER124_POOL:[],'courier','courier124');
 add(typeof OMNI68_POOL!=='undefined'?OMNI68_POOL:[],'omni','omnicard68');
 add(typeof DC01_POOL!=='undefined'?DC01_POOL:[],'dc01','dc01');return map}
function factionOf(c){var raw=String(c.faction||'').trim();
 if(raw)return raw.split('·')[0].trim()||raw;
 if(c.pool==='omnicard68')return 'OmniCard・萬能元鑰';
 if(c.pool==='dc01')return '維度信使・DC01';
 return '維度信使'}
function pct(n,t){return t?+(n/t*100).toFixed(1):0}
function analyze(counts,cat){var curve=[0,0,0,0,0,0,0,0],fac={},types={},mech=MECH.map(function(){return 0});
 var total=0,sum=0,unknown=0,costs=[];
 Object.keys(counts||{}).forEach(function(gid){var n=counts[gid];
  if(!Number.isInteger(n)||n<1)return;var c=cat.get(gid);
  if(!c){unknown+=n;return}var cost=Math.max(0,Number(c.cost)||0);
  total+=n;sum+=cost*n;curve[Math.min(7,cost)]+=n;
  for(var i=0;i<n;i++)costs.push(cost);
  fac[factionOf(c)]=(fac[factionOf(c)]||0)+n;
  types[c.type||'未標類型']=(types[c.type||'未標類型']||0)+n;
  var hay=(c.kw||'')+' '+(c.type||'')+' '+(c.text||'');
  MECH.forEach(function(m,i){if(m[2].some(function(k){return hay.includes(k)}))mech[i]+=n})});
 costs.sort(function(a,b){return a-b});
 var low=curve[0]+curve[1]+curve[2],mid=curve[3]+curve[4],high=curve[5]+curve[6]+curve[7];
 var avg=total?+(sum/total).toFixed(2):0;
 var gaps=[1,2,3,4,5].filter(function(c){return total>=15&&curve[c]===0});
 var shape=!total?'尚未構築':total<30?'構築中':avg<=2.4&&low>=14?'快攻曲線':avg>=3.6||high>=10?'控制曲線':'中速曲線';
 function rows(o){return Object.keys(o).map(function(k){return{name:k,count:o[k],share:pct(o[k],total)}})
  .sort(function(a,b){return b.count-a.count||a.name.localeCompare(b.name)})}
 var factions=rows(fac),sug=[];
 if(!total)sug.push('先加入卡牌，曲線分析會即時更新。劇情：郵袋還是空的，信使等第一封信。');
 else if(total<30)sug.push('尚未組滿（'+total+'/30），判讀僅供參考。劇情：郵路還在鋪設，站點尚未連成線。');
 if(total>=15&&low<Math.max(6,total*0.27))sug.push('低費（0–2 費）偏少，補 1–2 費站場。劇情：特快郵路需要先鋒信使。');
 if(total>=15&&high>=Math.max(9,total*0.32))sug.push('高費（5+ 費）偏多，削減或補奉獻／抽牌。劇情：重郵壓垮郵車，奉獻換取神器卸載。');
 if(gaps.length)sug.push('費用斷層：'+gaps.map(function(c){return c+' 費'}).join('、')+' 為 0。劇情：郵路少了中繼站。');
 if(total>=30&&avg<=2.1&&high===0)sug.push('曲線極低且無收尾，考慮終局威脅。劇情：壓軸之信敲開 Core Bastion。');
 var groups=GROUPS.map(function(g){var count=g[2].reduce(function(s,i){return s+mech[i]},0);
  return{zh:g[0],en:g[1],count:count,covered:count>0}});
 groups.forEach(function(g){if(total>=15&&!g.covered)sug.push('機制覆蓋缺口：尚無'+g.zh+'手段。劇情：郵路防線少了一環。')});
 var dom=factions[0];
 if(total>=15&&dom&&dom.share>=60)sug.push('陣營高度集中：'+dom.name+' 佔 '+dom.share+'%，協同穩定，留意單一對策。');
 else if(total>=15&&factions.length>=5&&dom&&dom.share<30)
  sug.push('陣營分散（'+factions.length+' 陣營、最高 '+dom.share+'%），確認跨陣營卡職責。劇情：跨界郵路每封信都要知道去向。');
 if(unknown)sug.push('有 '+unknown+' 張未知卡未納入分析，請確認卡號／賽制。');
 return{total:total,unknown:unknown,curve:curve,avgCost:avg,
  medianCost:total?costs[Math.floor((total-1)/2)]:0,low:low,mid:mid,high:high,
  gaps:gaps,shapeZh:shape,factions:factions,types:rows(types),groups:groups,
  mechanisms:MECH.map(function(m,i){return{zh:m[0],en:m[1],count:mech[i],share:pct(mech[i],total)}}),
  suggestions:sug,
  storyZh:'機制：'+shape+'，平均 '+avg+' 費、低／中／高 '+low+'／'+mid+'／'+high
   +'。劇情：信使依曲線排班，JunAiKey 守望 Core Bastion，封緘控費、奉獻換器。'}}
function currentCounts(){try{var d=window.OmniSave?OmniSave.load('omnicard.decks.v1')
 :JSON.parse(localStorage.getItem('omnicard.decks.v1'));return d&&d.current?d.current:{}}catch(e){return{}}}
function box(){var el=document.getElementById('deckcurvebox');if(el)return el;
 var panel=document.getElementById('panel-builder');if(!panel)return null;
 el=document.createElement('div');el.id='deckcurvebox';el.setAttribute('aria-label','構築曲線分析');
 var stats=document.getElementById('bstats');
 if(stats&&stats.parentNode)stats.parentNode.insertBefore(el,stats.nextSibling);
 else panel.appendChild(el);return el}
function render(){var el=box();if(!el)return;var a=analyze(currentCounts(),catalog());
 var max=Math.max(1,Math.max.apply(null,a.curve));
 el.innerHTML='<h3>曲線分析 Curve Analysis</h3>'
 +'<div aria-label="費用曲線分析" style="display:flex;gap:6px;align-items:flex-end">'
 +a.curve.map(function(n,i){return '<div style="text-align:center;min-width:28px"><div>'+n+'</div>'
  +'<div style="height:'+Math.round(n/max*36)+'px;background:currentColor;opacity:.55"></div><div>'
  +(i===7?'7+':i)+'費</div></div>'}).join('')+'</div>'
 +'<p style="font-size:12px">'+esc(a.shapeZh)+'・'+a.total+'/30・平均 '+a.avgCost+' 費・中位 '
 +a.medianCost+' 費・低／中／高 '+a.low+'／'+a.mid+'／'+a.high
 +(a.gaps.length?'・斷層 '+a.gaps.join('、')+' 費':'')+'<br>'+esc(a.storyZh)+'</p>'
 +'<p style="font-size:12px"><b>陣營佔比</b> '
 +(a.factions.length?a.factions.map(function(f){return esc(f.name)+' '+f.count+'（'+f.share+'%）'}).join('／'):'尚無')
 +'<br><b>機制覆蓋</b> '+a.groups.map(function(g){return g.zh+' '+(g.covered?'✓':'✗')+' '+g.count}).join('／')
 +'<br>'+a.mechanisms.filter(function(m){return m.count>0})
   .map(function(m){return esc(m.zh)+' '+m.count}).join('／')
 +'</p>'
 +(a.suggestions.length?'<ul style="font-size:12px;margin:4px 0;padding-left:18px">'
   +a.suggestions.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ul>':'');
 return a}
window.OmniDeckCurve={analyze:function(counts){return analyze(counts||currentCounts(),catalog())},render:render};
if(typeof window.renderBuilder==='function'&&!window.renderBuilder.__deckCurve){
 var orig=window.renderBuilder;
 window.renderBuilder=function(){var r=orig.apply(this,arguments);render();
  if(window.OmniDeckId&&typeof OmniDeckId.render==='function')OmniDeckId.render();return r};
 window.renderBuilder.__deckCurve=true}
render();
var _mrSc=document.createElement('script');_mrSc.src='match-result.js';document.head.appendChild(_mrSc);
})();
