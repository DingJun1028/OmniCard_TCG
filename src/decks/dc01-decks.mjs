// DC01 31 張 MVP 與三神預組（正傳 M2；來源 sets/dimension-courier-124/cards.json 前 31 張）
// 規則：主牌組 30、同名 ≤3、覺醒區 4、備牌 6；覺醒卡不進主牌組。
export const DC01_MVP_IDS = Array.from({length:31},(_,i)=>'DC01-'+String(i+1).padStart(3,'0'));
export const DC01_AWAKENING = ["DC01-005", "DC01-012", "DC01-018", "DC01-025"];
export const DC01_DECKS = [
 {
  "id": "olympus-triad",
  "name": "奧林匹斯三神協同",
  "god": "荷米斯＋雅典娜＋阿波羅＋黑帝斯",
  "plan": "官方首發預組：封緘控費、鐵壁站場、日珥點殺、冥河回收四線協同；平均 2.67 費為 AI 沙盒基準。",
  "main": {
   "DC01-023": 2,
   "DC01-014": 2,
   "DC01-010": 1,
   "DC01-020": 1,
   "DC01-006": 2,
   "DC01-009": 1,
   "DC01-013": 1,
   "DC01-016": 1,
   "DC01-019": 1,
   "DC01-028": 2,
   "DC01-031": 1,
   "DC01-001": 2,
   "DC01-015": 2,
   "DC01-027": 2,
   "DC01-029": 2,
   "DC01-004": 2,
   "DC01-017": 1,
   "DC01-021": 1,
   "DC01-011": 1,
   "DC01-026": 1,
   "DC01-024": 1
  },
  "side": [
   "DC01-002",
   "DC01-003",
   "DC01-007",
   "DC01-008",
   "DC01-022",
   "DC01-030"
  ],
  "awakening": [
   "DC01-005",
   "DC01-012",
   "DC01-018",
   "DC01-025"
  ]
 },
 {
  "id": "aegis-express",
  "name": "鐵壁特快",
  "god": "荷米斯＋雅典娜",
  "plan": "【鐵壁特快】連攜：低費偵察鋪場、嘲諷與屏障拖回合，荷米斯形態切換收尾。",
  "main": {
   "DC01-023": 3,
   "DC01-014": 3,
   "DC01-010": 2,
   "DC01-007": 2,
   "DC01-008": 2,
   "DC01-006": 2,
   "DC01-009": 2,
   "DC01-013": 2,
   "DC01-016": 2,
   "DC01-001": 2,
   "DC01-015": 2,
   "DC01-004": 2,
   "DC01-011": 2,
   "DC01-002": 1,
   "DC01-003": 1
  },
  "side": [
   "DC01-020",
   "DC01-022",
   "DC01-028",
   "DC01-030",
   "DC01-031",
   "DC01-017"
  ],
  "awakening": [
   "DC01-005",
   "DC01-012",
   "DC01-018",
   "DC01-025"
  ]
 },
 {
  "id": "solar-beacon",
  "name": "日珥信標",
  "god": "荷米斯＋阿波羅",
  "plan": "【日珥信標】連攜：標記＋遠程點殺，封緘後由阿波羅追擊，節奏偏快。",
  "main": {
   "DC01-023": 3,
   "DC01-020": 3,
   "DC01-010": 1,
   "DC01-022": 2,
   "DC01-007": 1,
   "DC01-008": 1,
   "DC01-006": 1,
   "DC01-009": 2,
   "DC01-019": 2,
   "DC01-016": 1,
   "DC01-001": 2,
   "DC01-004": 2,
   "DC01-017": 2,
   "DC01-021": 2,
   "DC01-002": 1,
   "DC01-014": 2,
   "DC01-015": 1,
   "DC01-011": 1
  },
  "side": [
   "DC01-013",
   "DC01-028",
   "DC01-030",
   "DC01-031",
   "DC01-003",
   "DC01-026"
  ],
  "awakening": [
   "DC01-005",
   "DC01-012",
   "DC01-018",
   "DC01-025"
  ]
 },
 {
  "id": "styx-ferry",
  "name": "冥河引渡",
  "god": "荷米斯＋黑帝斯",
  "plan": "對抗預組：魂能與墓地回收、暗網封鎖連攜，後期黑帝斯壓場；供 AI 沙盒對照。",
  "main": {
   "DC01-023": 2,
   "DC01-010": 1,
   "DC01-007": 1,
   "DC01-008": 1,
   "DC01-028": 3,
   "DC01-006": 1,
   "DC01-009": 1,
   "DC01-030": 2,
   "DC01-031": 2,
   "DC01-016": 1,
   "DC01-001": 2,
   "DC01-027": 2,
   "DC01-029": 2,
   "DC01-004": 1,
   "DC01-026": 2,
   "DC01-024": 2,
   "DC01-002": 1,
   "DC01-014": 1,
   "DC01-020": 1,
   "DC01-013": 1
  },
  "side": [
   "DC01-015",
   "DC01-019",
   "DC01-021",
   "DC01-022",
   "DC01-003",
   "DC01-011"
  ],
  "awakening": [
   "DC01-005",
   "DC01-012",
   "DC01-018",
   "DC01-025"
  ]
 }
];
export function deckStats(deck,cardsById){
  const entries=Object.entries(deck.main);
  const count=entries.reduce((s,[,n])=>s+n,0);
  const totalCost=entries.reduce((s,[id,n])=>s+cardsById[id].Mana_Cost*n,0);
  const curve={}; for(const [id,n] of entries){const c=cardsById[id].Mana_Cost;curve[c]=(curve[c]||0)+n}
  return {count,totalCost,avgCost:Math.round(totalCost/count*100)/100,curve};
}
export function expandDeck(deck){return Object.entries(deck.main).flatMap(([id,n])=>Array(n).fill(id))}
