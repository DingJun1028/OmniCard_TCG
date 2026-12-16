// 收藏圖鑑深化（docs/COLLECTION-DEEP.md）：完成度／缺卡清單／陣營收集與劇情融合。
// 純函式、零相依：只讀既有收藏記錄（owned/seen），不改規則／數值／存檔、不發獎勵。
// codex: [{id,name,rarity,faction,pool}]；owned/seen: {id:{copies,...}}（omnicard.collection.v1 形狀）。
// 未標示陣營歸「未標示」，不捏造；未知卡 ID 不計入分母。
export const RARITY_RANK = {cosmic:7,mythic:6,legendary:5,epic:4,rare:3,uncommon:2,common:1,
  UR:5,SSR:4,SR:3,R:2,N:1};
const pct = (n,d) => d ? Math.round(n/d*1000)/10 : 0;
function groupBy(codex,owned,seen,keyOf){
  const groups = new Map();
  for(const c of codex){
    const key = keyOf(c) || '未標示';
    if(!groups.has(key)) groups.set(key,{key,total:0,owned:0,seen:0,missing:[]});
    const g = groups.get(key); g.total++;
    if(owned[c.id]) g.owned++;
    else { if(seen[c.id]) g.seen++; g.missing.push(c.id); }
  }
  return [...groups.values()].map(g=>({...g,missingCount:g.total-g.owned,
    percent:pct(g.owned,g.total),complete:g.owned>=g.total}))
    .sort((a,b)=>b.percent-a.percent||b.total-a.total||a.key.localeCompare(b.key));
}
export function analyzeCollectionDeep(input={}){
  const codex = (Array.isArray(input.codex)?input.codex:[])
    .filter(c=>c&&typeof c.id==='string'&&c.id);
  const owned = (input.owned&&typeof input.owned==='object')?input.owned:{};
  const seen = (input.seen&&typeof input.seen==='object')?input.seen:{};
  const total = codex.length;
  const ownedCards = codex.filter(c=>owned[c.id]);
  const seenCards = codex.filter(c=>seen[c.id]&&!seen[c.id].trial);
  const copies = ownedCards.reduce((s,c)=>s+Math.max(1,owned[c.id].copies|0||1),0);
  const duplicates = ownedCards.filter(c=>(owned[c.id].copies|0)>1);
  const missing = codex.filter(c=>!owned[c.id]).map(c=>({
      id:c.id,name:c.name||c.id,rarity:c.rarity||'未標示',
      faction:c.faction||'未標示',pool:c.pool||'未標示',seen:!!seen[c.id]}))
    .sort((a,b)=>(b.seen-a.seen)
      ||((RARITY_RANK[b.rarity]||0)-(RARITY_RANK[a.rarity]||0))
      ||a.id.localeCompare(b.id));
  const byFaction = groupBy(codex,owned,seen,c=>c.faction);
  const byRarity = groupBy(codex,owned,seen,c=>c.rarity)
    .sort((a,b)=>(RARITY_RANK[b.key]||0)-(RARITY_RANK[a.key]||0));
  const byPool = groupBy(codex,owned,seen,c=>c.pool);
  const completeFactions = byFaction.filter(g=>g.complete).length;
  const closestFaction = byFaction.filter(g=>!g.complete)
    .sort((a,b)=>a.missingCount-b.missingCount||b.percent-a.percent
      ||a.key.localeCompare(b.key))[0]||null;
  const percent = pct(ownedCards.length,total);
  const complete = total>0 && ownedCards.length>=total;
  const topMissing = missing.slice(0,5);
  const storyZh = total===0
    ? '機制：圖鑑分母為空，無法判讀完成度，不捏造進度。劇情：郵袋尚未開啟，JunAiKey 在 Core Bastion 前等第一張卡歸冊。'
    : '機制：圖鑑完成度 '+ownedCards.length+'/'+total+'（'+percent+'%），見過 '
      +seenCards.length+'、缺卡 '+missing.length+'、重複卡 '+duplicates.length
      +' 種（總張數 '+copies+'）；陣營全收集 '+completeFactions+'/'+byFaction.length
      +(closestFaction?'，最接近全收集「'+closestFaction.key+'」（缺 '
        +closestFaction.missingCount+'）':'，全陣營收集完成')
      +(topMissing.length?'，缺卡優先（見過優先、高稀有度優先）：'
        +topMissing.map(m=>m.name+(m.seen?'（見過）':'（未見）')).join('、'):'')
      +'。劇情：每一張歸冊的卡都是信使郵路上的郵戳——封緘 Seal 鎖住缺口、奉獻 Devotion 換取歸途，JunAiKey 把散落維度的信件一封封收回 Core Bastion。'
      +(!ownedCards.length&&!seenCards.length
        ?'尚無收藏記錄，圖鑑待第一場對局掉落後開始累積，不捏造進度。':'');
  const storyEn = total===0
    ? 'Mechanic: the codex denominator is empty; completion cannot be judged. Story: the mailbag is still sealed, and JunAiKey waits before the Core Bastion for the first card.'
    : 'Mechanic: codex completion '+ownedCards.length+'/'+total+' ('+percent+'%), seen '
      +seenCards.length+', missing '+missing.length+', duplicate kinds '+duplicates.length
      +' ('+copies+' copies total); factions complete '+completeFactions+'/'+byFaction.length
      +(closestFaction?', closest faction "'+closestFaction.key+'" ('
        +closestFaction.missingCount+' missing)':', all factions complete')
      +(topMissing.length?'; priority missing (seen first, higher rarity first): '
        +topMissing.map(m=>m.id+(m.seen?' (seen)':' (unseen)')).join(', '):'')
      +'. Story: every filed card is a stamp on the courier route — Seal holds the gap, Devotion buys the way home, and JunAiKey gathers scattered letters back to the Core Bastion.'
      +(!ownedCards.length&&!seenCards.length
        ?' No collection records yet; the codex starts with the first match drop.':'');
  return {total,owned:ownedCards.length,seen:seenCards.length,
    unseen:total-seenCards.length,missingCount:missing.length,percent,
    copies,duplicateKinds:duplicates.length,
    extraCopies:copies-ownedCards.length,complete,
    missing,byFaction,byRarity,byPool,completeFactions,closestFaction,
    storyZh,storyEn,valuesChanged:false,reward:null};
}
