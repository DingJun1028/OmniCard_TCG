// 六式奧義 Six Secret Arts（移植自 OmniCard docs/GAME-MODES.md 第三節與競技場 v2.2.0）
// 獨立奧義牌組：每副限 1 張、不佔 30 張主牌組；打出後移出對局（不進棄牌區）。
// 共通條件：場上有己方 JunAiKey，且己方主堡生命 ≤15 或對手主堡生命 ≤10，並支付費用。
// 奧義可用性不被收藏門檻鎖住：未解鎖「奧義自選」（擁有 ≥25）時每局隨機 1 式，
// 解鎖後可自選（見 src/collection/collection.mjs selectSecretArt）。
export const SECRET_ARTS = [
  {id:'ART-1',name:'一式・真見',nameEn:'First Art: True Sight',virtue:'真／感知',cost:5,
   condition:'無個別條件',
   rules:'檢視對手手牌，封緘其中費用最高的一張卡 1 回合（該卡費用 +2）；抽 1 張牌。'},
  {id:'ART-2',name:'二式・善緣',nameEn:'Second Art: Benevolent Bond',virtue:'善／連結',cost:6,
   condition:'己方場上至少 1 個單位',
   rules:'己方主堡回復 6 點生命，友方單位各回復 2 點生命；己方 JunAiKey 忠誠度 +1。'},
  {id:'ART-3',name:'三式・美詠',nameEn:'Third Art: Hymn of Beauty',virtue:'美／表達',cost:6,
   condition:'己方場上至少 2 個單位',
   rules:'己方所有單位本回合獲得速攻且攻擊 +2（進場當回合的單位亦可立即攻擊）。'},
  {id:'ART-4',name:'四式・信約',nameEn:'Fourth Art: Covenant of Trust',virtue:'信／記憶',cost:7,
   condition:'棄牌區至少有 2 張己方卡',
   rules:'從棄牌區取回 2 張己方卡入手牌；己方 JunAiKey 忠誠度 +2。'},
  {id:'ART-5',name:'五式・通達',nameEn:'Fifth Art: Mastery of Connection',virtue:'通／認知',cost:7,
   condition:'手牌至少 3 張',
   rules:'抽 3 張牌；本回合運算點 +2。'},
  {id:'ART-6',name:'六式・終始歸一',nameEn:'Sixth Art: Unity of Beginning and End',virtue:'進化／終始',cost:8,
   condition:'己方 JunAiKey 忠誠度 5 以上',
   rules:'己方 JunAiKey 忠誠度 -5；消滅對手場上所有單位，對手主堡失去 5 點生命。'},
];
export const SECRET_ART_IDS = SECRET_ARTS.map(a=>a.id);
export function secretArtById(id){ return SECRET_ARTS.find(a=>a.id===id) || null; }
// 獨立牌組抽取：解鎖自選且選擇有效時用自選，否則隨機 1 式。rng 可注入以利測試。
export function pickSecretArt({unlocked=false,selection=null,rng=Math.random}={}){
  if(unlocked && secretArtById(selection)) return secretArtById(selection);
  return SECRET_ARTS[Math.min(SECRET_ARTS.length-1,Math.floor(rng()*SECRET_ARTS.length))];
}
// 施放條件檢查（純函式）：state = {used,hasJunAiKey,loyalty,ownHp,foeHp,cpu,
// unitCount（不含 JunAiKey）,graveyardCount,handCount}
export function secretArtCondition(art,state){
  if(!art) return {ok:false,reason:'無奧義卡'};
  if(state.used) return {ok:false,reason:'奧義已打出（移出對局）'};
  if(!state.hasJunAiKey) return {ok:false,reason:'場上沒有己方 JunAiKey 卡'};
  if(!(state.ownHp<=15 || state.foeHp<=10))
    return {ok:false,reason:'須己方主堡生命 15 以下或對手主堡生命 10 以下'};
  if(state.cpu<art.cost)
    return {ok:false,reason:'運算點不足（需 '+art.cost+'，目前 '+state.cpu+'）'};
  if(art.id==='ART-2' && state.unitCount<1) return {ok:false,reason:'二式須場上至少 1 個單位'};
  if(art.id==='ART-3' && state.unitCount<2) return {ok:false,reason:'三式須場上至少 2 個單位'};
  if(art.id==='ART-4' && state.graveyardCount<2) return {ok:false,reason:'四式須棄牌區至少有 2 張己方卡'};
  if(art.id==='ART-5' && state.handCount<3) return {ok:false,reason:'五式須手牌至少 3 張'};
  if(art.id==='ART-6' && state.loyalty<5) return {ok:false,reason:'六式須 JunAiKey 忠誠度 5 以上'};
  return {ok:true,reason:''};
}

// 萬能元鑰核心 OMNI-CORE-01 [+1] 檢索一張奧義卡（卡面敘述，劇情：母牌轉動，
// 六式奧義自創世中樞的封緘庫中被點名送達；[-X] 奉獻換取神器、[-10] 萬能終結不變）。
// 每回合限 1 次（忠誠能力通則）；忠誠 +1 後自六式檢索 1 式為持有奧義（取代未打出的
// 隨機/自選奧義，獨立牌組仍每副 1 張）。奧義已打出移出對局後不可再檢索（檢索失敗，
// 忠誠仍 +1）；無萬能元鑰核心在場或本回合已啟動則不可啟動。
export const OMNI_CORE_ID = 'OMNI-CORE-01';
export function omniCorePlusOne(state, chosenId) {
  if (!state?.masterInPlay) return { ok: false, reason: '場上沒有萬能元鑰核心' };
  if (state.activatedThisTurn) return { ok: false, reason: '萬能元鑰核心 [+1] 本回合已啟動' };
  const loyalty = (state.loyalty ?? 0) + 1;
  if (state.secretUsed) return { ok: true, loyalty, searched: null, reason: '奧義已打出移出對局，檢索無目標' };
  const art = secretArtById(chosenId) || secretArtById(state.currentSecretId) || SECRET_ARTS[0];
  return { ok: true, loyalty, searched: art, reason: '' };
}
