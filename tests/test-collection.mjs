import assert from 'node:assert';
import fs from 'node:fs';
import {REWARDS,TRIAL_IDS,createCollection,derive,refreshUnlocks,markSeen,grant,dropCandidates,settleGame,addProblemBonus,equip,exportCollection,mergeImport} from '../src/collection/collection.mjs';
const set = JSON.parse(fs.readFileSync(new URL('../sets/omnicard-68/cards.json',import.meta.url),'utf8'));
const codex = set.cards.filter(c=>!TRIAL_IDS.has(c.cardId)).map(c=>({id:c.cardId,rarity:c.rarity}));
assert.equal(codex.length,53); assert.equal(REWARDS.length,18);
let c = createCollection(); assert.equal(derive(c,codex).maxScore,261);
// 見過不計擁有；試玩限定不計分母
markSeen(c,codex[0].id); markSeen(c,'DC01-011');
let d = derive(c,codex); assert.equal(d.ownedCount,0); assert.equal(d.seenCount,1);
// 邊界 9/10、24/25、39/40、52/53 與跨階補發、冪等
const grantN=(coll,n)=>{for(let i=0;i<n;i++)grant(coll,codex,codex[Object.keys(coll.owned).filter(id=>codex.some(x=>x.id===id)).length].id)};
grantN(c,9); assert.ok(!c.unlockedRewards.includes('frame-dawn'));
grantN(c,1); assert.ok(c.unlockedRewards.includes('frame-dawn')); assert.equal(derive(c,codex).tier.title,'維度信使・見習');
grantN(c,14); assert.ok(!c.unlockedRewards.includes('title-messenger'));
grantN(c,1); assert.ok(c.unlockedRewards.includes('secret-art-select'));
grantN(c,14); assert.ok(!c.unlockedRewards.includes('frame-prismatic'));
grantN(c,1); assert.ok(c.unlockedRewards.includes('arena-theme-dimension'));
grantN(c,12); assert.ok(!c.unlockedRewards.includes('frame-cosmic'));
grantN(c,1); d=derive(c,codex); assert.equal(d.ownedCount,53); assert.equal(d.score,261); assert.ok(c.completedAt);
assert.equal(new Set(c.unlockedRewards).size,c.unlockedRewards.length);
assert.deepEqual(refreshUnlocks(c,codex),[]); // 冪等
// 重複取得只加 copies
const before=derive(c,codex).score; grant(c,codex,codex[0].id);
assert.equal(c.owned[codex[0].id].copies,2); assert.equal(derive(c,codex).score,before);
// 滿冊掉落不為空（重複卡，優先高稀有度）
assert.equal(dropCandidates(c,codex,true,()=>0).length,3);
assert.equal(dropCandidates(c,codex,false,()=>0).length,1);
// 副軌分數邊界 49/50、99/100、199/200
let c2=createCollection(); c2.bonusScore=49; refreshUnlocks(c2,codex);
assert.ok(!c2.unlockedRewards.includes('frame-score-50'));
c2.bonusScore=50; refreshUnlocks(c2,codex); assert.ok(c2.unlockedRewards.includes('frame-score-50'));
c2.bonusScore=99; refreshUnlocks(c2,codex); assert.ok(!c2.unlockedRewards.includes('frame-score-100'));
c2.bonusScore=100; refreshUnlocks(c2,codex); assert.ok(c2.unlockedRewards.includes('frame-score-100'));
c2.bonusScore=199; refreshUnlocks(c2,codex); assert.ok(!c2.unlockedRewards.includes('frame-score-200'));
c2.bonusScore=200; refreshUnlocks(c2,codex); assert.ok(c2.unlockedRewards.includes('frame-score-200'));
// 掉落：勝利 3 選 1 優先見過未擁有；敗北保底 1；結算統計
let c3=createCollection(); markSeen(c3,codex[5].id);
const drops=settleGame(c3,codex,true,()=>0.5);
assert.equal(drops.length,3); assert.equal(drops[0],codex[5].id); assert.equal(c3.stats.wins,1);
assert.equal(settleGame(c3,codex,false,()=>0.5).length,1); assert.equal(c3.stats.losses,1);
// 問題加分單局上限 +5
assert.equal(addProblemBonus(c3,9),5);
// 未解鎖不可裝備；解鎖後可裝備
assert.equal(equip(c3,'frameId','frame-dawn'),false);
assert.equal(equip(c,'frameId','frame-dawn'),true);
// 匯出/匯入聯集合併不倒退、未知 ID 保留不計入、跨階補發
let c4=createCollection(); grantN(c4,5);
const exported=JSON.parse(exportCollection(c));
let c5=createCollection(); const fresh=mergeImport(c5,exported,codex);
assert.equal(derive(c5,codex).ownedCount,53); assert.ok(c5.unlockedRewards.includes('frame-dawn')&&c5.unlockedRewards.includes('frame-cosmic'));
mergeImport(c4,{version:1,owned:{'UNKNOWN-1':{copies:1}},seen:{}},codex);
assert.equal(derive(c4,codex).ownedCount,5); assert.ok(c4.owned['UNKNOWN-1']);
assert.throws(()=>mergeImport(c4,{version:2,owned:{},seen:{}},codex));
// 競技場內嵌版同步檢查：18 獎勵 ID 與儲存鍵齊全
const arena=fs.readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
for(const r of REWARDS) assert.ok(arena.includes(r.id),'arena 缺 '+r.id);
assert.ok(arena.includes('omnicard.collection.v1'));
console.log('collection tests ok');
