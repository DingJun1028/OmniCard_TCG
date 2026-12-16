// 卡牌圖鑑搜尋篩選深化（docs/CODEX-SEARCH.md）：關鍵字／費用／稀有度／機制篩選與劇情融合。
// 純函式、零相依：只讀圖鑑與收藏狀態，不改規則／數值／存檔、不發獎勵。
// 機制表同步 src/decks/deck-curve.mjs MECHANISMS（14 機制）；未知值不捏造、非法篩選明示。
export const CODEX_MECHANISMS = [
  {id:'haste',zh:'速攻',en:'Haste',keys:['速攻']},
  {id:'first-strike',zh:'先攻',en:'First Strike',keys:['先攻']},
  {id:'taunt',zh:'嘲諷',en:'Taunt',keys:['嘲諷']},
  {id:'pierce',zh:'貫穿',en:'Pierce',keys:['貫穿']},
  {id:'veil',zh:'帷幕',en:'Veil',keys:['帷幕']},
  {id:'flying',zh:'飛行',en:'Flying',keys:['飛行']},
  {id:'stealth',zh:'隱匿',en:'Stealth',keys:['隱匿']},
  {id:'trap',zh:'陷阱',en:'Trap',keys:['陷阱']},
  {id:'environment',zh:'環境',en:'Environment',keys:['環境']},
  {id:'seal',zh:'封緘',en:'Seal',keys:['封緘']},
  {id:'devotion',zh:'奉獻',en:'Devotion',keys:['奉獻']},
  {id:'shield',zh:'護盾',en:'Shield',keys:['護盾','神盾','屏障']},
  {id:'draw',zh:'抽牌／檢索',en:'Draw / Search',keys:['抽','檢索']},
  {id:'heal',zh:'治療',en:'Heal',keys:['治療','回復','恢復']},
];
export const RARITY_RANK = {cosmic:7,mythic:6,legendary:5,epic:4,rare:3,uncommon:2,common:1,
  UR:5,SSR:4,SR:3,R:2,N:1};
