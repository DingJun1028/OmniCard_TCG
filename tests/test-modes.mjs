import assert from 'node:assert';
import {createRequire} from 'node:module';
const M=createRequire(import.meta.url)('../arena/modes.js');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
// 推廣碼
ok(M.CODE_RE.test(M.genCode(()=>0.5)),'genCode format');
const s=M.fresh();s.affiliate.code='OMNI-ABC234';
ok(!M.redeem(s,'bad').ok,'redeem bad format');
ok(!M.redeem(s,'OMNI-ABC234').ok,'redeem own code rejected');
const r=M.redeem(s,'omni-xyz789');ok(r.ok&&r.reward.shards===100&&r.reward.pack===1,'redeem ok reward');
ok(!M.redeem(s,'OMNI-XYZ789').ok,'redeem duplicate rejected');
// 史詩戰役
ok(M.EPIC.length===12,'epic 12 chapters');
ok(M.EPIC[11].hero==='萬能元鑰核心','epic finale master key');
ok(M.epicUnlocked(s,0)&&!M.epicUnlocked(s,1),'epic sequential lock');
s.epic.cleared.push('epic-1');ok(M.epicUnlocked(s,1),'epic unlock after clear');
ok(M.EPIC.every((c,i)=>i===0||c.enemyHp>=M.EPIC[i-1].enemyHp),'epic hp non-decreasing');
// 爬塔
ok(M.towerEnemyHp(1)===22&&M.towerEnemyHp(100)===120,'tower hp scale+cap');
ok(M.towerPool(1)==='dc01'&&M.towerPool(10)==='dc01','tower pool rotation');
ok(M.towerReward(5).pack===1&&M.towerReward(10).pack===2&&!M.towerReward(3).pack,'tower rewards');
// 對決評分
ok(M.duelRatingDelta(true,1000)>0&&M.duelRatingDelta(false,1000)<0,'duel rating direction');
// 存檔往返
const store={v:{},getItem(k){return this.v[k]??null},setItem(k,x){this.v[k]=x}};
M.save(store,s);const s2=M.load(store);
ok(s2.affiliate.redeemed.includes('OMNI-XYZ789')&&s2.epic.cleared.includes('epic-1'),'save/load roundtrip');
console.log(`test-modes: ${n} assertions passed`);
