import {readFileSync} from 'node:fs';
const d=JSON.parse(readFileSync(new URL('../sets/dimension-courier-124/cards.json',import.meta.url)));
const ids=new Set(); let err=0;
for(const c of d.cards){ if(ids.has(c.Card_ID)){console.error('dup',c.Card_ID);err++} ids.add(c.Card_ID);
  if(!c.Card_Name||c.Mana_Cost==null){console.error('missing',c.Card_ID);err++}
  if(JSON.stringify(c).includes('主將')){console.error('canon 主將',c.Card_ID);err++} }
console.log(`cards=${d.cards.length} errors=${err}`); process.exit(err?1:0);
