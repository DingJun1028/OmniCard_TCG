/* a11y */
(function(){
'use strict';
var KEY='omnicard.a11y.v1';
var DEFAULTS={motion:'auto',cvd:true,focusStrong:false,textScale:100,contrast:false,tapZoom:false};
function normalizePrefs(raw){
var out={motion:DEFAULTS.motion,cvd:DEFAULTS.cvd,focusStrong:DEFAULTS.focusStrong,textScale:DEFAULTS.textScale,contrast:DEFAULTS.contrast,tapZoom:DEFAULTS.tapZoom};
if(!raw||typeof raw!=='object')return out;
if(['auto','reduce','full'].indexOf(raw.motion)>=0)out.motion=raw.motion;
if(typeof raw.cvd==='boolean')out.cvd=raw.cvd;
if(typeof raw.focusStrong==='boolean')out.focusStrong=raw.focusStrong;

if([100,115,130].indexOf(raw.textScale)>=0)out.textScale=raw.textScale;

if(typeof raw.contrast==='boolean')out.contrast=raw.contrast;

if(typeof raw.tapZoom==='boolean')out.tapZoom=raw.tapZoom;
return out}
function resolveReducedMotion(prefs,osReduced){
var p=normalizePrefs(prefs);
if(p.motion==='reduce')return true;
if(p.motion==='full')return false;
return !!osReduced}
function nextTabIndex(key,current,count){
if(!count||count<=0)return -1;
var cur=Math.min(Math.max(current||0,0),count-1);
if(key==='ArrowRight'||key==='ArrowDown')return (cur+1)%count;
if(key==='ArrowLeft'||key==='ArrowUp')return (cur-1+count)%count;
if(key==='Home')return 0;
if(key==='End')return count-1;
return -1}
var api={KEY:KEY,normalizePrefs:normalizePrefs,resolveReducedMotion:resolveReducedMotion,
nextTabIndex:nextTabIndex,prefs:normalizePrefs(null),
reducedMotion:function(){return resolveReducedMotion(api.prefs,osReduced())},
announce:function(msg){var el=document.getElementById('a11yLive');if(!el||!msg)return;
el.textContent='';setTimeout(function(){el.textContent=String(msg)},30)}};
function osReduced(){return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
function load(){try{api.prefs=normalizePrefs(JSON.parse(localStorage.getItem(KEY)))}catch(e){api.prefs=normalizePrefs(null)}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(api.prefs))}catch(e){}}
function apply(){
document.body.classList.toggle('a11y-reduce-motion',api.reducedMotion());
document.body.classList.toggle('a11y-cvd',!!api.prefs.cvd);
document.body.classList.toggle('a11y-focus-strong',!!api.prefs.focusStrong);

document.body.classList.toggle('a11y-contrast',!!api.prefs.contrast);

document.body.classList.toggle('a11y-text-115',api.prefs.textScale===115);

document.body.classList.toggle('a11y-text-130',api.prefs.textScale===130);

document.body.classList.toggle('a11y-tap-zoom',!!api.prefs.tapZoom);

var pv=document.getElementById('a11yPreview');

if(pv){pv.style.fontSize=(14*api.prefs.textScale/100)+'px';

var hint=document.getElementById('a11yPreviewHint');

if(hint)hint.textContent=api.prefs.tapZoom?'點按卡片放大檢視（原動作在詳情內執行） Tap to zoom':'長按卡片放大檢視 Hold to zoom'}
var m=document.getElementById('a11yMotion'),c=document.getElementById('a11yCvd'),f=document.getElementById('a11yFocus'),ts=document.getElementById('a11yTextScale'),ct=document.getElementById('a11yContrast'),tz=document.getElementById('a11yTapZoom');
if(m)m.value=api.prefs.motion; if(c)c.checked=!!api.prefs.cvd; if(f)f.checked=!!api.prefs.focusStrong;
if(ts)ts.value=String(api.prefs.textScale); if(ct)ct.checked=!!api.prefs.contrast; if(tz)tz.checked=!!api.prefs.tapZoom}
function bindSettings(){
var m=document.getElementById('a11yMotion'),c=document.getElementById('a11yCvd'),f=document.getElementById('a11yFocus'),ts=document.getElementById('a11yTextScale'),ct=document.getElementById('a11yContrast'),tz=document.getElementById('a11yTapZoom');
if(ts)ts.addEventListener('change',function(){api.prefs.textScale=Number(ts.value);save();apply()});
if(ct)ct.addEventListener('change',function(){api.prefs.contrast=!!ct.checked;save();apply()});
if(tz)tz.addEventListener('change',function(){api.prefs.tapZoom=!!tz.checked;save();apply()});
if(m)m.addEventListener('change',function(){api.prefs.motion=m.value;save();apply()});
if(c)c.addEventListener('change',function(){api.prefs.cvd=!!c.checked;save();apply()});
if(f)f.addEventListener('change',function(){api.prefs.focusStrong=!!f.checked;save();apply()});
if(window.matchMedia){var mq=matchMedia('(prefers-reduced-motion: reduce)');
if(mq.addEventListener)mq.addEventListener('change',apply)}}
/* 底欄 tablist：roving tabindex＋方向鍵（WAI-ARIA tabs pattern） */
function syncTabs(){
var tabs=[].slice.call(document.querySelectorAll('#bottomnav [role="tab"]'));
var sel=tabs.findIndex(function(t){return t.classList.contains('on')||t.getAttribute('aria-selected')==='true'});
if(sel<0)sel=0;
tabs.forEach(function(t,i){t.setAttribute('aria-selected',String(i===sel));t.tabIndex=i===sel?0:-1});
return tabs}
function bindTabs(){
var nav=document.getElementById('bottomnav');if(!nav)return;
nav.addEventListener('keydown',function(e){
var tabs=syncTabs(),cur=tabs.indexOf(document.activeElement);
if(cur<0)return;
var next=nextTabIndex(e.key,cur,tabs.length);
if(next<0)return;
e.preventDefault();tabs[next].focus();tabs[next].click();syncTabs()});
nav.addEventListener('click',function(){setTimeout(syncTabs,0)});
syncTabs()}
/* 卡片 aria 強化＋焦點還原：render() 重建 innerHTML 後，
以容器＋序號還原焦點，鍵盤操作不被打斷回 body。 */
var lastFocusKey=null;
function focusKeyOf(el){
var box=el.closest('[id]'),cards=box?[].slice.call(box.querySelectorAll('.card[onclick],.acard[onclick],.cell[onclick]')):[];
return (box?box.id:'arena')+':'+Math.max(cards.indexOf(el),0)}
function cardLabel(el){
var name=(el.querySelector('b')||{}).textContent||'';
var meta=(el.querySelector('.cmeta')||{}).textContent||'';
var tags=[].slice.call(el.querySelectorAll('.utag')).map(function(t){return t.textContent.trim()});
var en=document.documentElement.lang==='en';
if(!name.trim()&&!meta.trim())return el.title||'';
var parts=[name.trim(),meta.replace(/\s+/g,' ').trim()].concat(tags).filter(Boolean);
if(el.classList.contains('sel')||el.classList.contains('mullsel'))
parts.push(en?'Selected':'已選取');
parts.push(en?'Press Enter to select':'按 Enter 選取');
return parts.join(en?', ':'，')}
function enhance(root){
(root||document).querySelectorAll('.card[onclick],.acard[onclick],.cell[onclick]').forEach(function(el){
el.setAttribute('tabindex','0');el.setAttribute('role','button');
var label=cardLabel(el);
if(label)el.setAttribute('aria-label',label);
if(el.classList.contains('sel')||el.classList.contains('mullsel'))
el.setAttribute('aria-pressed','true');
else el.removeAttribute('aria-pressed');
el.dataset.a11yKey=focusKeyOf(el)});
/* 進度條數值同步（收藏／經驗）：寬度百分比→aria-valuenow */
[['.collbar','#collfill'],['.xpbar','#xpfill']].forEach(function(pair){
var bar=document.querySelector(pair[0]),fill=document.querySelector(pair[1]);
if(!bar||!fill)return;
bar.setAttribute('role','progressbar');bar.setAttribute('aria-valuemin','0');
bar.setAttribute('aria-valuemax','100');
var pct=parseFloat(fill.style.width);
if(isFinite(pct))bar.setAttribute('aria-valuenow',String(Math.round(pct)))});
restoreFocus()}
function restoreFocus(){
if(!lastFocusKey)return;
var active=document.activeElement;
if(active&&active!==document.body&&active.isConnected)return;
var el=document.querySelector('[data-a11y-key="'+lastFocusKey+'"]');
if(el)el.focus({preventScroll:true})}
function bindFocus(){
document.addEventListener('focusin',function(e){
var t=e.target.closest&&e.target.closest('.card[onclick],.acard[onclick],.cell[onclick]');
lastFocusKey=t?focusKeyOf(t):null});
var pending=false;
new MutationObserver(function(){
if(pending)return;pending=true;
requestAnimationFrame(function(){pending=false;enhance(document);syncTabs()});
}).observe(document.body,{childList:true,subtree:true})}
/* 劇情對話框：開啟時焦點入框、Tab 陷阱、關閉還原（同卡面詳情） */
function bindAvgDialog(){
var ov=document.getElementById('avgOverlay');if(!ov)return;
var lastFocus=null,wasOpen=false;
new MutationObserver(function(){
var open=ov.classList.contains('open');
if(open&&!wasOpen){lastFocus=document.activeElement;
var b=document.getElementById('avgNext');if(b&&b.style.display!=='none')b.focus()}
if(!open&&wasOpen&&lastFocus&&lastFocus.focus)lastFocus.focus();
wasOpen=open}).observe(ov,{attributes:true,attributeFilter:['class']});
ov.addEventListener('keydown',function(e){
if(e.key!=='Tab')return;
var f=[].slice.call(ov.querySelectorAll('button:not([disabled])'))
.filter(function(b){return b.style.display!=='none'});
if(!f.length)return;
var first=f[0],last=f[f.length-1];
if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}})}
function init(){
load();apply();bindSettings();bindTabs();bindFocus();bindAvgDialog();enhance(document)}
api.apply=apply;api.enhance=enhance;api.syncTabs=syncTabs;
if(typeof window!=='undefined')window.OmniA11y=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof document!=='undefined'){
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init()}
})();
