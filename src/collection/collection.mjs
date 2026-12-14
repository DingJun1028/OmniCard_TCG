// OmniCard 收藏冊核心邏輯（移植自 OmniCard docs/COLLECTION-REWARDS.md 定版規格）
// 純函式、零相依：競技場（arena/index.html 內嵌同步版）與測試共用同一套規則。
// 獎勵僅外觀／稱號／便利（奧義自選），不影響任何卡牌數值與勝負判定。
export const COLLECTION_KEY = 'omnicard.collection.v1';
export const TRIAL_IDS = new Set([
  ...Array.from({length:10},(_,i)=>'DC01-'+String(11+i).padStart(3,'0')),
  ...Array.from({length:5},(_,i)=>'DC01-'+String(61+i).padStart(3,'0')),
]); // DC01-011~020、DC01-061~065 試玩限定：只記見過，不計分母、不進掉落池
export const RARITY_SCORE = {common:1,uncommon:2,rare:3,epic:5,legendary:8,mythic:12,cosmic:20};
export const TIERS = [
  {at:0,name:'起步',title:null},
  {at:10,name:'一階',title:'維度信使・見習'},
  {at:25,name:'二階',title:'維度信使'},
  {at:40,name:'三階',title:'萬能收藏家'},
  {at:53,name:'滿冊',title:'第一建築師之友',complete:true},
];
// 18 獎勵（ID 一經發布不改名、不回收）：主軌 15（擁有門檻）＋副軌 3（加權分卡框）
export const REWARDS = [
  {id:'frame-dawn',name:'晨曦框',kind:'frame',need:{owned:10}},
  {id:'title-apprentice',name:'稱號・維度信使・見習',kind:'title',need:{owned:10}},
  {id:'codex-filter',name:'卡冊篩選／排序',kind:'feature',need:{owned:10}},
  {id:'title-messenger',name:'稱號・維度信使',kind:'title',need:{owned:25}},
  {id:'secret-art-select',name:'奧義自選',kind:'feature',need:{owned:25}},
  {id:'cardback-messenger',name:'信使紋卡背',kind:'cardback',need:{owned:25}},
  {id:'frame-prismatic',name:'稜鏡框',kind:'frame',need:{owned:40}},
  {id:'title-collector',name:'稱號・萬能收藏家',kind:'title',need:{owned:40}},
  {id:'master-alt-art',name:'母牌異圖',kind:'feature',need:{owned:40}},
  {id:'arena-theme-dimension',name:'競技場背景「維度之間」',kind:'theme',need:{owned:40}},
  {id:'frame-cosmic',name:'宇宙框',kind:'frame',need:{complete:true}},
  {id:'title-architect-friend',name:'稱號・第一建築師之友',kind:'title',need:{complete:true}},
  {id:'master-alt-art-final',name:'母牌異圖・終始版',kind:'feature',need:{complete:true}},
  {id:'secret-art-frames',name:'六式奧義全異圖框',kind:'frame',need:{complete:true}},
  {id:'badge-complete',name:'滿冊徽章＋日期戳',kind:'badge',need:{complete:true}},
  {id:'frame-score-50',name:'真見框',kind:'frame',need:{score:50}},
  {id:'frame-score-100',name:'信約框',kind:'frame',need:{score:100}},
  {id:'frame-score-200',name:'終始框',kind:'frame',need:{score:200}},
];
const now = () => new Date().toISOString();
export function createCollection(){
  return {version:1,owned:{},seen:{},bonusScore:0,unlockedRewards:[],
    equipped:{frameId:null,titleId:null,cardBackId:null,masterAltArt:false,arenaThemeId:null},
    secretArtSelection:null,secretArtsSeen:[],secretArtsUsed:[],
    stats:{wins:0,losses:0,games:0,problemsResolved:0},completedAt:null,updatedAt:now()};
}
// codex: [{id,rarity}] 卡冊（分母，現行 53）；衍生值即時計算、不儲存
export function derive(coll,codex){
  const ids = new Set(codex.map(c=>c.id));
  const ownedIds = Object.keys(coll.owned).filter(id=>ids.has(id));
  const seenIds = Object.keys(coll.seen).filter(id=>ids.has(id)&&!coll.seen[id].trial);
  const score = codex.filter(c=>coll.owned[c.id]).reduce((s,c)=>s+(RARITY_SCORE[c.rarity]||0),0) + (coll.bonusScore||0);
  const complete = codex.length>0 && ownedIds.length>=codex.length;
  let tier = TIERS[0];
  for(const t of TIERS){ if(t.complete ? complete : ownedIds.length>=t.at) tier=t; }
  const next = TIERS.find(t=>t.complete ? !complete : ownedIds.length<t.at) || null;
  return {ownedCount:ownedIds.length,seenCount:seenIds.length,total:codex.length,
    percent:codex.length?Math.round(ownedIds.length/codex.length*1000)/10:0,
    score,maxScore:codex.reduce((s,c)=>s+(RARITY_SCORE[c.rarity]||0),0),
    tier,next,nextGap:next?(next.complete?codex.length:next.at)-ownedIds.length:0,complete};
}
export function refreshUnlocks(coll,codex){
  const d = derive(coll,codex), fresh = [];
  for(const r of REWARDS){
    const ok = r.need.complete ? d.complete : r.need.owned!=null ? d.ownedCount>=r.need.owned : d.score>=r.need.score;
    if(ok && !coll.unlockedRewards.includes(r.id)){ coll.unlockedRewards.push(r.id); fresh.push(r.id); }
  }
  if(d.complete && !coll.completedAt) coll.completedAt = now();
  coll.updatedAt = now();
  return fresh;
}
export function markSeen(coll,id){
  const t = now(), s = coll.seen[id];
  if(s){ s.lastSeenAt=t; s.seenCount=(s.seenCount||1)+1; }
  else coll.seen[id] = {firstSeenAt:t,lastSeenAt:t,seenCount:1,trial:TRIAL_IDS.has(id)};
  coll.updatedAt = t;
}
export function grant(coll,codex,id,source='drop'){
  const t = now();
  if(coll.owned[id]) coll.owned[id].copies++;
  else coll.owned[id] = {copies:1,firstOwnedAt:t,source};
  if(!coll.seen[id]) coll.seen[id] = {firstSeenAt:t,lastSeenAt:t,seenCount:1,trial:TRIAL_IDS.has(id)};
  return refreshUnlocks(coll,codex);
}
// 掉落：勝利 3 選 1（優先見過未擁有，不足補未見）；敗北保底 1（見過未擁有→未見）；
// 滿冊改發重複卡（優先高稀有度），結算掉落永不為空。rng 可注入以利測試。
export function dropCandidates(coll,codex,win,rng=Math.random){
  const unowned = codex.filter(c=>!coll.owned[c.id]);
  const shuffle = a => a.map(x=>[rng(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  if(!unowned.length){
    const byRarity = [...codex].sort((a,b)=>(RARITY_SCORE[b.rarity]||0)-(RARITY_SCORE[a.rarity]||0));
    return byRarity.slice(0,win?3:1).map(c=>c.id);
  }
  const seenUnowned = shuffle(unowned.filter(c=>coll.seen[c.id]));
  const unseen = shuffle(unowned.filter(c=>!coll.seen[c.id]));
  return [...seenUnowned,...unseen].slice(0,win?3:1).map(c=>c.id);
}
export function settleGame(coll,codex,win,rng=Math.random){
  coll.stats.games++; if(win) coll.stats.wins++; else coll.stats.losses++;
  coll.updatedAt = now();
  return dropCandidates(coll,codex,win,rng);
}
export function addProblemBonus(coll,resolvedThisGame){
  const add = Math.min(5,Math.max(0,resolvedThisGame|0)); // 單局上限 +5
  coll.bonusScore = (coll.bonusScore||0)+add;
  coll.stats.problemsResolved += Math.max(0,resolvedThisGame|0);
  coll.updatedAt = now();
  return add;
}
const SLOT_KIND = {frameId:'frame',titleId:'title',cardBackId:'cardback',arenaThemeId:'theme'};
export function equip(coll,slot,id){
  if(id==null){ coll.equipped[slot]=null; return true; }
  const r = REWARDS.find(x=>x.id===id);
  if(!r || r.kind!==SLOT_KIND[slot] || !coll.unlockedRewards.includes(id)) return false; // 未解鎖不可裝備
  coll.equipped[slot]=id; coll.updatedAt=now(); return true;
}
export function exportCollection(coll){ return JSON.stringify({...coll,exportedAt:now()},null,2); }
// 匯入聯集合併：不倒退本機較新進度；未知 cardId 保留但不計入（derive 過濾）
export function mergeImport(coll,data,codex){
  if(!data || data.version!==1 || typeof data.owned!=='object' || typeof data.seen!=='object')
    throw new Error('收藏 JSON 格式不符（version 須為 1）');
  for(const [id,o] of Object.entries(data.owned)){
    if(!coll.owned[id]) coll.owned[id] = {copies:o.copies||1,firstOwnedAt:o.firstOwnedAt||now(),source:'import'};
    else { coll.owned[id].copies = Math.max(coll.owned[id].copies,o.copies||1);
      if(o.firstOwnedAt && o.firstOwnedAt<coll.owned[id].firstOwnedAt) coll.owned[id].firstOwnedAt=o.firstOwnedAt; }
  }
  for(const [id,s] of Object.entries(data.seen)){
    if(!coll.seen[id]) coll.seen[id] = {...s};
    else { const c=coll.seen[id];
      if(s.firstSeenAt && s.firstSeenAt<c.firstSeenAt) c.firstSeenAt=s.firstSeenAt;
      if(s.lastSeenAt && s.lastSeenAt>c.lastSeenAt) c.lastSeenAt=s.lastSeenAt;
      c.seenCount = Math.max(c.seenCount||1,s.seenCount||1); }
  }
  coll.bonusScore = Math.max(coll.bonusScore||0,data.bonusScore||0);
  coll.unlockedRewards = [...new Set([...coll.unlockedRewards,...(data.unlockedRewards||[])])];
  coll.secretArtsSeen = [...new Set([...(coll.secretArtsSeen||[]),...(data.secretArtsSeen||[])])];
  coll.secretArtsUsed = [...new Set([...(coll.secretArtsUsed||[]),...(data.secretArtsUsed||[])])];
  if(!coll.secretArtSelection && data.secretArtSelection) coll.secretArtSelection=data.secretArtSelection;
  if(data.completedAt && (!coll.completedAt || data.completedAt<coll.completedAt)) coll.completedAt=data.completedAt;
  for(const k of ['wins','losses','games','problemsResolved'])
    coll.stats[k] = Math.max(coll.stats[k]||0,data.stats?.[k]||0);
  return refreshUnlocks(coll,codex);
}
// 奧義自選（二階獎勵 secret-art-select，擁有 ≥25 解鎖）：未解鎖不可自選（每局隨機，
// 見 src/secret-arts/secret-arts.mjs pickSecretArt）；selection=null 表示隨機。
// validIds 由呼叫端傳入六式 ID，避免收藏模組反向相依奧義定義。
export function selectSecretArt(coll,id,validIds){
  if(id==null){ coll.secretArtSelection=null; coll.updatedAt=now(); return true; }
  if(!validIds.includes(id) || !coll.unlockedRewards.includes('secret-art-select')) return false;
  coll.secretArtSelection=id; coll.updatedAt=now(); return true;
}
export function recordSecretArtSeen(coll,id){
  if(!coll.secretArtsSeen.includes(id)) coll.secretArtsSeen.push(id);
  coll.updatedAt=now();
}
export function recordSecretArtUsed(coll,id){
  recordSecretArtSeen(coll,id);
  if(!coll.secretArtsUsed.includes(id)) coll.secretArtsUsed.push(id);
  coll.updatedAt=now();
}
