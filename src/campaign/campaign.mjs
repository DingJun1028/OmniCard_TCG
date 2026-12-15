// 正傳小說遊戲關卡：序章+八章（9）＋「繼續」25 篇 = 34 關，依序解鎖。
export const CAMPAIGN_STAGES=[
 {
  "id": "main-prologue",
  "arc": "正傳",
  "order": 1,
  "title": "序章・維度之間的第一封信",
  "source": "docs/MAIN-STORY-CHAPTERS.md",
  "mechanic": "主堡、送達 vs 封緘",
  "pool": "courier",
  "mode": "courier",
  "deck": "",
  "enemyHp": 20,
  "objective": "擊破敵方主堡（20 生命），完成「主堡、送達 vs 封緘」章節對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "main-ch1",
  "arc": "正傳",
  "order": 2,
  "title": "第一章・標準特派（白金碧藍）",
  "source": "docs/MAIN-STORY-CHAPTERS.md",
  "mechanic": "標準特派、姿態 A、封緘遞減",
  "pool": "dc01",
  "mode": "courier",
  "deck": "aegis-express",
  "enemyHp": 22,
  "objective": "擊破敵方主堡（22 生命），完成「標準特派、姿態 A、封緘遞減」章節對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "main-ch2",
  "arc": "正傳",
  "order": 3,
  "title": "第二章・零度潛行（純白銀）",
  "source": "docs/MAIN-STORY-CHAPTERS.md",
  "mechanic": "零度潛行、隱匿、繞牆",
  "pool": "courier",
  "mode": "courier",
  "deck": "",
  "enemyHp": 23,
  "objective": "擊破敵方主堡（23 生命），完成「零度潛行、隱匿、繞牆」章節對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "main-ch3",
  "arc": "正傳",
  "order": 4,
  "title": "第三章・鐵壁特快（荷米斯＋雅典娜）",
  "source": "docs/MAIN-STORY-CHAPTERS.md",
  "mechanic": "雙神連攜、FSM 六步",
  "pool": "dc01",
  "mode": "courier",
  "deck": "aegis-express",
  "enemyHp": 25,
  "objective": "擊破敵方主堡（25 生命），完成「雙神連攜、FSM 六步」章節對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "main-ch4",
  "arc": "正傳",
  "order": 5,
  "title": "第四章・日珥信標（荷米斯＋阿波羅）",
  "source": "docs/MAIN-STORY-CHAPTERS.md",
  "mechanic": "創世病毒、參數公開",
  "pool": "dc01",
  "mode": "courier",
  "deck": "solar-beacon",
  "enemyHp": 25,
  "objective": "擊破敵方主堡（25 生命），完成「創世病毒、參數公開」章節對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "main-ch5",
  "arc": "正傳",
  "order": 6,
  "title": "第五章・耀金神官（純白耀金）",
  "source": "docs/MAIN-STORY-CHAPTERS.md",
  "mechanic": "27 陣營協議、姿態 C",
  "pool": "courier",
  "mode": "courier",
  "deck": "",
  "enemyHp": 27,
  "objective": "擊破敵方主堡（27 生命），完成「27 陣營協議、姿態 C」章節對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "main-ch6",
  "arc": "正傳",
  "order": 7,
  "title": "第六章・冥河引渡（黑帝斯）",
  "source": "docs/MAIN-STORY-CHAPTERS.md",
  "mechanic": "墓地登記、覺醒 4＋備牌 6",
  "pool": "dc01",
  "mode": "courier",
  "deck": "styx-ferry",
  "enemyHp": 28,
  "objective": "擊破敵方主堡（28 生命），完成「墓地登記、覺醒 4＋備牌 6」章節對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "main-ch7",
  "arc": "正傳",
  "order": 8,
  "title": "第七章・三神協同（奧林匹斯的構築）",
  "source": "docs/MAIN-STORY-CHAPTERS.md",
  "mechanic": "DC01 三神協同預組",
  "pool": "dc01",
  "mode": "courier",
  "deck": "olympus-triad",
  "enemyHp": 30,
  "objective": "擊破敵方主堡（30 生命），完成「DC01 三神協同預組」章節對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "main-ch8",
  "arc": "正傳",
  "order": 9,
  "title": "第八章・封緘的真相（未完）",
  "source": "docs/MAIN-STORY-CHAPTERS.md",
  "mechanic": "病毒來源、低階曲線",
  "pool": "dc01",
  "mode": "courier",
  "deck": "olympus-triad",
  "enemyHp": 32,
  "objective": "擊破敵方主堡（32 生命），完成「病毒來源、低階曲線」章節對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-01",
  "arc": "繼續・設計篇",
  "order": 10,
  "title": "第1篇・維度信使設計最佳實踐",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "維度信使設計最佳實踐",
  "pool": "dc01",
  "mode": "courier",
  "deck": "olympus-triad",
  "enemyHp": 25,
  "objective": "擊破敵方主堡（25 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-02",
  "arc": "繼續・設計篇",
  "order": 11,
  "title": "第2篇・完整卡牌設計彙整",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "完整卡牌設計彙整",
  "pool": "dc01",
  "mode": "courier",
  "deck": "aegis-express",
  "enemyHp": 26,
  "objective": "擊破敵方主堡（26 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-03",
  "arc": "繼續・DC02–DC05",
  "order": 12,
  "title": "第3篇・DC02・湮滅武裝・阿瑞斯",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "DC02・湮滅武裝・阿瑞斯",
  "pool": "dc02",
  "mode": "courier",
  "deck": "",
  "enemyHp": 27,
  "objective": "擊破敵方主堡（27 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-04",
  "arc": "繼續・DC02–DC05",
  "order": 13,
  "title": "第4篇・DC02 繪圖提示詞",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "DC02 繪圖提示詞",
  "pool": "dc02",
  "mode": "courier",
  "deck": "",
  "enemyHp": 28,
  "objective": "擊破敵方主堡（28 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-05",
  "arc": "繼續・DC02–DC05",
  "order": 14,
  "title": "第5篇・DC02 裁判判例",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "DC02 裁判判例",
  "pool": "dc02",
  "mode": "courier",
  "deck": "",
  "enemyHp": 29,
  "objective": "擊破敵方主堡（29 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-06",
  "arc": "繼續・DC02–DC05",
  "order": 15,
  "title": "第6篇・DC03・深海霸主・波塞頓",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "DC03・深海霸主・波塞頓",
  "pool": "dc03",
  "mode": "courier",
  "deck": "",
  "enemyHp": 30,
  "objective": "擊破敵方主堡（30 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-07",
  "arc": "繼續・DC02–DC05",
  "order": 16,
  "title": "第7篇・DC03 繪圖提示詞",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "DC03 繪圖提示詞",
  "pool": "dc03",
  "mode": "courier",
  "deck": "",
  "enemyHp": 31,
  "objective": "擊破敵方主堡（31 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-08",
  "arc": "繼續・DC02–DC05",
  "order": 17,
  "title": "第8篇・DC03 裁判判例",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "DC03 裁判判例",
  "pool": "dc03",
  "mode": "courier",
  "deck": "",
  "enemyHp": 32,
  "objective": "擊破敵方主堡（32 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-09",
  "arc": "繼續・DC02–DC05",
  "order": 18,
  "title": "第9篇・DC04・星穹裁決・宙斯",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "DC04・星穹裁決・宙斯",
  "pool": "dc04",
  "mode": "courier",
  "deck": "",
  "enemyHp": 33,
  "objective": "擊破敵方主堡（33 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-10",
  "arc": "繼續・DC02–DC05",
  "order": 19,
  "title": "第10篇・六神全明星統帥牌組",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "六神全明星統帥牌組",
  "pool": "dc04",
  "mode": "courier",
  "deck": "",
  "enemyHp": 34,
  "objective": "擊破敵方主堡（34 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-11",
  "arc": "繼續・DC02–DC05",
  "order": 20,
  "title": "第11篇・DC01～DC04 終極資料庫",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "DC01～DC04 終極資料庫",
  "pool": "dc04",
  "mode": "courier",
  "deck": "",
  "enemyHp": 35,
  "objective": "擊破敵方主堡（35 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-12",
  "arc": "繼續・DC02–DC05",
  "order": 21,
  "title": "第12篇・DC05・赫斯提亞",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "DC05・赫斯提亞",
  "pool": "dc05",
  "mode": "courier",
  "deck": "",
  "enemyHp": 36,
  "objective": "擊破敵方主堡（36 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-13",
  "arc": "繼續・DC02–DC05",
  "order": 22,
  "title": "第13篇・DC01～DC05 終極資料庫",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "DC01～DC05 終極資料庫",
  "pool": "dc05",
  "mode": "courier",
  "deck": "",
  "enemyHp": 37,
  "objective": "擊破敵方主堡（37 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-14",
  "arc": "繼續・第2季",
  "order": 23,
  "title": "第14篇・第二季・瓦爾哈拉機械神域",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "第二季・瓦爾哈拉機械神域",
  "pool": "ns01",
  "mode": "courier",
  "deck": "",
  "enemyHp": 38,
  "objective": "擊破敵方主堡（38 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-15",
  "arc": "繼續・第2季",
  "order": 24,
  "title": "第15篇・第二季擴充卡池 NS01",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "第二季擴充卡池 NS01",
  "pool": "ns01",
  "mode": "courier",
  "deck": "",
  "enemyHp": 39,
  "objective": "擊破敵方主堡（39 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-16",
  "arc": "繼續・第2季",
  "order": 25,
  "title": "第16篇・NS01 繪圖提示詞",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "NS01 繪圖提示詞",
  "pool": "ns01",
  "mode": "courier",
  "deck": "",
  "enemyHp": 40,
  "objective": "擊破敵方主堡（40 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-17",
  "arc": "繼續・第2季",
  "order": 26,
  "title": "第17篇・第二季終章・極北晨曦",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "第二季終章・極北晨曦",
  "pool": "ns01",
  "mode": "courier",
  "deck": "",
  "enemyHp": 40,
  "objective": "擊破敵方主堡（40 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-18",
  "arc": "繼續・第3季",
  "order": 27,
  "title": "第18篇・第三季・赫利奧波利斯星辰古國",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "第三季・赫利奧波利斯星辰古國",
  "pool": "eg01",
  "mode": "courier",
  "deck": "",
  "enemyHp": 40,
  "objective": "擊破敵方主堡（40 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-19",
  "arc": "繼續・第3季",
  "order": 28,
  "title": "第19篇・第三季擴充卡池 EG01",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "第三季擴充卡池 EG01",
  "pool": "eg01",
  "mode": "courier",
  "deck": "",
  "enemyHp": 40,
  "objective": "擊破敵方主堡（40 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-20",
  "arc": "繼續・第3季",
  "order": 29,
  "title": "第20篇・第三季終章・黎明太陽船",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "第三季終章・黎明太陽船",
  "pool": "eg01",
  "mode": "courier",
  "deck": "",
  "enemyHp": 40,
  "objective": "擊破敵方主堡（40 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-21",
  "arc": "繼續・第3季",
  "order": 30,
  "title": "第21篇・第四季・高天原霓虹幕府",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "第四季・高天原霓虹幕府",
  "pool": "tk01",
  "mode": "courier",
  "deck": "",
  "enemyHp": 40,
  "objective": "擊破敵方主堡（40 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-22",
  "arc": "繼續・第4季",
  "order": 31,
  "title": "第22篇・第四季擴充卡池 TK01",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "第四季擴充卡池 TK01",
  "pool": "tk01",
  "mode": "courier",
  "deck": "",
  "enemyHp": 40,
  "objective": "擊破敵方主堡（40 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-23",
  "arc": "繼續・第4季",
  "order": 32,
  "title": "第23篇・第四季終章・千本鳥居",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "第四季終章・千本鳥居",
  "pool": "tk01",
  "mode": "courier",
  "deck": "",
  "enemyHp": 40,
  "objective": "擊破敵方主堡（40 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-24",
  "arc": "繼續・第五季",
  "order": 33,
  "title": "第24篇・第五季・奧林匹斯創世中樞",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "第五季・奧林匹斯創世中樞",
  "pool": "dc05",
  "mode": "courier",
  "deck": "",
  "enemyHp": 40,
  "objective": "擊破敵方主堡（40 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 },
 {
  "id": "continue-25",
  "arc": "繼續・第五季",
  "order": 34,
  "title": "第25篇・第五季最終大結局・創世鐘鳴",
  "source": "小說全集第六部（2026-12-14 Google Docs 25 篇）",
  "mechanic": "第五季最終大結局・創世鐘鳴",
  "pool": "dc05",
  "mode": "courier",
  "deck": "",
  "enemyHp": 40,
  "objective": "擊破敵方主堡（40 生命），完成本篇主題對局",
  "reward": "解鎖下一關＋收藏掉落（沿用結算）"
 }
];

export const CAMPAIGN_KEY='omnicard.campaign.v1';
/* 星級與獎勵（2026-12-15）：1★通關；+1★主堡生命≥上限一半；+1★回合≤標準回合。
   獎勵只發「新增星數」：每顆新星碎片+20；單關首次3★卡包+1；總星里程碑稱號。
   總量有界（34關×3=102星），重打不刷獎勵；不改對戰平衡。 */
export const STAR_SHARDS=20;
export const STAR_MILESTONES=[{stars:34,title:'維度信使・星途'},{stars:68,title:'維度信使・星輝'},{stars:102,title:'維度信使・滿星'}];
export function starPar(stage){return 6+Math.ceil(stage.enemyHp/5)}
export function rateStars(stage,detail={}){if(!detail.win)return 0;let n=1;
 if((detail.playerHp??0)>=Math.ceil((detail.playerMaxHp??25)/2))n++;
 if((detail.turns??Infinity)<=starPar(stage))n++;return n}
export function totalStars(progress){return Object.values(progress.stars||{}).reduce((a,b)=>a+(b|0),0)}
export function campaignNew(){return{version:1,cleared:[],attempts:{},stars:{},titles:[],updatedAt:new Date().toISOString()}}
export function normalizeCampaign(progress){progress.cleared??=[];progress.attempts??={};progress.stars??={};progress.titles??=[];return progress}
export function isUnlocked(progress,stage){const i=CAMPAIGN_STAGES.findIndex(s=>s.id===stage.id);return i===0||progress.cleared.includes(CAMPAIGN_STAGES[i-1].id)}
export function recordResult(progress,stageId,win,detail={}){normalizeCampaign(progress);
 progress.attempts[stageId]=(progress.attempts[stageId]||0)+1;
 const stage=CAMPAIGN_STAGES.find(s=>s.id===stageId);
 const stars=stage?rateStars(stage,{...detail,win}):0;
 const prev=progress.stars[stageId]|0;const best=Math.max(prev,stars);
 if(best>0)progress.stars[stageId]=best;
 if(win&&!progress.cleared.includes(stageId))progress.cleared.push(stageId);
 const newStars=Math.max(0,best-prev);
 const reward={shards:newStars*STAR_SHARDS,pack:(prev<3&&best===3)?1:0,titles:[]};
 const total=totalStars(progress);
 for(const m of STAR_MILESTONES)if(total>=m.stars&&!progress.titles.includes(m.title)){progress.titles.push(m.title);reward.titles.push(m.title)}
 progress.updatedAt=new Date().toISOString();
 return{progress,stars,best,newStars,totalStars:total,reward}}
export function nextStage(progress){return CAMPAIGN_STAGES.find(s=>!progress.cleared.includes(s.id))||null}
