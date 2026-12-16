/* OmniCard_TCG 模式擴充：聯盟推廣碼／英雄史詩冒險戰役／單人・雙人・對決／爬塔
本機存檔 omnicard.modes.v1；不改對戰平衡與既有存檔。
誠實標示：推廣碼兌換與獎勵為本機紀錄，無伺服器驗證；雙人為本機熱座合作，對決為本機評分系列賽，皆非線上多人。 */
(function(){
'use strict';
const KEY='omnicard.modes.v1';
const EPIC=[
{id:'epic-1',hero:'荷米斯',title:'第一封信',pool:'dc01',mode:'courier',deck:'aegis-express',enemyHp:25,reward:{shards:30,xp:20}},
{id:'epic-2',hero:'雅典娜',title:'智略神盾',pool:'dc01',mode:'courier',deck:'aegis-express',enemyHp:28,reward:{shards:40,xp:25}},
{id:'epic-3',hero:'阿波羅',title:'日珥信標',pool:'dc01',mode:'courier',deck:'solar-beacon',enemyHp:30,reward:{shards:50,xp:30}},
{id:'epic-4',hero:'阿瑞斯',title:'奧林匹斯風暴',pool:'dc02',mode:'courier',deck:'',enemyHp:32,reward:{shards:60,xp:35}},
{id:'epic-5',hero:'波賽頓',title:'深海霸主',pool:'dc03',mode:'courier',deck:'',enemyHp:34,reward:{shards:70,xp:40}},
{id:'epic-6',hero:'宙斯',title:'星穹裁決',pool:'dc04',mode:'courier',deck:'',enemyHp:36,reward:{shards:80,xp:45}},
{id:'epic-7',hero:'赫斯提亞',title:'聖火守護',pool:'dc05',mode:'courier',deck:'',enemyHp:38,reward:{shards:90,xp:50}},
{id:'epic-8',hero:'黑帝斯',title:'冥河引渡',pool:'dc01',mode:'courier',deck:'styx-ferry',enemyHp:40,reward:{shards:100,xp:60}},
{id:'epic-9',hero:'奧丁',title:'瓦爾哈拉',pool:'ns01',mode:'courier',deck:'',enemyHp:42,reward:{shards:120,xp:70}},
{id:'epic-10',hero:'拉',title:'赫利奧波利斯',pool:'eg01',mode:'courier',deck:'',enemyHp:44,reward:{shards:140,xp:80}},
{id:'epic-11',hero:'天照',title:'高天原',pool:'tk01',mode:'courier',deck:'',enemyHp:46,reward:{shards:160,xp:90}},
{id:'epic-12',hero:'萬能元鑰核心',title:'終始歸一',pool:'courier124',mode:'omnicard',deck:'',enemyHp:50,reward:{shards:300,xp:150,pack:2}}];
const TOWER_POOLS=['dc01','dc02','dc03','dc04','dc05','ns01','eg01','tk01','courier124'];
function fresh(){return{version:1,
affiliate:{code:null,redeemed:[],invites:0,rewards:[]},
epic:{cleared:[],attempts:{}},
single:{wins:0,losses:0},
duo:{wins:0,losses:0,operator:1},
duel:{rating:1000,wins:0,losses:0,series:{w:0,l:0}},
tower:{floor:1,best:0,runActive:false,clears:0}}}
function load(store){try{const d=JSON.parse(store.getItem(KEY));if(d&&d.version===1)return Object.assign(fresh(),d)}catch(e){}return fresh()}
function save(store,s){try{store.setItem(KEY,JSON.stringify(s))}catch(e){}}
const CODE_RE=/^OMNI-[A-Z0-9]{6}$/;
function genCode(rand){const c='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<6;i++)s+=c[Math.floor((rand||Math.random)()*c.length)];return'OMNI-'+s}
function redeem(state,raw){
const code=String(raw||'').trim().toUpperCase();
if(!CODE_RE.test(code))return{ok:false,reason:'格式錯誤，應為 OMNI-XXXXXX'};
if(state.affiliate.code&&code===state.affiliate.code)return{ok:false,reason:'不能兌換自己的推廣碼'};
if(state.affiliate.redeemed.includes(code))return{ok:false,reason:'此推廣碼已兌換過'};
state.affiliate.redeemed.push(code);
const reward={shards:100,pack:1,xp:50};
state.affiliate.rewards.push({code,reward,at:new Date().toISOString()});
return{ok:true,code,reward}}
function epicUnlocked(state,i){return i===0||state.epic.cleared.includes(EPIC[i-1].id)}
function towerEnemyHp(floor){return Math.min(20+floor*2,120)}
function towerPool(floor){return TOWER_POOLS[(floor-1)%TOWER_POOLS.length]}
function towerReward(floor){return floor%10===0?{shards:200,pack:2}:floor%5===0?{shards:80,pack:1}:{shards:15}}
function duelRatingDelta(win,rating){return win?Math.max(8,24-Math.floor((rating-1000)/100)): -Math.max(8,24+Math.floor((rating-1000)/100))}
const api={KEY,EPIC,TOWER_POOLS,fresh,load,save,genCode,redeem,epicUnlocked,towerEnemyHp,towerPool,towerReward,duelRatingDelta,CODE_RE};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
if(typeof document==='undefined')return;

/* ===== 瀏覽器 UI ===== */
const S=load(localStorage);
let pending=null; // {kind:'epic'|'tower'|'single'|'duo'|'duel', id?, floor?}
const $=id=>document.getElementById(id);
function persist(){save(localStorage,S)}
function grant(r){if(!r)return;try{if(typeof RPG!=='undefined'){RPG.shards+=r.shards||0;RPG.packs+=r.pack||0;RPG.xp+=r.xp||0;if(typeof rpgSave==='function')rpgSave();if(typeof renderRpg==='function')renderRpg()}}catch(e){}}
function ensureCode(){if(!S.affiliate.code){S.affiliate.code=genCode();persist()}return S.affiliate.code}
function shareUrl(){return location.origin+location.pathname+'?ref='+ensureCode()}
function startBattle(pool,mode,deck,enemyHp,label){
try{
if($('pool'))$('pool').value=pool; if($('mode'))$('mode').value=mode; if($('deck'))$('deck').value=deck||'';
if(typeof CAMP_STAGE!=='undefined')CAMP_STAGE=null;
if(typeof newGame==='function')newGame(); if(typeof goBattlefield==='function')goBattlefield();
if(typeof G!=='undefined'&&G&&enemyHp){G.e.hp=enemyHp}
if(typeof log==='function')log('敵主堡 '+enemyHp,'['+label+'] Enemy Core Bastion '+enemyHp);
if(typeof render==='function')render();
if(typeof showPanel==='function')showPanel(null,document.querySelector('#bottomnav button'));
}catch(e){}}
function renderModes(){
const el=$('modesinfo');if(!el)return;
const code=ensureCode();
const epicRows=EPIC.map((c,i)=>{
const done=S.epic.cleared.includes(c.id),open=epicUnlocked(S,i);
return `<div>${done?'✓':open?'▶':'🔒'} ${i+1}. ${c.hero}・${c.title}（敵主堡 ${c.enemyHp}） ${open?`<button onclick="modesStartEpic(${i})">${done?'重玩':'出戰'}</button>`:''}</div>`}).join('');
el.innerHTML=`
<div class="zone"><h2>🤝 聯盟推廣碼</h2>
<div>我的推廣碼：<b>${code}</b> <button onclick="modesCopyCode()">複製碼</button></div>
<div style="font-size:12px;word-break:break-all">分享連結：${shareUrl()} <button onclick="modesCopyLink()">複製連結</button></div>
<label>輸入好友推廣碼 <input id="refinput" placeholder="OMNI-XXXXXX" style="text-transform:uppercase"></label>
<button onclick="modesRedeem()">兌換獎勵（碎片100＋卡包1＋經驗50）</button> <span id="refresult"></span>
<div style="font-size:12px">已兌換 ${S.affiliate.redeemed.length} 組・獎勵紀錄 ${S.affiliate.rewards.length} 筆。本機紀錄，無伺服器驗證；邀請獎勵以對方兌換為準需後端，尚未串接。</div></div>
<div class="zone"><h2>⚔️ 英雄史詩冒險戰役（12 章，依序解鎖）</h2>${epicRows}
<div style="font-size:12px">通關 ${S.epic.cleared.length}/12；首通獎勵碎片/經驗，終章加卡包。</div></div>
<div class="zone"><h2>🎮 對戰模式</h2>
<div>單人（vs AI）：<button onclick="modesStartSingle(25)">簡單</button> <button onclick="modesStartSingle(30)">普通</button> <button onclick="modesStartSingle(40)">困難</button> 戰績 ${S.single.wins}勝/${S.single.losses}敗</div>
<div>雙人合作（本機熱座，兩人輪流操作同一主堡）：<button onclick="modesStartDuo()">開始</button> 目前操作：玩家 ${S.duo.operator}・戰績 ${S.duo.wins}勝/${S.duo.losses}敗</div>
<div>對決（本機評分 BO3 系列賽 vs AI）：<button onclick="modesStartDuel()">開始一局</button> 評分 ${S.duel.rating}・系列 ${S.duel.series.w}:${S.duel.series.l}・總 ${S.duel.wins}勝/${S.duel.losses}敗</div>
<div style="font-size:12px">非線上多人；線上對戰需後端，未串接。</div></div>
<div class="zone"><h2>🗼 爬塔模式</h2>
<div>目前 ${S.tower.floor} 層（敵主堡 ${towerEnemyHp(S.tower.floor)}・卡池 ${towerPool(S.tower.floor)}）・最高 ${S.tower.best} 層・通關次數 ${S.tower.clears}</div>
<button onclick="modesStartTower()">${S.tower.runActive?'繼續爬塔':'開始爬塔'}</button>
<button onclick="modesResetTower()">重置本輪（回 1 層）</button>
<div style="font-size:12px">勝進一層，敗本輪結束；每 5 層卡包獎勵，每 10 層大獎。100 層封頂敵主堡 120。</div></div>`;
const ref=new URLSearchParams(location.search).get('ref');
if(ref&&$('refinput')&&!$('refinput').value)$('refinput').value=ref.toUpperCase();
}
window.modesCopyCode=()=>{navigator.clipboard&&navigator.clipboard.writeText(ensureCode())};
window.modesCopyLink=()=>{navigator.clipboard&&navigator.clipboard.writeText(shareUrl())};
window.modesRedeem=()=>{const r=redeem(S,$('refinput').value);
$('refresult').textContent=r.ok?'兌換成功：碎片+100、卡包+1、經驗+50':'兌換失敗：'+r.reason;
if(r.ok){grant(r.reward);persist();renderModes();$('refresult').textContent='兌換成功：碎片+100、卡包+1、經驗+50'}};
window.modesStartEpic=i=>{const c=EPIC[i];if(!epicUnlocked(S,i))return;
S.epic.attempts[c.id]=(S.epic.attempts[c.id]||0)+1;persist();pending={kind:'epic',id:c.id};
startBattle(c.pool,c.mode,c.deck,c.enemyHp,'英雄史詩 '+(i+1)+'/12 '+c.hero+'・'+c.title)};
window.modesStartSingle=hp=>{pending={kind:'single'};startBattle($('pool')?$('pool').value:'omnicard68',$('mode')?$('mode').value:'omnicard','',hp,'單人模式')};
window.modesStartDuo=()=>{pending={kind:'duo'};S.duo.operator=1;persist();
startBattle($('pool')?$('pool').value:'omnicard68',$('mode')?$('mode').value:'omnicard','',35,'雙人合作・玩家1先行')};
window.modesStartDuel=()=>{pending={kind:'duel'};startBattle('courier124','omnicard','',30,'對決 BO3 '+S.duel.series.w+':'+S.duel.series.l)};
window.modesStartTower=()=>{S.tower.runActive=true;persist();pending={kind:'tower',floor:S.tower.floor};
startBattle(towerPool(S.tower.floor),'courier','',towerEnemyHp(S.tower.floor),'爬塔 '+S.tower.floor+' 層')};
window.modesResetTower=()=>{S.tower.floor=1;S.tower.runActive=false;persist();renderModes()};
function onSettle(win){
if(!pending)return;const p=pending;pending=null;
if(p.kind==='epic'){const c=EPIC.find(x=>x.id===p.id);
if(win&&c&&!S.epic.cleared.includes(c.id)){S.epic.cleared.push(c.id);grant(c.reward);
if(typeof log==='function')log('英雄史詩通關：'+c.hero+'・'+c.title,'Epic cleared: '+c.title)}}
else if(p.kind==='single'){win?S.single.wins++:S.single.losses++}
else if(p.kind==='duo'){win?S.duo.wins++:S.duo.losses++}
else if(p.kind==='duel'){win?S.duel.wins++:S.duel.losses++;
S.duel.rating=Math.max(100,S.duel.rating+duelRatingDelta(win,S.duel.rating));
win?S.duel.series.w++:S.duel.series.l++;
if(S.duel.series.w>=2||S.duel.series.l>=2){grant(S.duel.series.w>=2?{shards:150,pack:1}:{shards:30});S.duel.series={w:0,l:0}}}
else if(p.kind==='tower'){
if(win){grant(towerReward(p.floor));S.tower.best=Math.max(S.tower.best,p.floor);
if(p.floor>=100){S.tower.clears++;S.tower.floor=1;S.tower.runActive=false}else S.tower.floor=p.floor+1}
else{S.tower.best=Math.max(S.tower.best,p.floor-1);S.tower.floor=1;S.tower.runActive=false}}
persist();renderModes()}
/* 掛接結算與雙人輪替（不改引擎） */
if(typeof settle==='function'){const _s=settle;settle=function(win){_s(win);onSettle(win)}}
if(typeof endTurn==='function'){const _e=endTurn;endTurn=async function(){await _e();
if(pending&&pending.kind==='duo'){S.duo.operator=S.duo.operator===1?2:1;persist();
if(typeof log==='function')log('雙人合作：換玩家 '+S.duo.operator+' 操作','Co-op: player '+S.duo.operator+' to move');renderModes()}}}
/* 注入面板與導覽 */
function inject(){
const nav=document.querySelector('#bottomnav.inner');
if(nav&&!$('nav-modes')){const b=document.createElement('button');b.id='nav-modes';b.textContent='模式';
b.onclick=()=>{renderModes();if(typeof showPanel==='function')showPanel('panel-modes',b)};nav.appendChild(b)}
if(!$('panel-modes')){const sec=document.createElement('section');sec.className='panel';sec.id='panel-modes';
sec.innerHTML='<div id="modesinfo"></div>';document.body.appendChild(sec)}
renderModes()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inject);else inject();
})();
