/* 平衡儀表板真人數據匯入（同步 src/engine/balance-import.mjs；docs/BALANCE-IMPORT.md）：
   自願匯出彙總先後手勝率＋卡牌使用；不自動上傳、不蒐個資、不改數值。 */
(function(){
'use strict';
var CARD_ID_RE=/^[A-Za-z0-9:_-]{1,40}$/;
function rate(a,b){return b?Math.round(a/b*1000)/10:0}
function cleanTag(v){v=String(v||'').toLowerCase().trim();return /^[a-z0-9_-]{1,32}$/.test(v)?v:''}
function sanitizeMatchEvent(e){
 if(!e||typeof e!=='object'||e.e!=='match_complete'||typeof e.win!=='boolean')return null;
 var out={e:'match_complete',win:e.win};
 if(typeof e.first==='boolean')out.first=e.first;
 var cards=(Array.isArray(e.cards)?e.cards:[]).filter(function(c){return typeof c==='string'&&CARD_ID_RE.test(c)}).slice(0,60);
 if(cards.length)out.cards=cards;
 var TRIAL_IDS=['second-shield2-draw1-20261225','second-shield6-draw2-trial-20261226','second-shield10-draw1-trial-20261226'];if(TRIAL_IDS.indexOf(e.trial)>=0)out.trial=e.trial;var mode=cleanTag(e.mode);if(mode)out.mode=mode;
 var pool=cleanTag(e.pool);if(pool)out.pool=pool;
 var turn=Math.floor(Number(e.turn)||0);
 if(turn>0&&turn<=200)out.turn=turn;
 return out}
function bucket(){return{matches:0,wins:0,winRate:0}}
function finish(b){b.winRate=rate(b.wins,b.matches);return b}
function aggregate(list){
 list=Array.isArray(list)?list:[list];
 var accepted=0,rejected=0,matches=[];
 list.forEach(function(item){var obj=item;
  if(typeof item==='string'){try{obj=JSON.parse(item)}catch(e){rejected++;return}}
  if(!obj||typeof obj!=='object'||obj.voluntary!==true||!Array.isArray(obj.events)){rejected++;return}
  accepted++;(obj.events||[]).forEach(function(e){var m=sanitizeMatchEvent(e);if(m)matches.push(m)})});
 var overall=bucket(),asFirst=bucket(),asSecond=bucket();
 var firstUnknown=0,firstSideWins=0,firstKnown=0,turnSum=0,turnCount=0;
 var byMode={},byPool={},byTrial={},cardMap={};
 function bumpTag(map,key,win){if(!key)return;var b=map[key]||(map[key]=bucket());b.matches++;if(win)b.wins++}
 matches.forEach(function(m){
  overall.matches++;if(m.win)overall.wins++;
  if(m.first===true){asFirst.matches++;if(m.win)asFirst.wins++}
  else if(m.first===false){asSecond.matches++;if(m.win)asSecond.wins++}
  else firstUnknown++;
  if(typeof m.first==='boolean'){firstKnown++;if(m.first===m.win)firstSideWins++}
  if(m.turn){turnSum+=m.turn;turnCount++}
  bumpTag(byMode,m.mode,m.win);bumpTag(byPool,m.pool,m.win);bumpTag(byTrial,m.trial,m.win);
  var seen={};
  (m.cards||[]).forEach(function(id){
   var c=cardMap[id]||(cardMap[id]={id:id,matches:0,copies:0,wins:0,winRate:0,playRate:0});
   c.copies++;if(!seen[id]){seen[id]=1;c.matches++;if(m.win)c.wins++}})});
 var cards=Object.keys(cardMap).map(function(id){var c=cardMap[id];
  c.winRate=rate(c.wins,c.matches);c.playRate=rate(c.matches,overall.matches);return c})
  .sort(function(a,b){return b.matches-a.matches||b.copies-a.copies||(a.id<b.id?-1:1)});
 [byMode,byPool,byTrial].forEach(function(map){Object.keys(map).forEach(function(k){finish(map[k])})});
 var firstPlayerWinRate=rate(firstSideWins,firstKnown);
 var sample=firstKnown>=100?'actionable':firstKnown>=30?'preliminary':'insufficient';
 var assessment=sample==='insufficient'
  ?'先後手已知樣本 '+firstKnown+' 局 < 30，不足判讀，先累積真人匯出。'
  :sample==='preliminary'
   ?'先手勝率 '+firstPlayerWinRate+'%（'+firstKnown+' 局，初步訊號）；未達 100 局前不調值。'
   :firstPlayerWinRate>52
    ?'先手勝率 '+firstPlayerWinRate+'%（'+firstKnown+' 局）高於目標 48–52%：後手護盾+2＋抽1 試行已上線（2026-12-25），以試行後數據判讀，勿再疊加補償。'
    :firstPlayerWinRate<48
     ?'先手勝率 '+firstPlayerWinRate+'%（'+firstKnown+' 局）低於目標 48–52%：檢視後手補償是否過強，待 DingJun 裁決。'
     :'先手勝率 '+firstPlayerWinRate+'%（'+firstKnown+' 局）在目標 48–52% 內：不調先後手補償。';
 return{voluntary:true,localOnly:true,autoUpload:false,personalData:false,valuesChanged:false,
  note:'本機彙總自願匯出真人對局；未自動上傳、未蒐個資、不改數值。Local aggregate of voluntary human-match exports; never auto-uploaded, no personal data, no values changed.',
  files:{accepted:accepted,rejected:rejected,total:list.length},
  duplicateWarning:'無匿名 ID 可去重；同一玩家重複匯出會重複計數。No anon ID retained, so duplicate exports double-count.',
  matches:overall.matches,playerWinRate:rate(overall.wins,overall.matches),
  asFirst:finish(asFirst),asSecond:finish(asSecond),firstUnknown:firstUnknown,
  firstPlayerWinRate:firstPlayerWinRate,firstKnown:firstKnown,targetFirstWinRate:[48,52],
  avgTurns:turnCount?Math.round(turnSum/turnCount*100)/100:0,
  byMode:byMode,byPool:byPool,byTrial:byTrial,cards:cards,sample:sample,assessment:assessment}}
var api={sanitizeMatchEvent:sanitizeMatchEvent,aggregateVoluntaryBalance:aggregate};
if(typeof window!=='undefined')window.OmniBalanceImport=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