const str = v => typeof v==='string' ? v : '';
const arr = v => Array.isArray(v) ? v.filter(x=>typeof x==='string') : str(v) ? [v] : [];
function mechanismsOf(card){
  const hay = [arr(card.kw).join(' '),str(card.type),str(card.text),str(card.rules),
    arr(card.tags).join(' ')].join(' ');
  return CODEX_MECHANISMS.filter(m=>m.keys.some(k=>hay.includes(k))).map(m=>m.id);
}
export function normalizeCodexCard(card,owned={},seen={}){
  if(!card || typeof card!=='object') return null;
  const id = str(card.id) || str(card.cardId);
  if(!id) return null;
  const cost = Number.isFinite(Number(card.cost)) && card.cost!==null && card.cost!==''
    ? Math.max(0,Math.trunc(Number(card.cost))) : null;
  const status = owned[id] ? 'owned' : seen[id] ? 'seen' : 'unseen';
  return {id,name:str(card.name)||id,nameEn:str(card.nameEn),type:str(card.type)||'未標示',
    faction:str(card.faction)||'未標示',rarity:str(card.rarity)||'未標示',cost,
    kw:arr(card.kw),tags:arr(card.tags),text:str(card.text)||str(card.rules),
    mechanisms:mechanismsOf(card),status,
    copies:status==='owned' ? Math.max(1,owned[id].copies|0||1) : 0};
}
function parseCost(v,invalid){
  if(v==null || v==='' || v==='all') return null;
  if(typeof v==='object'){
    const min=v.min==null?null:Number(v.min), max=v.max==null?null:Number(v.max);
    if((min!=null&&!Number.isFinite(min))||(max!=null&&!Number.isFinite(max))){invalid.push('cost');return null}
    return {min:min==null?null:Math.max(0,Math.trunc(min)),max:max==null?null:Math.max(0,Math.trunc(max))};
  }
  const s=String(v).trim();
  if(/^\d+\+$/.test(s)) return {min:parseInt(s,10),max:null};
  if(/^\d+$/.test(s)){const n=parseInt(s,10);return {min:n,max:n}}
  invalid.push('cost'); return null;
}
function parseMechanism(v,invalid){
  if(v==null || v==='' || v==='all') return null;
  const s=String(v).trim().toLowerCase();
  const m=CODEX_MECHANISMS.find(x=>x.id===s||x.zh===String(v).trim()
    ||x.en.toLowerCase()===s);
  if(!m){invalid.push('mechanism');return null}
  return m.id;
}
export function filterCodex(input={}){
  const owned=(input.owned&&typeof input.owned==='object')?input.owned:{};
  const seen=(input.seen&&typeof input.seen==='object')?input.seen:{};
  const codex=(Array.isArray(input.codex)?input.codex:[])
    .map(c=>normalizeCodexCard(c,owned,seen)).filter(Boolean);
  const q=(input.query&&typeof input.query==='object')?input.query:{};
  const invalidFilters=[];
  const keyword=str(q.keyword).trim();
  const terms=keyword.toLowerCase().split(/\s+/).filter(Boolean);
  const cost=parseCost(q.cost,invalidFilters);
  const rarity=q.rarity==null||q.rarity===''||q.rarity==='all' ? null : String(q.rarity);
  const mechanism=parseMechanism(q.mechanism,invalidFilters);
  const status=['owned','seen','unseen'].includes(q.status) ? q.status : null;
  if(q.status!=null && q.status!=='' && q.status!=='all' && !status) invalidFilters.push('status');
  const cards=codex.filter(c=>{
    if(cost && (c.cost==null || (cost.min!=null&&c.cost<cost.min)
      || (cost.max!=null&&c.cost>cost.max))) return false;
    if(rarity && c.rarity!==rarity) return false;
    if(mechanism && !c.mechanisms.includes(mechanism)) return false;
    if(status && c.status!==status) return false;
    if(terms.length){
      const hay=[c.id,c.name,c.nameEn,c.type,c.faction,c.rarity,
        c.kw.join(' '),c.tags.join(' '),c.text,
        c.mechanisms.map(id=>{const m=CODEX_MECHANISMS.find(x=>x.id===id);
          return m?m.zh+' '+m.en+' '+m.id:''}).join(' ')].join(' ').toLowerCase();
      if(!terms.every(t=>hay.includes(t))) return false;
    }
    return true;
  }).sort((a,b)=>((a.cost??99)-(b.cost??99))
    ||((RARITY_RANK[b.rarity]||0)-(RARITY_RANK[a.rarity]||0))
    ||a.id.localeCompare(b.id));
  const facet=(keyOf)=>{const m=new Map();
    for(const c of codex){const k=keyOf(c); if(k==null) continue;
      m.set(k,(m.get(k)||0)+1)}
    return [...m.entries()].map(([key,count])=>({key,count}))};
  const facets={
    costs:facet(c=>c.cost==null?null:String(c.cost))
      .sort((a,b)=>Number(a.key)-Number(b.key)),
    rarities:facet(c=>c.rarity)
      .sort((a,b)=>(RARITY_RANK[b.key]||0)-(RARITY_RANK[a.key]||0)),
    mechanisms:CODEX_MECHANISMS.map(m=>({key:m.id,zh:m.zh,en:m.en,
      count:codex.filter(c=>c.mechanisms.includes(m.id)).length})),
    statuses:facet(c=>c.status),
  };
  const active=[];
  if(keyword) active.push('關鍵字「'+keyword+'」');
  if(cost) active.push('費用 '+(cost.min!=null&&cost.max!=null&&cost.min===cost.max
    ?cost.min:((cost.min??0)+'–'+(cost.max??'∞'))));
  if(rarity) active.push('稀有度 '+rarity);
  if(mechanism){const m=CODEX_MECHANISMS.find(x=>x.id===mechanism);
    active.push('機制 '+m.zh+' '+m.en)}
  if(status) active.push('狀態 '+status);
  const activeEn=active.length?active.join(', '):'no filters';
  const storyZh='機制：圖鑑 '+codex.length+' 張，篩選（'
    +(active.length?active.join('、'):'無篩選')+'）命中 '+cards.length+' 張'
    +(invalidFilters.length?'；非法篩選已忽略：'+invalidFilters.join('、'):'')
    +(codex.length&&!cards.length?'；無命中，不放寬條件、不捏造卡牌':'')
    +'。劇情：信使依郵戳、費用與封緘 Seal 的印記翻找郵袋，奉獻 Devotion 的卡在燈下排隊，JunAiKey 把命中的信件一封封攤在 Core Bastion 前。';
  const storyEn='Mechanic: codex '+codex.length+' cards, filters ('+activeEn
    +') matched '+cards.length
    +(invalidFilters.length?'; invalid filters ignored: '+invalidFilters.join(', '):'')
    +(codex.length&&!cards.length?'; no matches, conditions are not relaxed and no cards are invented':'')
    +'. Story: the courier searches the mailbag by postmark, cost and the mark of Seal; Devotion cards queue under the lamp as JunAiKey lays each matched letter before the Core Bastion.';
  return {total:codex.length,matched:cards.length,cards,facets,
    query:{keyword,cost,rarity,mechanism,status},invalidFilters,
    storyZh,storyEn,valuesChanged:false,reward:null};
}
