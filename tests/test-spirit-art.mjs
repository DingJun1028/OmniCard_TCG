import assert from 'node:assert';import fs from 'node:fs';
const art=fs.readFileSync(new URL('../arena/spirit-art.js',import.meta.url),'utf8');
const sp=fs.readFileSync(new URL('../arena/spirit.js',import.meta.url),'utf8');
for(const id of ['olympus','asgard','heliopolis','takamagahara','courier']){
  assert.ok(art.includes(id+":'data:image/webp;base64,"),id+' art present');}
assert.ok(sp.includes("sc.src='spirit-art.js'"),'lazy load');
assert.ok(sp.includes('object-fit:cover'),'proportional cover');
assert.ok(sp.includes('aspect-ratio:1/1'),'square ratio');
console.log('test-spirit-art ok');
