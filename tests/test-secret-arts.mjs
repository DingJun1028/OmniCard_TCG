// 六式奧義測試：定義、獨立牌組抽取、共通＋個別條件、收藏自選接線
import assert from 'node:assert';
import {SECRET_ARTS,SECRET_ART_IDS,secretArtById,pickSecretArt,secretArtCondition}
  from '../src/secret-arts/secret-arts.mjs';
import {createCollection,selectSecretArt,recordSecretArtSeen,recordSecretArtUsed,mergeImport}
  from '../src/collection/collection.mjs';

// 定義：六式、費用 5/6/6/7/7/8、英文定版名
assert.equal(SECRET_ARTS.length,6);
assert.deepEqual(SECRET_ARTS.map(a=>a.cost),[5,6,6,7,7,8]);
assert.deepEqual(SECRET_ART_IDS,['ART-1','ART-2','ART-3','ART-4','ART-5','ART-6']);
assert.equal(secretArtById('ART-1').nameEn,'First Art: True Sight');
assert.equal(secretArtById('ART-6').nameEn,'Sixth Art: Unity of Beginning and End');
assert.equal(secretArtById('ART-9'),null);

// 獨立牌組抽取：未解鎖隨機（忽略選擇）、解鎖用自選、無效選擇退回隨機
assert.equal(pickSecretArt({unlocked:false,selection:'ART-6',rng:()=>0}).id,'ART-1');
assert.equal(pickSecretArt({unlocked:true,selection:'ART-6',rng:()=>0}).id,'ART-6');
assert.equal(pickSecretArt({unlocked:true,selection:null,rng:()=>0.99}).id,'ART-6');
assert.equal(pickSecretArt({unlocked:true,selection:'ART-9',rng:()=>0.5}).id,'ART-4');

// 共通條件
const base={used:false,hasJunAiKey:true,loyalty:5,ownHp:15,foeHp:30,cpu:10,
  unitCount:2,graveyardCount:2,handCount:3};
for(const a of SECRET_ARTS) assert.equal(secretArtCondition(a,base).ok,true,a.id);
assert.match(secretArtCondition(SECRET_ARTS[0],{...base,used:true}).reason,/移出對局/);
assert.match(secretArtCondition(SECRET_ARTS[0],{...base,hasJunAiKey:false}).reason,/JunAiKey/);
assert.match(secretArtCondition(SECRET_ARTS[0],{...base,ownHp:16,foeHp:11}).reason,/15 以下/);
assert.equal(secretArtCondition(SECRET_ARTS[0],{...base,ownHp:30,foeHp:10}).ok,true);
assert.match(secretArtCondition(SECRET_ARTS[5],{...base,cpu:7}).reason,/運算點不足/);
assert.equal(secretArtCondition(null,base).ok,false);

// 個別條件
assert.match(secretArtCondition(secretArtById('ART-2'),{...base,unitCount:0}).reason,/至少 1 個單位/);
assert.match(secretArtCondition(secretArtById('ART-3'),{...base,unitCount:1}).reason,/至少 2 個單位/);
assert.match(secretArtCondition(secretArtById('ART-4'),{...base,graveyardCount:1}).reason,/棄牌區/);
assert.match(secretArtCondition(secretArtById('ART-5'),{...base,handCount:2}).reason,/手牌至少 3/);
assert.match(secretArtCondition(secretArtById('ART-6'),{...base,loyalty:4}).reason,/忠誠度 5/);

// 收藏自選接線：未解鎖不可選、解鎖可選、隨機可清、seen/used 紀錄、匯入聯集
const coll=createCollection();
assert.equal(selectSecretArt(coll,'ART-3',SECRET_ART_IDS),false);
assert.equal(coll.secretArtSelection,null);
coll.unlockedRewards.push('secret-art-select');
assert.equal(selectSecretArt(coll,'ART-9',SECRET_ART_IDS),false);
assert.equal(selectSecretArt(coll,'ART-3',SECRET_ART_IDS),true);
assert.equal(coll.secretArtSelection,'ART-3');
recordSecretArtSeen(coll,'ART-3');recordSecretArtSeen(coll,'ART-3');
recordSecretArtUsed(coll,'ART-3');
assert.deepEqual(coll.secretArtsSeen,['ART-3']);
assert.deepEqual(coll.secretArtsUsed,['ART-3']);
const other=createCollection();
other.secretArtsSeen=['ART-1'];other.secretArtsUsed=['ART-1'];
other.secretArtSelection='ART-1';
mergeImport(coll,other,[]);
assert.deepEqual([...coll.secretArtsSeen].sort(),['ART-1','ART-3']);
assert.equal(coll.secretArtSelection,'ART-3'); // 本機選擇不被匯入覆寫
assert.equal(selectSecretArt(coll,null,SECRET_ART_IDS),true);
assert.equal(coll.secretArtSelection,null);

console.log('test-secret-arts: all assertions passed');
