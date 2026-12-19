import assert from 'node:assert';import{readFileSync}from'node:fs';
const h=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const f=readFileSync(new URL('../arena/faction-frame.css',import.meta.url),'utf8');
const u=readFileSync(new URL('../arena/hero-ui.js',import.meta.url),'utf8');
assert.ok(h.includes('#battlefield{height:auto!important'));
assert.ok(h.includes('#hand .card{flex:0 0 76px'));
assert.ok(f.includes('object-position:center top'));
assert.ok(u.includes('object-position:center;')&&u.includes('last-child:nth-child(odd)'));
console.log('g3-real-device PASS');
