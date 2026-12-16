import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { cleanRef, sanitizeEvent, affiliateSummary, aggregateVoluntaryExports, voluntaryAffiliateExport } from '../src/affiliate/affiliate-local.mjs';
let n=0; const t=(fn)=>{fn();n++;};
// ref 清洗
t(()=>assert.equal(cleanRef('LINE'),'line'));
t(()=>assert.equal(cleanRef('bad ref!'),'direct'));
t(()=>assert.equal(cleanRef('x'.repeat(33)),'direct'));
// 白名單清洗：個資全丟
t(()=>assert.deepEqual(
  sanitizeEvent({e:'page_view',ref:'Share',anonId:'a-1',email:'x@y.z',name:'n',ip:'1.2.3.4',deck:'OMNI-DECK-1.a',hand:[1]}),
  {e:'page_view',ref:'share'}));
t(()=>assert.equal(sanitizeEvent({e:'unknown_event'}),null));
t(()=>assert.deepEqual(sanitizeEvent({e:'share_click',ref:'line',kind:'result_card',win:true}),
  {e:'share_click',ref:'line',kind:'result_card',win:true}));
// 歸因＋挑戰轉換（含舊版 share_click kind 相容）
const ev=[
 {e:'page_view',ref:'line'},{e:'play_start',ref:'line'},{e:'match_start',ref:'line'},
 {e:'match_complete',ref:'line',win:true},{e:'share_click',ref:'line',kind:'result_card'},
 {e:'page_view',ref:'share'},{e:'challenge_view',ref:'share'},
 {e:'page_view',ref:'share'},{e:'challenge_view',ref:'share'},
 {e:'challenge_accept',ref:'share'},
 {e:'share_click',ref:'share',kind:'challenge_accept'}, // 舊版
];
const s=affiliateSummary(ev,{refFirst:'line',refLast:'share'});
t(()=>assert.equal(s.localOnly,true)&&assert.equal(s.autoUpload,false)&&assert.equal(s.personalData,false));
t(()=>assert.equal(s.refFirst,'line')&&assert.equal(s.refLast,'share'));
t(()=>assert.equal(s.challenge.view,2)&&assert.equal(s.challenge.accept,2)&&assert.equal(s.challenge.acceptRate,100));
t(()=>assert.equal(s.challenge.resultCardShares,1));
const line=s.refs.find(r=>r.ref==='line'), share=s.refs.find(r=>r.ref==='share');
t(()=>assert.equal(line.playRate,100)&&assert.equal(line.completeRate,100)&&assert.equal(line.shareRate,100));
t(()=>assert.equal(share.page_view,2)&&assert.equal(share.challengeAcceptRate,100));
// 自願匯出彙總：只收 voluntary，壞檔拒絕，個資不入彙總
const agg=aggregateVoluntaryExports([
 {voluntary:true,events:ev,summary:{anonId:'secret'}},
 JSON.stringify({voluntary:true,events:[{e:'page_view',ref:'itch',email:'x@y.z'}]}),
 {voluntary:false,events:ev},
 'not json',
 {events:ev},
]);
t(()=>assert.deepEqual(agg.files,{accepted:2,rejected:3,total:5}));
t(()=>assert.equal(agg.totals.page_view,4)); // line1+share2+itch1
t(()=>assert.ok(!JSON.stringify(agg).includes('secret')&&!JSON.stringify(agg).includes('x@y.z')));
t(()=>assert.ok(agg.duplicateWarning.includes('重複計數')));
const ve=voluntaryAffiliateExport(ev,{refFirst:'line'});
t(()=>assert.equal(ve.voluntary,true)&&assert.equal(ve.affiliate.challenge.accept,2));
t(()=>assert.ok(ve.events.every(e=>Object.keys(e).every(k=>['e','ref','kind','win'].includes(k)))));
// arena 接入＋不上傳
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const mirror=readFileSync(new URL('../arena/affiliate-local.js',import.meta.url),'utf8');
for(const x of ['affiliate-local.js','OmniAffiliate','data-affiliate-summary','data-affiliate-import','data-affiliate-export',
  'challenge_view','challenge_accept','aggregateVoluntaryExports'])
  t(()=>assert.ok(html.includes(x),`arena missing ${x}`));
t(()=>assert.ok(!mirror.includes('fetch(')&&!mirror.includes('sendBeacon')&&!mirror.includes('XMLHttpRequest')));
const docs=readFileSync(new URL('../docs/AFFILIATE-LOCAL.md',import.meta.url),'utf8');
t(()=>assert.ok(docs.includes('不自動上傳')&&docs.includes('不蒐個資')));
console.log(`test-affiliate-local ${n}/${n} PASS`);
