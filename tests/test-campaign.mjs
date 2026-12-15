import assert from 'node:assert';
import {CAMPAIGN_STAGES,campaignNew,isUnlocked,recordResult,nextStage} from '../src/campaign/campaign.mjs';
assert.equal(CAMPAIGN_STAGES.length,34);
assert.equal(CAMPAIGN_STAGES.filter(s=>s.arc==='正傳').length,9);
assert.equal(new Set(CAMPAIGN_STAGES.map(s=>s.id)).size,34);
assert.ok(CAMPAIGN_STAGES.every((s,i)=>s.order===i+1&&s.enemyHp>=20&&s.title&&s.objective));
let p=campaignNew();
assert.ok(isUnlocked(p,CAMPAIGN_STAGES[0]));assert.ok(!isUnlocked(p,CAMPAIGN_STAGES[1]));
recordResult(p,CAMPAIGN_STAGES[0].id,false);assert.ok(!isUnlocked(p,CAMPAIGN_STAGES[1]));
recordResult(p,CAMPAIGN_STAGES[0].id,true);assert.ok(isUnlocked(p,CAMPAIGN_STAGES[1]));
assert.equal(nextStage(p).id,CAMPAIGN_STAGES[1].id);
for(const s of CAMPAIGN_STAGES)recordResult(p,s.id,true);
assert.equal(nextStage(p),null);
console.log('campaign ok 34 stages');

/* 星級與獎勵 */
import {starPar,rateStars,totalStars,normalizeCampaign,STAR_MILESTONES} from '../src/campaign/campaign.mjs';
assert.equal(starPar(CAMPAIGN_STAGES[0]),10);assert.equal(starPar(CAMPAIGN_STAGES[33]),14);
assert.equal(rateStars(CAMPAIGN_STAGES[0],{win:false,playerHp:25,turns:3}),0);
assert.equal(rateStars(CAMPAIGN_STAGES[0],{win:true,playerHp:12,turns:99}),1);
assert.equal(rateStars(CAMPAIGN_STAGES[0],{win:true,playerHp:13,turns:99}),2);
assert.equal(rateStars(CAMPAIGN_STAGES[0],{win:true,playerHp:25,turns:10}),3);
let q=normalizeCampaign({version:1,cleared:[],attempts:{}}); /* 舊存檔相容 */
let r=recordResult(q,CAMPAIGN_STAGES[0].id,true,{playerHp:25,turns:8});
assert.equal(r.best,3);assert.equal(r.newStars,3);assert.equal(r.reward.shards,60);assert.equal(r.reward.pack,1);
r=recordResult(q,CAMPAIGN_STAGES[0].id,true,{playerHp:25,turns:8}); /* 重打不刷 */
assert.equal(r.newStars,0);assert.equal(r.reward.shards,0);assert.equal(r.reward.pack,0);
r=recordResult(q,CAMPAIGN_STAGES[1].id,true,{playerHp:1,turns:99});
assert.equal(r.best,1);assert.equal(totalStars(q),4);
for(const s of CAMPAIGN_STAGES)recordResult(q,s.id,true,{playerHp:25,turns:1});
assert.equal(totalStars(q),102);assert.deepEqual(q.titles,STAR_MILESTONES.map(m=>m.title));
console.log('campaign stars ok 102 max');
