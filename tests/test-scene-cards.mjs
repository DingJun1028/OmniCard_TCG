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
console.log('scene-cards PASS 11');
