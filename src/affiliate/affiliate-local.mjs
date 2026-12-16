// 聯盟後端本機版（docs/AFFILIATE-LOCAL.md）：?ref 歸因＋分享挑戰轉換＋自願匯出彙總。
// 純本機純邏輯：不自動上傳、不蒐個資；匯入彙總只保留白名單欄位。
export const AFFILIATE_EVENTS = ['page_view','play_start','tutorial_complete','match_start','match_complete','mode_enter','feedback_click','share_click','return_visit','challenge_view','challenge_accept'];
const KINDS = new Set(['result_card','challenge_accept','challenge_view','replay','']);
export function cleanRef(v){ v=String(v||'').toLowerCase().trim(); return /^[a-z0-9_-]{1,32}$/.test(v)?v:'direct'; }
const num=(v)=>Math.max(0,Math.floor(Number(v)||0));
const rate=(a,b)=>b?Math.round(a/b*1000)/10:0;
// 白名單清洗單筆事件：丟棄 anonId/email/name/ip/deck/hand 等一切非白名單欄位。
export function sanitizeEvent(e={}){
  if(!e||typeof e!=='object'||!AFFILIATE_EVENTS.includes(e.e)) return null;
  const out={e:e.e,ref:cleanRef(e.ref)};
  const kind=String(e.kind||''); if(KINDS.has(kind)&&kind) out.kind=kind;
  if(typeof e.win==='boolean') out.win=e.win;
  // 平衡真人數據（docs/BALANCE-IMPORT.md）：match_complete 保留先後手/打出卡 id/回合，白名單清洗。
  if(e.e==='match_complete'){
    if(typeof e.first==='boolean') out.first=e.first;
    const cards=(Array.isArray(e.cards)?e.cards:[]).filter(c=>typeof c==='string'&&/^[A-Za-z0-9:_-]{1,40}$/.test(c)).slice(0,60);
    if(cards.length) out.cards=cards;
    const turn=Math.floor(Number(e.turn)||0); if(turn>0&&turn<=200) out.turn=turn;
  }
  return out;
}
export function sanitizeEvents(events=[]){ return (Array.isArray(events)?events:[]).map(sanitizeEvent).filter(Boolean); }
function blankRef(){ return {page_view:0,play_start:0,match_start:0,match_complete:0,share_click:0,challenge_view:0,challenge_accept:0,result_card:0,return_visit:0}; }
export function affiliateSummary(events=[],meta={}){
  const clean=sanitizeEvents(events), byRef={}, totals=blankRef();
  let refFirst=cleanRef(meta.refFirst||''), refLast=cleanRef(meta.refLast||'');
  if(!meta.refFirst&&clean.length) refFirst=clean[0].ref;
  if(!meta.refLast&&clean.length) refLast=clean[clean.length-1].ref;
  for(const e of clean){
    const r=byRef[e.ref]||(byRef[e.ref]=blankRef());
    const bump=(k)=>{ if(k in r){r[k]++;totals[k]++;} };
    bump(e.e);
    if(e.e==='share_click'&&e.kind==='challenge_accept') bump('challenge_accept'); // 舊版相容
    if(e.e==='share_click'&&e.kind==='result_card') bump('result_card');
  }
  const refs=Object.keys(byRef).sort().map(ref=>{
    const c=byRef[ref];
    return {ref,...c,
      playRate:rate(c.play_start,c.page_view),
      completeRate:rate(c.match_complete,c.match_start),
      shareRate:rate(c.share_click,c.match_complete),
      challengeAcceptRate:rate(c.challenge_accept,c.challenge_view||c.page_view)};
  });
  return {
    localOnly:true, autoUpload:false, personalData:false,
    refFirst, refLast, events:clean.length, totals,
    challenge:{view:totals.challenge_view,accept:totals.challenge_accept,
      acceptRate:rate(totals.challenge_accept,totals.challenge_view),
      resultCardShares:totals.result_card},
    refs,
  };
}
// 自願匯出彙總：只接受 voluntary:true 的匯出；非自願/壞檔計入 rejected，不猜、不補。
export function aggregateVoluntaryExports(exportsList=[]){
  const list=Array.isArray(exportsList)?exportsList:[exportsList];
  let accepted=0,rejected=0; const all=[];
  for(const item of list){
    let obj=item;
    if(typeof item==='string'){ try{obj=JSON.parse(item);}catch{rejected++;continue;} }
    if(!obj||typeof obj!=='object'||obj.voluntary!==true||!Array.isArray(obj.events)){rejected++;continue;}
    accepted++; all.push(...sanitizeEvents(obj.events));
  }
  return {
    voluntary:true, localOnly:true, autoUpload:false, personalData:false,
    note:'本機彙總自願匯出；未自動上傳、未蒐個資。Local aggregate of voluntary exports; never auto-uploaded, no personal data.',
    files:{accepted,rejected,total:list.length},
    duplicateWarning:'無匿名 ID 可去重；同一玩家重複匯出會重複計數。No anon ID retained, so duplicate exports double-count.',
    ...affiliateSummary(all),
  };
}
export function voluntaryAffiliateExport(events=[],meta={}){
  return {voluntary:true,note:'玩家自願匯出；未自動上傳。Voluntary export; never auto-uploaded.',
    affiliate:affiliateSummary(events,meta),events:sanitizeEvents(events)};
}
