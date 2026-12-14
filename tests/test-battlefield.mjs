import assert from 'node:assert';
import {RULES,createGame,playCard,attack,startTurn,draw,sealCostBonus,estimatedCost,PHASE_ORDER} from '../src/engine/battlefield.mjs';
const deck=()=>Array.from({length:30},(_,i)=>({id:'T'+i,name:'單位'+i,kind:'unit',cost:1,atk:2,hp:2,kw:i===0?'':''}));
assert.equal(RULES.omnicard.bastionHp,30); assert.equal(RULES.omnicard.trapLimit,2);
assert.equal(RULES.courier.bastionHp,25); assert.equal(RULES.courier.trapLimit,3);
assert.equal(PHASE_ORDER.length,6);
let g=createGame('omnicard',deck(),deck());
assert.equal(g.players[0].hand.length,5); assert.equal(g.players[0].bastionHp,30);
startTurn(g,0,true); assert.equal(g.players[0].cpu,1); assert.equal(g.players[0].hand.length,5);
assert.equal(playCard(g,0,0).ok,true); assert.equal(g.players[0].units.length,1);
assert.ok(g.log.some(l=>l.includes('FSM 結算')));
// 陷阱上限（正典2）
g.players[0].cpu=9; g.players[0].hand=[{id:'x',name:'陷阱',kind:'trap',cost:0},{id:'y',name:'陷阱',kind:'trap',cost:0},{id:'z',name:'陷阱',kind:'trap',cost:0}];
playCard(g,0,0); playCard(g,0,0); assert.equal(playCard(g,0,0).ok,false);
// 空抽即敗
let g2=createGame('courier',deck(),deck()); g2.players[0].deck=[]; draw(g2,g2.players[0]); assert.equal(g2.winner,1);
assert.equal(sealCostBonus(1,0),2); assert.equal(sealCostBonus(1,5),0); assert.equal(estimatedCost(5),3);
// 攻擊主堡至勝
let g3=createGame('courier',deck(),deck()); g3.players[1].bastionHp=2;
g3.players[0].units=[{id:'a',name:'攻',kind:'unit',cost:1,atk:2,hp:2,curHp:2,sick:false}];
attack(g3,0,0,-1); assert.equal(g3.winner,0);
console.log('battlefield tests ok');
