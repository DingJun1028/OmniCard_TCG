/* Legacy DC01 31 獨立賽制（同步 src/formats/legacy.mjs；docs/LEGACY-DC01.md） */
(function(){'use strict';
var IDS=Array.from({length:31},function(_,i){return 'DC01-'+String(i+1).padStart(3,'0')});
var AWAK=['DC01-005','DC01-012','DC01-018','DC01-025'];
var STORY=[
 {deck:'olympus-triad',arc:'正傳・三神協同',mechanic:'封緘控費／鐵壁站場／日珥點殺／冥河回收',story:'第一封信送達奧林匹斯：荷米斯以【封緘】遲滯敵手，雅典娜鐵壁守線，阿波羅日珥點殺，黑帝斯冥河回收。'},
 {deck:'aegis-express',arc:'正傳・鐵壁特快',mechanic:'偵察鋪場／嘲諷屏障／協議覆寫四形態',story:'特快列車穿越封緘區：機械貓頭鷹掃描開路，埃癸斯屏障拖住回合，荷米斯協議覆寫切換四形態收尾送達。'},
 {deck:'solar-beacon',arc:'正傳・日珥信標',mechanic:'信標標記／遠程點殺／封緘後連攜追擊',story:'信標點亮被封緘的座標：標記使傷害 +2，荷米斯落印【封緘】，阿波羅覺醒連攜立即免費追擊。'},
 {deck:'styx-ferry',arc:'正傳・冥河引渡',mechanic:'奉獻換牌／墓地回收／暗網封鎖連攜',story:'引渡協議以【奉獻】換取抽牌與墓地回收，暗網封鎖敵方連攜，黑帝斯覺醒使全手牌【封緘】。'}];
function validate(counts){var errors=[],total=0;Object.keys(counts||{}).forEach(function(gid){
 var id=gid.replace(/^dc01:/,'');
 if(IDS.indexOf(id)<0){errors.push(gid+' 非 Legacy DC01 31 合法池');return}
 if(AWAK.indexOf(id)>=0)errors.push(id+' 為覺醒卡，走獨立覺醒區');
 var n=counts[gid];if(!Number.isInteger(n)||n<1||n>3)errors.push(id+' 張數不合法（上限 3）');
 total+=Number.isInteger(n)?n:0});
 if(total!==30)errors.push('主牌組須 30 張（現 '+total+'）');
 return{ok:!errors.length,errors:errors,total:total,format:'legacy'}}
window.OmniLegacy={format:{id:'legacy',pool:'dc01',size:31,main:30,maxCopies:3,awakening:4,sideboard:6,bastionHp:25,trapLimit:3,secretArts:0,standardLegal:false},
 ids:IDS,awakening:AWAK,story:STORY,validate:validate,
 isLegal:function(id){return IDS.indexOf(String(id).replace(/^dc01:/,''))>=0}};
window.startLegacy=function(deckId){
 var pool=document.getElementById('pool'),mode=document.getElementById('mode'),deck=document.getElementById('deck');
 if(pool)pool.value='dc01';if(mode)mode.value='courier';if(deck)deck.value=deckId||'olympus-triad';
 var bf=document.getElementById('bformat');if(bf)bf.value='legacy';
 if(typeof CAMP_STAGE!=='undefined')CAMP_STAGE=null;
 if(typeof newGame==='function')newGame();
 if(typeof goBattlefield==='function')goBattlefield();
 if(typeof toast==='function'){var s=STORY.find(function(x){return x.deck===(deckId||'olympus-triad')});
  toast('Legacy DC01 經典賽制開局'+(s?'：'+s.arc+'——'+s.mechanic:''))}};
function render(){var box=document.getElementById('legacybox');if(!box)return;
 var en=(typeof LANG!=='undefined'&&LANG==='en'&&window.OmniEnComplete)?OmniEnComplete:null;
 if(en){box.innerHTML='<h2>Legacy Format · DC01 31</h2><p style="font-size:12px">'+en.formats.legacy.descEn+'</p>'
  +STORY.map(function(s,i){var e=en.legacyStory[i];return '<div style="margin:6px 0"><button type="button" onclick="startLegacy(\''+s.deck+'\')">⚔ '+e.nameEn+'</button> <small>'+e.keywordEn+'</small><div style="font-size:12px;line-height:1.6">'+e.fusedEn+'</div></div>'}).join('');return}
 box.innerHTML='<h2>Legacy 經典賽制 DC01 31</h2><p style="font-size:12px">獨立賽制：只用 DC01 31 張（不入 Standard 192）・主牌組 30・同名上限 3・覺醒區 4（005/012/018/025）・備牌 6・主堡 25／陷阱 3・無奧義。構築器切「Legacy」即可自組，或選預組直接開戰。</p>'
 +STORY.map(function(s){return '<div style="margin:6px 0"><button type="button" onclick="startLegacy(\''+s.deck+'\')">⚔ '+s.arc+'</button> <small>'+s.mechanic+'</small><div style="font-size:12px;line-height:1.6">'+s.story+'</div></div>'}).join('')}
window.OmniLegacy.render=render;
document.addEventListener('omnicard:en-complete',render);
document.addEventListener('omnicard:lang',render);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
