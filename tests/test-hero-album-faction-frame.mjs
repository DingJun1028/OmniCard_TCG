import {readFileSync,existsSync,statSync} from 'node:fs';
import assert from 'node:assert';
const js=readFileSync(new URL('../arena/hero-album.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../arena/faction-frame.css',import.meta.url),'utf8');
const doc=readFileSync(new URL('../docs/HERO-ALBUM-FACTION-FRAME.md',import.meta.url),'utf8');
eval(js);
const A=globalThis.HERO_ALBUM;
assert.equal(A.heroes.length,16);
assert.equal(A.realms.reduce((s,r)=>s+r.heroes,0),16);
assert.ok(A.heroes.every(h=>h.standardLegal===false));
const hermes=A.heroes.find(h=>h.name==='荷米斯'), horus=A.heroes.find(h=>h.name==='荷魯斯');
assert.equal(hermes.en,'Hermes'); assert.equal(horus.en,'Horus');
assert.notEqual(hermes.faction,horus.faction);
assert.equal(A.frameFor('光輝·秩序').length,2);
assert.equal(A.frameFor('日光·星辰·高天原').length,3);
assert.equal(A.frameFor('冥界')[0].crest,'冥');
assert.notEqual(A.frameFor('冥界')[0].color,A.frameFor('冥界審判')[0].color);
assert.equal(A.factionStrings124.length,27);
for(const f of A.factionStrings124) assert.ok(A.frameFor(f).every(x=>x.auto===false),f+' 須建檔不落 hash 框');
assert.equal(A.frameFor('光輝陣營')[0].faction,'光輝');
assert.equal(A.frameFor('光輝陣營')[0].color,A.frameFor('光輝')[0].color);
assert.equal(A.frameFor('太陽船')[0].crest,'陽'); assert.equal(A.frameFor('真理書記')[0].crest,'書');
assert.equal(A.frameFor('天空')[0].crest,'空'); assert.equal(A.frameFor('瓦爾哈拉')[0].crest,'瓦');
assert.ok(A.heroes.every(h=>A.frameFor(h.faction).every(x=>x.auto===false)),'16 英雄陣營全建檔');
const auto=A.frameFor('未建檔新陣營')[0]; assert.equal(auto.auto,true); assert.ok(auto.color&&auto.crest);
assert.equal(A.cardRef('68','DC01-002','智略神盾·雅典娜'),'68池 DC01-002 智略神盾·雅典娜');
assert.ok(css.includes('aspect-ratio:5/7')&&css.includes('height:48%'));
assert.ok(doc.includes('荷米斯 Hermes')&&doc.includes('池別＋卡號＋卡名'));
console.log('hero-album faction-frame PASS 16 heroes');

// hero art assets (sharded lazy data URIs)
globalThis.window=globalThis;
for(const shard of ['olympus','heliopolis','valhalla','takamagahara']) eval(readFileSync(new URL('../arena/hero-art/'+shard+'.js',import.meta.url),'utf8'));
const keys=[...A.heroes.map(h=>h.art),...A.realms.flatMap(r=>[r.art,r.mapArt,r.sceneArt])];
assert.equal(keys.length,28); assert.equal(new Set(keys).size,28);
for(const k of keys){const uri=globalThis.HERO_ART[k];assert.ok(uri&&uri.startsWith('data:image/webp;base64,'),k);
 const b=Buffer.from(uri.split(',')[1],'base64');assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');}
console.log('hero-art 28 assets PASS');
