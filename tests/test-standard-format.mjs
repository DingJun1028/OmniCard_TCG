import assert from 'node:assert';
import { FORMATS, globalId, parseGlobalId, isStandardLegal, validateDeck } from '../src/formats/standard.mjs';
let n = 0; const t = (f) => { f(); n++; };
t(() => assert.equal(FORMATS.standard.size, 192));
t(() => assert.ok(isStandardLegal('courier124') && isStandardLegal('omnicard68')));
t(() => assert.ok(!isStandardLegal('cc01') && !isStandardLegal('dc01') && !isStandardLegal('stage')));
t(() => assert.notEqual(globalId('courier124', '001'), globalId('omnicard68', '001'))); // 同號碰撞解
t(() => assert.deepEqual(parseGlobalId('omni:OMNI-CORE-01'), { ns: 'omni', id: 'OMNI-CORE-01' }));
t(() => assert.equal(validateDeck(Array.from({length:30},(_,i)=>({pool:'courier124',id:String(i)}))).ok, true));
t(() => assert.equal(validateDeck([{pool:'dc01',id:'001'}]).ok, false));
t(() => assert.ok(validateDeck(Array.from({length:30},()=>({pool:'omnicard68',id:'X',rarity:'L'}))).errors.some(e=>e.includes('上限'))));
console.log(`test-standard-format ${n}/${n} PASS`);
