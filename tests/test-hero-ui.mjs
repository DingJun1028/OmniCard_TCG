import {readFileSync} from 'node:fs';
import assert from 'node:assert';
const index=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const ui=readFileSync(new URL('../arena/hero-ui.js',import.meta.url),'utf8');
// UI 接線：面板 + 底部導覽 + 路由
assert.ok(index.includes('id="panel-heroes"')&&index.includes('id="heroalbum"'));
assert.ok(index.includes('data-view="heroes"')&&index.includes("heroes:'panel-heroes'"));
assert.ok(index.includes("showPanel('panel-heroes',this)"));
// 懶載入：hero 資產不進首屏同步 script
assert.ok(!/<script src="hero-(ui|album)\.js"/.test(index),'hero 不在首屏同步載入');
assert.ok(!/<script src="hero-art\//.test(index),'hero-art 不在首屏同步載入');
assert.ok(index.includes("h.src='hero-ui.js'"),'首次開啟才載入 hero-ui');
// 回歸：首次載入不得引用尚未定義的裸 renderHeroAlbum（公開版空白根因）
assert.ok(!index.includes('h.onload=renderHeroAlbum'),'onload 不得裸引用未定義函式');
assert.ok(index.includes('h.onload=function(){renderHeroAlbum()}'),'onload 經 window 安全呼叫');
assert.ok(index.includes('h.onerror=function()'),'載入失敗有提示可重試');
for(const s of ['hero-album.js','hero-art/olympus.js','hero-art/heliopolis.js','hero-art/valhalla.js','hero-art/takamagahara.js','hero-art/story.js','faction-frame.css'])
  assert.ok(ui.includes(s),'懶載入 '+s);
// 陣營框 + 詳情 + 神域圖/地圖/場景
assert.ok(ui.includes('faction-frame')&&ui.includes('faction-nameplate')&&ui.includes('frameFor'));
assert.ok(ui.includes('神域圖')&&ui.includes('神域地圖')&&ui.includes('場景圖'));
assert.ok(ui.includes('loading="lazy"')&&ui.includes('decoding="async"'));
// 正傳劇情場景 11
globalThis.window=globalThis;
eval(readFileSync(new URL('../arena/hero-art/story.js',import.meta.url),'utf8'));
const keys=Object.keys(globalThis.STORY_ART||{});
assert.equal(keys.length,11);
for(const k of keys){const uri=globalThis.STORY_ART[k];assert.ok(uri.startsWith('data:image/webp;base64,'),k);
 const b=Buffer.from(uri.split(',')[1],'base64');assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');}
for(const t of ['維度之間的第一封信','病毒的來源','信，終將送達'])assert.ok(ui.includes(t),t);
// 手機固定鍵不遮：panel 開啟時結束回合/攻擊隱藏（既有規則）+ 英雄面板底部留白
assert.ok(index.includes('body.panelopen')&&index.includes('#endturn'));
assert.ok(ui.includes('#panel-heroes{padding-bottom:calc(76px'));
assert.ok(ui.includes('min-height:44px'));
console.log('hero-ui PASS panel+lazy+story11');
