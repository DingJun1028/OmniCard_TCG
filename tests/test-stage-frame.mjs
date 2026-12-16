// 關卡專屬框＋過場：34 關覆蓋、7 框、信物/機制融合、圖片等比例、arena 接入
import { readFileSync } from 'node:fs';
import { CAMPAIGN_STAGES } from '../src/campaign/campaign.mjs';
import { STAGE_STORY } from '../src/campaign/story.mjs';
import { ARC_FRAMES, arcKeyForStage, stageFrame } from '../src/campaign/stage-frame.mjs';
let n=0; const ok=(c,m)=>{n++; if(!c){console.error('FAIL',m); process.exit(1);}};
ok(Object.keys(ARC_FRAMES).length===7,'7 arc frames');
const arena=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../arena/stage-frame.js',import.meta.url),'utf8');
const docs=readFileSync(new URL('../docs/STAGE-FRAME.md',import.meta.url),'utf8');
ok(arena.includes('stage-frame.js')&&arena.includes('avgFrameHead')&&arena.includes('stageframe'),'arena frame wired');
ok(arena.includes('.stageframe img{object-fit:contain')&&arena.includes('#avgPortrait img{object-fit:contain'),'images contain undistorted');
ok(!arena.includes('object-fit:fill'),'no fill distortion');
const counts={};
for(const s of CAMPAIGN_STAGES){
  const e=STAGE_STORY[s.id]; ok(e,`story ${s.id}`);
  const key=arcKeyForStage(s.id); counts[key]=(counts[key]||0)+1;
  for(const [phase,win] of [['pre',true],['post',true],['post',false]]){
    const f=stageFrame(s.id,e,phase,win);
    ok(f.name&&f.motif&&f.accent&&f.trim,`${s.id} frame fields`);
    ok(f.token===e.token&&f.caption.includes(e.token),`${s.id} ${phase} token in caption`);
    ok(f.caption.includes(e.mechanic.keyword),`${s.id} ${phase} mechanic fused`);
    ok(!f.caption.includes('犧牲'),`${s.id} canon`);
  }
  ok(stageFrame(s.id,e,'pre').caption.includes(e.mechanic.card),`${s.id} pre card fn`);
  ok(js.includes('OmniStageFrame'),`${s.id} arena sync`);
}
ok(JSON.stringify(counts)===JSON.stringify({main:9,design:2,gods:11,valhalla:4,heliopolis:3,takamagahara:3,genesis:2}),'arc counts 9/2/11/4/3/3/2 =34');
for(const f of Object.values(ARC_FRAMES)) ok(docs.includes(f.name),`docs ${f.name}`);
console.log(`test-stage-frame ${n} assertions PASS (34 stages, 7 frames, token+mechanic fusion)`);
