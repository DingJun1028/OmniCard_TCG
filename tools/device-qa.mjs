#!/usr/bin/env node
/* 真機 QA 清單自動化（docs/DEVICE-QA.md）。
   計畫與證據判定分離：無截圖證據一律 not-run，絕不宣稱已跑截圖。
   chrome-devtools MCP 計畫：npx -y chrome-devtools-mcp@latest
   --no-performance-crux --no-usage-statistics --isolated（擋 CrUX 外送）。 */
export const VIEWPORT = { width: 450, height: 920, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
export const MCP_ARGS = ['-y','chrome-devtools-mcp@latest','--no-performance-crux','--no-usage-statistics','--isolated'];
export const QA_PLAN = [
  { id:'home-cta', label:'首頁單一 CTA 開始對戰', selector:'#homeCta, .home-cta', checks:['nonblank','cta-visible','no-horizontal-overflow'] },
  { id:'first-script', label:'首局三分鐘腳本', selector:'#firstScript, .first-script', checks:['nonblank','step-visible','cta-visible'] },
  { id:'hand-bottomnav', label:'手牌與底部選單不重疊', selector:'#hand', pair:'#bottomnav', checks:['nonblank','no-overlap','cards-contain'] },
  { id:'battlefield', label:'戰場資訊三層', selector:'#battlefield, #eunits', checks:['nonblank','badges-readable','cards-contain'] },
  { id:'stage-frame', label:'關卡專屬框與信物', selector:'.stageframe', checks:['nonblank','frame-visible','no-horizontal-overflow'] },
  { id:'avg-cutscene', label:'戰前／戰後過場', selector:'#avgFrameHead', checks:['nonblank','frame-visible','dialogue-visible'] },
  { id:'env-trap-labels', label:'環境／陷阱標籤不檔字', selector:'#envzone', setup:'開局後環境與雙方陷阱列可見', labelSelectors:['#etraps','#envzone','#ptraps'], checks:['nonblank','labels-no-overlap','labels-readable','no-horizontal-overflow'] },
  { id:'unit-zone-labels', label:'單位區標籤與提示不檔字', selector:'#punits', setup:'空場與有單位各截一張', labelSelectors:['#eunits','#envzone','#punits'], checks:['nonblank','labels-no-overlap','labels-readable','cards-contain'] },
  { id:'mulligan-hand', label:'起手調度手牌不檔字', selector:'#hand', pair:'#bottomnav', setup:'起手調度中、手牌 5 張', checks:['nonblank','no-overlap','cards-contain','touch-target'] },
];
export const MIN_TOUCH_PX = 44;
export const MIN_LABEL_FONT_PX = 11;
export const LABEL_GAP_PX = 2;
export function screenshotPlan(base='arena/index.html'){
  return QA_PLAN.map(s=>({ ...s, viewport:{...VIEWPORT}, url:base,
    file:`qa-shots/${s.id}-450x920.png`,
    mcp:{ command:'npx', args:[...MCP_ARGS], steps:[
      `emulate ${VIEWPORT.width}x${VIEWPORT.height} mobile touch`,
      `navigate ${base}`, `wait ${s.selector}`, `screenshot ${s.id}-450x920.png`,
      'collect bounding boxes + computed object-fit for slot checks'] } }));
}
export function rectOverlapArea(a,b){
  if(!a||!b) return 0;
  const w=Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x);
  const h=Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y);
  return (w>0&&h>0)?w*h:0;
}
/* labels: [{id,rect:{x,y,width,height},fontSize?,truncated?}] 逐對檔字檢查 */
export function checkLabelPairs(labels=[]){
  const fails=[];
  for(const l of labels){
    if(!l.rect||l.rect.width<=0||l.rect.height<=0) fails.push('label-empty:'+l.id);
    if(l.fontSize!=null&&l.fontSize<MIN_LABEL_FONT_PX) fails.push('label-font-too-small:'+l.id);
    if(l.truncated) fails.push('label-truncated:'+l.id);
    if(l.rect&&(l.rect.x<-1||l.rect.x+l.rect.width>VIEWPORT.width+1)) fails.push('label-outside-viewport-x:'+l.id);
  }
  for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++){
    const a=labels[i],b=labels[j];
    if(rectOverlapArea(a.rect,b.rect)>LABEL_GAP_PX) fails.push(`label-overlap:${a.id}/${b.id}`);
  }
  return fails;
}
/* geometry: {slot:{x,y,width,height}, pair?, objectFit?, blank?, overflowX?} */
export function checkSlotGeometry(slot, g={}){
  const fails=[];
  if(!g.slot || g.slot.width<=0 || g.slot.height<=0) fails.push('slot-missing-or-empty');
  if(g.blank) fails.push('blank');
  if(g.overflowX) fails.push('horizontal-overflow');
  if(slot.checks.includes('cards-contain') && g.objectFit && g.objectFit!=='contain') fails.push('image-distorted:'+g.objectFit);
  if(slot.checks.includes('no-overlap') && g.slot && g.pair){
    const a=g.slot,b=g.pair;
    if(a.x < b.x+b.width && a.x+a.width > b.x && a.y < b.y+b.height && a.y+a.height > b.y) fails.push('overlap');
  }
  if(g.slot && (g.slot.x < -1 || g.slot.x+g.slot.width > VIEWPORT.width+1)) fails.push('outside-viewport-x');
  if(slot.checks.includes('labels-no-overlap')||slot.checks.includes('labels-readable')){
    if(!Array.isArray(g.labels)||g.labels.length<2) fails.push('label-geometry-missing');
    else fails.push(...checkLabelPairs(g.labels));
  }
  if(slot.checks.includes('touch-target')){
    const t=g.touchTarget||g.slot;
    if(!t||t.width<MIN_TOUCH_PX||t.height<MIN_TOUCH_PX) fails.push('touch-target-too-small');
  }
  if(g.image&&g.image.naturalWidth>0&&g.image.naturalHeight>0&&g.image.width>0&&g.image.height>0){
    const dev=Math.abs((g.image.width/g.image.height)/(g.image.naturalWidth/g.image.naturalHeight)-1);
    if(dev>0.01&&g.objectFit!=='contain'&&g.objectFit!=='cover') fails.push('image-aspect-distorted');
  }
  if(g.slot&&g.bottomNavHeight!=null&&g.slot.y+g.slot.height>VIEWPORT.height-g.bottomNavHeight+1&&slot.checks.includes('no-overlap')) fails.push('slot-under-bottomnav');
  return { id:slot.id, ok:fails.length===0, fails };
}
/* evidence: { [slotId]: {file, bytes, geometry} }；缺證據 = not-run，不是通過 */
export function evaluateEvidence(evidence={}){
  const slots=QA_PLAN.map(s=>{
    const e=evidence[s.id];
    if(!e || !e.file || !(e.bytes>0)) return { id:s.id, status:'not-run', fails:['screenshot-evidence-missing'] };
    const g=checkSlotGeometry(s, e.geometry||{});
    return { id:s.id, status:g.ok?'pass':'fail', file:e.file, bytes:e.bytes, fails:g.fails };
  });
  const pass=slots.filter(s=>s.status==='pass').length;
  return { viewport:{...VIEWPORT}, slots, pass, total:slots.length,
    verdict: pass===slots.length ? 'pass' : (slots.some(s=>s.status==='fail') ? 'fail' : 'not-run'),
    note:'截圖是證據不是核准；not-run 不得宣稱真機 QA 通過' };
}
/* 實跑準備：產生 manifest 範本（全 not-run），不宣稱已截圖 */
export function prepareRun({commit=null,base='arena/index.html'}={}){
  return { kind:'omnicard-device-qa', version:2, commit, viewport:{...VIEWPORT},
    capturedAt:null, device:null, verdict:'not-run',
    note:'範本僅供實跑填寫；填入截圖檔、bytes、sha256、geometry 後才判定',
    slots:screenshotPlan(base).map(p=>({id:p.id,file:p.file,selector:p.selector,setup:p.setup||null,
      labelSelectors:p.labelSelectors||[],status:'not-run',bytes:0,sha256:null,geometry:null})) };
}
export function validateEvidenceManifest(m={}, {expectedCommit=null}={}){
  const fails=[];
  if(m.kind!=='omnicard-device-qa') fails.push('manifest-kind');
  if(!m.viewport||m.viewport.width!==VIEWPORT.width||m.viewport.height!==VIEWPORT.height) fails.push('manifest-viewport');
  if(expectedCommit&&m.commit!==expectedCommit) fails.push('manifest-commit-mismatch');
  if(!m.capturedAt||Number.isNaN(Date.parse(m.capturedAt))) fails.push('manifest-captured-at');
  if(!m.device) fails.push('manifest-device');
  const byId=new Map((m.slots||[]).map(s=>[s.id,s]));
  for(const s of QA_PLAN){
    const e=byId.get(s.id);
    if(!e){fails.push('manifest-slot-missing:'+s.id);continue;}
    if(e.status==='pass'||e.status==='fail'){
      if(!(e.bytes>0)) fails.push('manifest-bytes:'+s.id);
      if(!/^[0-9a-f]{64}$/.test(e.sha256||'')) fails.push('manifest-sha256:'+s.id);
      if(!e.geometry) fails.push('manifest-geometry:'+s.id);
    }
  }
  return { ok:fails.length===0, fails };
}
if(import.meta.url===`file://${process.argv[1]}`){
  console.log(JSON.stringify(process.argv.includes('--prepare')?prepareRun({commit:(process.argv.includes('--commit')?process.argv[process.argv.indexOf('--commit')+1]:null)}):{plan:screenshotPlan(), verdict:evaluateEvidence({})},null,2));
}
