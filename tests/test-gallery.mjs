import {readFileSync} from 'node:fs';
import assert from 'node:assert';
const html=readFileSync(new URL('../gallery/index.html',import.meta.url),'utf8');
const m=html.match(/const CARDS=(\[.*\]);\nconst grid/s); assert(m,'CARDS data');
const cards=JSON.parse(m[1]); assert.equal(cards.length,192);
assert.equal(new Set(cards.map(c=>c.file)).size,192);
assert(cards.every(c=>c.thumb.startsWith('data:image/webp;base64,')));
assert(cards.some(c=>c.file.includes('萬能元鑰核心')));
console.log('gallery ok 192');
