/* 英雄集 UI 接線（懶載入）：陣營框 + 28 圖分片 + 正傳劇情場景圖。首屏不載入。 */
(function(){
"use strict";
var loaded=false,filter="全部",detail=null;
var STORY=[["維度之間的第一封信","scene-01"],["有牌不能出","scene-02"],["零度潛行","scene-03"],["鐵壁與特快","scene-04"],["日珥信標","scene-05"],["耀金宣讀","scene-06"],["冥河登記處","scene-07"],["病毒的來源","scene-08"],["奧林匹斯三神協同","scene-09"],["主堡最底層的選擇","scene-10"],["信，終將送達","scene-11"]];
function el(id){return document.getElementById(id)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function load(src){return new Promise(function(res,rej){var s=document.createElement("script");s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function css(href){if(document.querySelector('link[href="'+href+'"]'))return;var l=document.createElement("link");l.rel="stylesheet";l.href=href;document.head.appendChild(l)}
function plate(faction,suffix){return window.HERO_ALBUM.frameFor(faction).map(function(f){
 return '<span class="faction-nameplate" style="--fc:'+esc(f.color)+'"><span class="crest" data-shape="'+esc(f.shape)+'">'+esc(f.crest)+'</span><span class="fname">'+esc(f.faction)+(suffix||"")+'</span><span class="en">'+esc(f.en)+'</span></span>'}).join("")}
function frameColor(faction){var f=window.HERO_ALBUM.frameFor(faction);return f.length?f[0].color:"#c9a227"}
function card(h){var art=(window.HERO_ART||{})[h.art]||"";
 return '<button type="button" class="hero-card" data-hero="'+esc(h.code)+'" aria-label="'+esc(h.name)+' 詳情">'
 +'<span class="faction-frame" style="--fc:'+esc(frameColor(h.faction))+'"><span class="faction-frame__window">'
 +(art?'<img class="faction-frame__art" src="'+art+'" alt="'+esc(h.name)+' 立繪" loading="lazy" decoding="async" fetchpriority="low">':"")
 +'<span class="faction-frame__top hero-top"><b>'+esc(h.cost)+'</b><span>'+esc(h.name)+'</span></span>'
 +'<span class="faction-frame__desc hero-desc">'+esc(h.token)+'<br>'+esc(h.base)+'</span>'
 +'<span class="faction-frame__bottom hero-bottom">'+plate(h.faction)+'<span class="hero-stats">'+h.atk+' / '+h.hp+'</span></span>'
 +'</span></span></button>'}
function realmBlock(){var A=window.HERO_ALBUM;
 return A.realms.filter(function(r){return filter==="全部"||filter===r.name}).map(function(r){
  var map=(window.HERO_ART||{})[r.mapArt]||"",scene=(window.HERO_ART||{})[r.sceneArt]||"",grp=(window.HERO_ART||{})[r.art]||"";
  function fig(src,cap){return src?'<figure class="hero-fig"><img src="'+src+'" alt="'+esc(r.name+cap)+'" loading="lazy" decoding="async" fetchpriority="low"><figcaption>'+esc(r.name+"・"+cap)+'</figcaption></figure>':""}
  return '<div class="hero-realm"><h3>'+esc(r.name)+'（'+r.heroes+' 英雄）</h3><div class="hero-figs">'
   +fig(grp,"神域圖")+fig(map,"神域地圖")+fig(scene,"場景圖・"+r.scene)+'</div></div>'}).join("")}
function sceneCard(c){var art=(window.STORY_ART||{})[c.art]||"";
 return '<article class="hero-card scene-card omnicard" aria-label="場景卡 '+esc(c.name)+'">'
 +'<span class="faction-frame" style="--fc:'+esc(frameColor(c.faction))+'"><span class="faction-frame__window">'
 +(art?'<img class="faction-frame__art scene-art" src="'+art+'" alt="場景卡插畫：'+esc(c.name)+'" loading="lazy" decoding="async" fetchpriority="low">':"")
 +'<span class="faction-frame__top scene-top"><b class="scene-cost'+(c.rarity==="史詩"?" epic":"")+'">'+esc(c.cost)+'</b><span class="scene-name">'+esc(c.name)+'<small>'+esc(c.faction)+'陣營</small></span><em class="scene-rarity" title="'+esc(c.rarity)+'">'+esc(c.rarity==="史詩"?"SSR":c.rarity==="稀有"?"R":c.rarity)+'</em></span>'
 +'<span class="faction-frame__desc scene-desc"><span class="scene-type">'+esc(c.type)+'・正傳劇情</span>'+esc(c.effect)+'<br><i>'+esc(c.flavor)+'</i><span class="scene-code">'+esc(c.code)+'</span></span>'
 +'<span class="faction-frame__bottom scene-bottom scene-bottom--n'+String(c.faction).split("·").length+'">'+plate(c.faction,"陣營")+'</span>'
 +'</span></span></article>'}
function storyBlock(){return '<h3>萬能卡牌場景卡（正傳劇情 11 張）</h3><div class="hero-grid hero-story">'
 +(window.SCENE_CARDS||[]).map(sceneCard).join("")+'</div>'}
function render(){var box=el("heroalbum");if(!box||!window.HERO_ALBUM)return;
 var A=window.HERO_ALBUM,realms=["全部"].concat(A.realms.map(function(r){return r.name}));
 var heroes=A.heroes.filter(function(h){return filter==="全部"||h.realm===filter});
 box.innerHTML='<div class="hero-chips" role="group" aria-label="神域篩選">'
  +realms.map(function(r){return '<button type="button" data-realm="'+esc(r)+'" class="'+(filter===r?"on":"")+'" aria-pressed="'+(filter===r)+'">'+esc(r)+'</button>'}).join("")+'</div>'
  +realmBlock()+'<div class="hero-grid">'+heroes.map(card).join("")+'</div>'
  +'<div id="herodetail" aria-live="polite">'+(detail||"")+'</div>'+storyBlock();
 box.querySelectorAll("[data-realm]").forEach(function(b){b.onclick=function(){filter=b.dataset.realm;detail=null;render()}});
 box.querySelectorAll("[data-hero]").forEach(function(b){b.onclick=function(){
  var h=A.heroes.filter(function(x){return x.code===b.dataset.hero})[0];if(!h)return;
  detail='<div class="hero-detail"><h3>'+esc(h.name)+' '+esc(h.en)+'</h3>'+plate(h.faction)
   +'<p>'+esc(h.realm)+'・費用 '+h.cost+'・攻/血 '+h.atk+'/'+h.hp+'・信物 '+esc(h.token)+'</p>'
   +'<p>基礎：'+esc(h.base)+'<br>覺醒：'+esc(h.awakening)+'<br>專屬：'+esc(h.signature)+'</p>'
   +'<p>'+esc(A.hermesNotHorus)+'；卡號引用「池別＋卡號＋卡名」。</p></div>';render();
  var d=el("herodetail");if(d)d.scrollIntoView({block:"nearest"})}})}
function style(){if(el("hero-ui-style"))return;var s=document.createElement("style");s.id="hero-ui-style";
 s.textContent=".hero-chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:8px 0}"
 +".hero-chips button{min-height:44px;padding:8px 12px}.hero-chips button.on{outline:2px solid #d4af37}"
 +".hero-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px;padding-bottom:8px}"
 +".hero-card{background:none;padding:0;text-align:left;color:#1a1405;min-height:44px}"
 +".hero-card .faction-frame{display:block;width:100%}.hero-top{display:flex;justify-content:space-between;align-items:center;padding:4px 8px;box-sizing:border-box;font-weight:800}"
 +".hero-top b{background:#1e3a8a;color:#fff;border-radius:50%;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center}"
 +".hero-desc{padding:6px 8px;box-sizing:border-box;font-size:11px;line-height:1.5;color:#3b2f14}"
 +".hero-bottom{display:flex;flex-direction:column;justify-content:flex-end}.hero-stats{align-self:flex-end;font-weight:800;padding:0 8px 4px}"
 +".hero-card .scene-art{object-fit:cover;object-position:center;background:#0a1128}"
 +".scene-card.omnicard{color:#e8ecf8}.scene-card.omnicard .faction-frame{border-radius:14px;padding:3px;background:linear-gradient(165deg,#101a38,#0a1128 45%,#070d20);box-shadow:inset 0 0 0 1px #c9a227,inset 0 0 0 2px #0a1128,0 2px 8px rgba(4,8,24,.45)}"
 +".scene-card.omnicard .faction-frame::before{content:'';position:absolute;top:-4px;left:50%;width:9px;height:9px;transform:translateX(-50%) rotate(45deg);background:var(--fc,#c9a227);border:1px solid #e7c65a;z-index:3}"
 +".scene-card.omnicard .faction-frame__window{inset:3px;border-radius:11px;background:linear-gradient(#101a38,#0a1128 60%,#070d20);box-shadow:inset 0 0 0 1px rgba(201,162,39,.75)}"
 +".scene-card.omnicard .scene-art{object-fit:cover;object-position:center;background:#0a1128;border-top:1px solid #c9a227;border-bottom:1px solid #c9a227;box-sizing:border-box}"
 +".scene-card.omnicard .scene-top{display:flex;align-items:center;gap:5px;padding:2px 7px;box-sizing:border-box;color:#fff}"
 +".scene-cost{flex:none;width:19px;height:19px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7dd3fc,#2563eb 70%);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:12px;box-shadow:0 0 0 1.5px #c9a227}"
 +".scene-cost.epic{background:radial-gradient(circle at 35% 30%,#fbcfe8,#db2777 70%)}"
 +".scene-name{flex:1;min-width:0;font-weight:800;font-size:clamp(10px,3.2vw,12.5px);letter-spacing:-.03em;line-height:1.08;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
 +".scene-name small{display:block;font-size:7.5px;line-height:1.15;margin-top:1px;font-weight:400;color:#a9b6d8;letter-spacing:.12em}"
 +".scene-rarity{flex:none;font-style:normal;font-size:8.5px;font-weight:700;color:#e7c65a;letter-spacing:.08em}"
 +".scene-card.omnicard .scene-desc{color:#e8ecf8;background:linear-gradient(rgba(16,26,56,.92),rgba(7,13,32,.96));padding:3px 7px 11px;box-sizing:border-box}"
 +".scene-type{display:block;font-size:8px;line-height:1.25;color:#e7c65a;letter-spacing:.12em;border-bottom:1px solid rgba(201,162,39,.35);padding-bottom:1px;margin-bottom:2px}"
 +".scene-card.omnicard .scene-desc i{color:#93a3c7}"
 +".scene-code{position:absolute;right:7px;bottom:2px;font-size:7.5px;color:#7c8ab0;letter-spacing:.08em}"
 +".scene-bottom{display:flex;align-items:stretch}"
 +".scene-bottom .faction-nameplate{flex:1;min-width:0;display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;column-gap:4px;align-content:center;justify-content:center;color:#fff;font-weight:800;white-space:nowrap;overflow:hidden;background:repeating-linear-gradient(45deg,rgba(255,255,255,.09) 0 1px,transparent 1px 9px),repeating-linear-gradient(-45deg,rgba(255,255,255,.09) 0 1px,transparent 1px 9px),linear-gradient(180deg,var(--fc,#c9a227),rgba(7,13,32,.55)),var(--fc,#c9a227);border-top:1.5px solid #c9a227;padding:4px 2px;text-shadow:0 1px 2px rgba(0,0,0,.6)}"
 +".scene-bottom .faction-nameplate .crest{grid-row:1/3;align-self:center;background:rgba(7,13,32,.55);border-color:#e7c65a;color:#fff}"
 +".scene-bottom .fname{font-size:10.5px;line-height:1.15}.scene-bottom .faction-nameplate .en{font-size:7px;line-height:1.15;letter-spacing:.14em}"
 +".scene-bottom--n2 .fname{font-size:9px}.scene-bottom--n2 .faction-nameplate .en{font-size:6px;letter-spacing:.06em}.scene-bottom--n2 .crest{width:14px;height:14px}"
 +".scene-bottom--n3 .faction-nameplate{column-gap:3px}.scene-bottom--n3 .fname{font-size:8.5px}.scene-bottom--n3 .faction-nameplate .en{font-size:5.5px;letter-spacing:0}.scene-bottom--n3 .crest{width:13px;height:13px;font-size:8px}"
 +".scene-bottom .faction-nameplate .en{color:#e8ecf8;opacity:.85}"
 +".scene-top .scene-name{font-size:clamp(10px,3.2vw,12.5px);white-space:nowrap}"
 +".scene-desc{font-size:9px;line-height:1.32}"
 +".hero-figs{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px}"
 +".hero-fig{margin:0}.hero-fig img{width:100%;aspect-ratio:5/7;object-fit:cover;border-radius:12px;display:block}"
 +".hero-fig figcaption{font-size:12px;text-align:center;padding:4px 0}.hero-detail{border:1px solid #d4af37;border-radius:12px;padding:10px;margin:10px 0}"
 +"#panel-heroes{padding-bottom:calc(76px + env(safe-area-inset-bottom))}";
 document.head.appendChild(s)}
window.renderHeroAlbum=function(){var box=el("heroalbum");if(!box)return;
 if(loaded){render();return}
 box.innerHTML='<p role="status">英雄集載入中…</p>';style();css("faction-frame.css");
 load("hero-album.js").then(function(){return Promise.all([
  load("hero-art/olympus.js"),load("hero-art/heliopolis.js"),
  load("hero-art/valhalla.js"),load("hero-art/takamagahara.js"),
  load("hero-art/story.js"),load("scene-cards.js")])}).then(function(){loaded=true;render()})
 .catch(function(){box.innerHTML='<p role="alert">英雄集載入失敗，請重新開啟此頁。</p>'})};
})();
