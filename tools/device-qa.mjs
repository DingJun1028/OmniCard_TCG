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
];
export function screenshotPlan(base='arena/index.html'){
  return QA_PLAN.map(s=>({ ...s, viewport:{...VIEWPORT}, url:base,
    file:`qa-shots/${s.id}-450x920.png`,
    mcp:{ command:'npx', args:[...MCP_ARGS], steps:[
      `emulate ${VIEWPORT.width}x${VIEWPORT.height} mobile touch`,
      `navigate ${base}`, `wait ${s.selector}`, `screenshot ${s.id}-450x920.png`,
      'collect bounding boxes + computed object-fit for slot checks'] } }));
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
if(import.meta.url===`file://${process.argv[1]}`){
  console.log(JSON.stringify({plan:screenshotPlan(), verdict:evaluateEvidence({})},null,2));
}
