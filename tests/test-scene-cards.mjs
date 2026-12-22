import {readFileSync} from 'node:fs';import assert from 'node:assert';
globalThis.window=globalThis;
eval(readFileSync(new URL('../arena/scene-cards.js',import.meta.url),'utf8'));
eval(readFileSync(new URL('../arena/hero-art/story.js',import.meta.url),'utf8'));
eval(readFileSync(new URL('../arena/hero-album.js',import.meta.url),'utf8'));
const c=globalThis.SCENE_CARDS;assert.equal(c.length,11);
assert.equal(new Set(c.map(x=>x.code)).size,11);
for(const x of c){assert.equal(x.type,'場景');assert.ok(x.cost>=0&&x.effect&&x.flavor);assert.ok(globalThis.STORY_ART[x.art],x.art);assert.ok(globalThis.HERO_ALBUM.frameFor(x.faction).length>=1,x.faction);assert.equal(x.standardLegal,false)}
assert.equal(c[8].faction.split('·').length,3);
const ui=readFileSync(new URL('../arena/hero-ui.js',import.meta.url),'utf8');
assert.ok(ui.includes('scene-cards.js')&&ui.includes('萬能卡牌場景卡')&&ui.includes('faction-frame__art'));
// 僅美術圖換參照風格：story 分片為純美術圖（640x360 橫式高解析），插畫48%區 cover 填滿等比例裁切、不留米白邊；
// 其他建置依卡牌規範：頂欄/敘述/底欄分區、陣營名牌、效果與卡號皆在卡面組版。
assert.ok(ui.includes('.scene-art{object-fit:cover')&&ui.includes('.hero-art{object-fit:contain!important')&&!ui.includes('#f4ebd8')); // 場景cover填滿；英雄全身立繪contain不裁
assert.ok(ui.includes('faction-frame__top')&&ui.includes('faction-frame__desc')&&ui.includes('faction-frame__bottom')&&ui.includes('plate(c.faction,')&&ui.includes('c.effect')&&ui.includes('c.code'));
const story=readFileSync(new URL('../arena/hero-art/story.js',import.meta.url),'utf8');
assert.ok(story.includes('640x360')&&story.includes('僅美術圖'));
for(const x of c){const b=Buffer.from(globalThis.STORY_ART[x.art].split(',')[1],'base64');
 assert.equal(b.subarray(0,4).toString(),'RIFF');assert.ok(b.length<90000,x.art+' art shard budget')}
console.log('scene-cards PASS 11');
// 卡面依附件萬能卡牌：深藍底、費用圓、卡名+稀有、型別條、底陣營色紋名牌、卡號；僅美術換參照圖。
assert.ok(ui.includes('scene-card omnicard')&&ui.includes('.scene-card.omnicard .faction-frame')&&ui.includes('#0a1128'));
assert.ok(ui.includes('scene-cost')&&ui.includes('scene-rarity')&&ui.includes('scene-type')&&ui.includes('scene-bottom')&&ui.includes('scene-code')&&ui.includes('c.rarity'));
// 真實渲染修復（390px headless Chrome）：content 跳脫不得吞掉後續 CSS、
// 插畫 cover 填滿插畫窗（附件卡面式、無米白邊）、稀有度代碼 R/SSR、多陣營名牌縮放。
assert.ok(!ui.includes("content:'\\''"),'broken content escape kills following CSS rules');
assert.ok(ui.includes("content:''")&&ui.includes('scene-bottom--n'));
assert.ok(ui.includes('"SSR"')&&ui.includes('"R"')&&ui.includes('plate(c.faction,"陣營")'));
console.log('scene-cards render-fix PASS');

// 交叉索引：ref 須為英雄 novelRefs 正典章節名，art 保留 scene-01..11 美術參照。
const CHAPTER_REFS=new Set(['序章・維度之間的第一封信','第一章・標準特派','第二章・零度潛行','第三章・鐵壁特快','第四章・日珥信標','第五章・耀金神官','第六章・冥河引渡','第七章・三神協同','第八章・封緘的真相']);
for(const x of c){assert.ok(CHAPTER_REFS.has(x.ref),x.code+' ref 非正典章節：'+x.ref);assert.match(x.art,/^scene-\d{2}$/)}
assert.equal(c[10].faction,'JunAiKey 萬能代理');
console.log('scene-cards cross-index PASS');
