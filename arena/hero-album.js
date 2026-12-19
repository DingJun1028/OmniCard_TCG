// 英雄輯 + 陣營框（2026-12-19 移植自 Muse 空間 omnicard-tcg；圖片資產 arena/hero-art/*.js 分片懶載入 28張（HERO_ART key），見 docs/HERO-ALBUM-FACTION-FRAME.md）
// 正典：荷米斯 Hermes（奧林匹斯/光輝）≠ 荷魯斯 Horus（赫利奧波利斯/天空），禁止互換名稱/卡號/陣營/造型。
// 卡號引用一律「池別＋卡號＋卡名」：68池與124池同號不同卡。
(function(g){
var HEROES=[{"code": "HERO-01", "name": "荷米斯", "en": "Hermes", "realm": "奧林匹斯", "faction": "光輝", "cost": 3, "atk": 3, "hp": 3, "base": "124池 DC01-001 標準特派·荷米斯", "awakening": "OM01-003 創世特派·全維度使徒", "signature": "DC01-007 純銀羽翼刺針手杖", "token": "羽翼刺針手杖", "citeCount": 54, "standardLegal": false, "art": "hero-01-hermes"}, {"code": "HERO-02", "name": "雅典娜", "en": "Athena", "realm": "奧林匹斯", "faction": "秩序", "cost": 5, "atk": 2, "hp": 8, "base": "124池 DC01-011 智略神盾·雅典娜", "awakening": "DC01-012 絕對防線", "signature": "DC01-013 埃癸斯全息神盾", "token": "埃癸斯神盾", "citeCount": 44, "standardLegal": false, "art": "hero-02-athena"}, {"code": "HERO-03", "name": "阿波羅", "en": "Apollo", "realm": "奧林匹斯", "faction": "日光", "cost": 4, "atk": 6, "hp": 2, "base": "124池 DC01-017 輝耀狙擊·阿波羅", "awakening": "DC01-018 日冕裁決", "signature": "DC01-019 日輪複合光弓", "token": "日輪光弓", "citeCount": 39, "standardLegal": false, "art": "hero-03-apollo"}, {"code": "HERO-04", "name": "黑帝斯", "en": "Hades", "realm": "奧林匹斯", "faction": "冥界", "cost": 6, "atk": 4, "hp": 8, "base": "124池 DC01-024 冥府主宰·黑帝斯", "awakening": "DC01-025 深淵暴君完全體", "signature": "DC01-027 冥河雙叉戟", "token": "冥河雙叉戟", "citeCount": 30, "standardLegal": false, "art": "hero-04-hades"}, {"code": "HERO-05", "name": "阿瑞斯", "en": "Ares", "realm": "奧林匹斯", "faction": "戰火", "cost": 5, "atk": 5, "hp": 4, "base": "DC02-001 湮滅武裝·阿瑞斯", "awakening": "DC02-002 赤紅災厄", "signature": "DC02-003 破城動能長矛", "token": "破城長矛", "citeCount": 31, "standardLegal": false, "art": "hero-05-ares"}, {"code": "HERO-06", "name": "波塞頓", "en": "Poseidon", "realm": "奧林匹斯", "faction": "海域", "cost": 6, "atk": 4, "hp": 7, "base": "DC03-001 深海霸主·波塞頓", "awakening": "DC03-002 怒濤海皇完全體", "signature": "DC03-003 海神三叉戟", "token": "海神三叉戟", "citeCount": 26, "standardLegal": false, "art": "hero-06-poseidon"}, {"code": "HERO-07", "name": "宙斯", "en": "Zeus", "realm": "奧林匹斯", "faction": "天穹", "cost": 7, "atk": 5, "hp": 7, "base": "DC04-001 星穹裁決·宙斯", "awakening": "DC04-002 萬神之王·天穹宙斯", "signature": "DC04-003 雷霆權杖", "token": "雷霆權杖", "citeCount": 20, "standardLegal": false, "art": "hero-07-zeus"}, {"code": "HERO-08", "name": "赫斯提亞", "en": "Hestia", "realm": "奧林匹斯", "faction": "聖火", "cost": 4, "atk": 2, "hp": 6, "base": "DC05-001 聖域守護者·赫斯提亞", "awakening": "DC05-002 永恆聖火", "signature": "DC05-003 永恆聖火提燈", "token": "永恆聖火提燈", "citeCount": null, "standardLegal": false, "art": "hero-08-hestia"}, {"code": "HERO-09", "name": "量子拉", "en": "Quantum Ra", "realm": "赫利奧波利斯", "faction": "太陽船", "cost": 7, "atk": 6, "hp": 7, "base": "EG01-001 太陽船領航者·量子拉", "awakening": "EG01-013 太陽神之舟", "signature": "EG01-008 黃金方尖碑陣", "token": "黃金方尖碑", "citeCount": 18, "standardLegal": false, "art": "hero-09-ra"}, {"code": "HERO-10", "name": "荷魯斯", "en": "Horus", "realm": "赫利奧波利斯", "faction": "天空", "cost": 4, "atk": 4, "hp": 3, "base": "EG01-003 天空戰隼·機動荷魯斯", "awakening": "EG01-017 蒼穹之眼·完全體荷魯斯", "signature": "EG01-002 荷魯斯全息目鏡", "token": "荷魯斯全息目鏡", "citeCount": 13, "standardLegal": false, "art": "hero-10-horus"}, {"code": "HERO-11", "name": "量子阿努比斯", "en": "Anubis", "realm": "赫利奧波利斯", "faction": "冥界審判", "cost": 5, "atk": 4, "hp": 6, "base": "EG01-004 冥界審判官", "awakening": "EG01-018 靈魂天秤·終審阿努比斯", "signature": "EG01-014 冥界權杖", "token": "冥界權杖", "citeCount": 16, "standardLegal": false, "art": "hero-11-anubis"}, {"code": "HERO-12", "name": "量子托特", "en": "Thoth", "realm": "赫利奧波利斯", "faction": "真理書記", "cost": 4, "atk": 2, "hp": 5, "base": "EG01-011 真理書記官", "awakening": "EG01-019 三重協議·星軌托特", "signature": "EG01-015 星軌校準羅盤", "token": "星軌校準羅盤", "citeCount": 15, "standardLegal": false, "art": "hero-12-thoth"}, {"code": "HERO-13", "name": "量子奧丁", "en": "Odin", "realm": "瓦爾哈拉", "faction": "英靈殿", "cost": 7, "atk": 5, "hp": 8, "base": "NS01-001 獨眼智者·量子奧丁", "awakening": "NS01-017 諸神黃昏協議·完全體奧丁", "signature": "NS01-002 永恆之槍昆古尼爾", "token": "昆古尼爾軌道槍", "citeCount": 18, "standardLegal": false, "art": "hero-13-odin"}, {"code": "HERO-14", "name": "機甲索爾", "en": "Thor", "realm": "瓦爾哈拉", "faction": "雷霆", "cost": 5, "atk": 6, "hp": 5, "base": "NS01-003 雷霆重錘·機甲索爾", "awakening": "NS01-018 雷霆重錘·完全體索爾", "signature": "NS01-007 彩虹橋傳送陣", "token": "雷霆重錘", "citeCount": 17, "standardLegal": false, "art": "hero-14-thor"}, {"code": "HERO-15", "name": "天照大御神", "en": "Amaterasu", "realm": "高天原", "faction": "日輪", "cost": 7, "atk": 5, "hp": 7, "base": "TK01-001 光輝女皇", "awakening": "TK01-015 日輪神樂完全體", "signature": "TK01-002 八咫鏡", "token": "八咫鏡", "citeCount": 14, "standardLegal": false, "art": "hero-15-amaterasu"}, {"code": "HERO-16", "name": "須佐之男", "en": "Susanoo", "realm": "高天原", "faction": "雷鳴", "cost": 5, "atk": 5, "hp": 4, "base": "TK01-003 雷鳴劍豪", "awakening": "TK01-017 天叢雲·雷鳴完全體須佐之男", "signature": "TK01-004 天叢雲劍", "token": "天叢雲劍", "citeCount": 15, "standardLegal": false, "art": "hero-16-susanoo"}];
var REALMS=[
 {name:"奧林匹斯",heroes:8,map:"航線匯聚維度之間",scene:"雲海神殿",art:"realm-olympus",mapArt:"map-olympus",sceneArt:"scene-olympus"},
 {name:"赫利奧波利斯",heroes:4,map:"航線匯聚維度之間",scene:"太陽船方尖碑",art:"realm-heliopolis",mapArt:"map-heliopolis",sceneArt:"scene-heliopolis"},
 {name:"瓦爾哈拉",heroes:2,map:"航線匯聚維度之間",scene:"彩虹橋英靈殿",art:"realm-valhalla",mapArt:"map-valhalla",sceneArt:"scene-valhalla"},
 {name:"高天原",heroes:2,map:"航線匯聚維度之間",scene:"千本鳥居八咫鏡",art:"realm-takamagahara",mapArt:"map-takamagahara",sceneArt:"scene-takamagahara"}];
// 已建檔陣營框：框色/紋樣/徽記字/徽記框形。124池27種陣營字串（近192張標準池參照）全建檔；frameFor 先正規化（去「陣營」後綴）再查框，未建檔者才自動生成，不落通用金框。
var FRAMES={
 "光輝":{color:"#c9a227",pattern:"radiant",crest:"光",shape:"arch",en:"RADIANCE"},
 "秩序":{color:"#1e3a8a",pattern:"grid",crest:"序",shape:"square",en:"ORDER"},
 "日光":{color:"#f59e0b",pattern:"radiant",crest:"日",shape:"circle",en:"SUNLIGHT"},
 "冥界":{color:"#4c1d95",pattern:"waves",crest:"冥",shape:"arch",en:"UNDERWORLD"},
 "戰火":{color:"#b91c1c",pattern:"diagonal",crest:"戰",shape:"diamond",en:"WARFLAME"},
 "海域":{color:"#0369a1",pattern:"waves",crest:"海",shape:"circle",en:"SEAS"},
 "天穹":{color:"#334155",pattern:"dots",crest:"穹",shape:"hex",en:"FIRMAMENT"},
 "聖火":{color:"#ea580c",pattern:"radiant",crest:"火",shape:"arch",en:"SACRED FLAME"},
 "聖域":{color:"#a16207",pattern:"grid",crest:"聖",shape:"square",en:"SANCTUARY"},
 "太陽船":{color:"#b45309",pattern:"diagonal",crest:"陽",shape:"diamond",en:"SOLAR BARQUE"},
 "天空":{color:"#0284c7",pattern:"dots",crest:"空",shape:"circle",en:"SKY"},
 "冥界審判":{color:"#581c87",pattern:"grid",crest:"判",shape:"shield",en:"JUDGMENT"},
 "真理書記":{color:"#0f766e",pattern:"grid",crest:"書",shape:"square",en:"TRUTH SCRIBE"},
 "英靈殿":{color:"#7dd3fc",pattern:"diagonal",crest:"殿",shape:"shield",en:"VALHALLA HALL"},
 "瓦爾哈拉":{color:"#38bdf8",pattern:"waves",crest:"瓦",shape:"shield",en:"VALHALLA"},
 "雷霆":{color:"#2563eb",pattern:"diagonal",crest:"雷",shape:"diamond",en:"THUNDER"},
 "日輪":{color:"#dc2626",pattern:"radiant",crest:"輪",shape:"circle",en:"SUN DISC"},
 "雷鳴":{color:"#4f46e5",pattern:"diagonal",crest:"鳴",shape:"diamond",en:"THUNDERCLAP"},
 "JunAiKey":{color:"#7c3aed",pattern:"diamond-grid",crest:"鑰",shape:"diamond",en:"JUNAIKEY"},
 "全同調":{color:"#059669",pattern:"radiant",crest:"同",shape:"circle",en:"FULL SYNC"},
 "跨界":{color:"#db2777",pattern:"dots",crest:"跨",shape:"hex",en:"CROSSBOUNDARY"},
 "星辰":{color:"#6366f1",pattern:"dots",crest:"星",shape:"circle",en:"STARS"},
 "高天原":{color:"#be123c",pattern:"grid",crest:"原",shape:"square",en:"TAKAMAGAHARA"},
 "高天原幕府":{color:"#881337",pattern:"grid",crest:"幕",shape:"square",en:"SHOGUNATE"},
 "創世":{color:"#eab308",pattern:"radiant",crest:"創",shape:"arch",en:"GENESIS"},
 "深淵病毒":{color:"#365314",pattern:"dots",crest:"毒",shape:"hex",en:"ABYSS VIRUS"},
 "星辰古國":{color:"#4338ca",pattern:"dots",crest:"古",shape:"arch",en:"ANCIENT STARS"},
 "中立":{color:"#64748b",pattern:"grid",crest:"中",shape:"square",en:"NEUTRAL"},
 "跨界聯合":{color:"#db2777",pattern:"dots",crest:"聯",shape:"hex",en:"CROSSBOUNDARY UNION"},
 "黃泉暗影眾":{color:"#1e1b4b",pattern:"waves",crest:"泉",shape:"arch",en:"YOMI SHADOWS"},
 "創世病毒":{color:"#3f6212",pattern:"dots",crest:"病",shape:"hex",en:"GENESIS VIRUS"},
 "創世中樞":{color:"#ca8a04",pattern:"radiant",crest:"樞",shape:"circle",en:"GENESIS CORE"},
 "冥河":{color:"#155e75",pattern:"waves",crest:"河",shape:"arch",en:"STYX"},
 "日珥":{color:"#ea580c",pattern:"radiant",crest:"珥",shape:"circle",en:"PROMINENCE"},
 "自由":{color:"#0891b2",pattern:"diagonal",crest:"自",shape:"diamond",en:"FREEDOM"},
 "鐵壁":{color:"#475569",pattern:"grid",crest:"鐵",shape:"shield",en:"IRON WALL"},
 "萬能代理":{color:"#7c3aed",pattern:"diamond-grid",crest:"代",shape:"diamond",en:"OMNI AGENT"},
 "塑造者":{color:"#9333ea",pattern:"grid",crest:"塑",shape:"square",en:"SHAPER"},
 "奧林帕斯":{color:"#0369a1",pattern:"diagonal",crest:"奧",shape:"shield",en:"OLYMPUS"},
 "暗網":{color:"#111827",pattern:"dots",crest:"網",shape:"hex",en:"DARK WEB"},
 "檔案主義者":{color:"#92400e",pattern:"grid",crest:"檔",shape:"square",en:"ARCHIVIST"},
 "無":{color:"#6b7280",pattern:"grid",crest:"無",shape:"square",en:"NONE"},
 "腐化者":{color:"#365314",pattern:"waves",crest:"腐",shape:"hex",en:"CORRUPTER"},
 "主堡":{color:"#92400e",pattern:"grid",crest:"堡",shape:"shield",en:"CORE BASTION"}};
function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
var PATTERNS=["radiant","diagonal","dots","waves","grid","diamond-grid"];
var SHAPES=["arch","diamond","circle","shield","hex","square"];
var FACTION_STRINGS_124=["中立陣營","光輝·全同調","光輝·秩序","光輝·跨界","光輝陣營","冥界審判","冥界陣營","創世中樞","創世病毒","天穹·日光","天穹·瓦爾哈拉","天穹陣營","戰火·高天原","戰火陣營","日光·星辰·高天原","日光·跨界","日光陣營","星辰古國","海域陣營","深淵病毒","瓦爾哈拉","秩序·冥界審判","秩序陣營","聖域陣營","跨界聯合","高天原幕府","黃泉暗影眾"];
function normalizeFaction(part){
  // 卡面字串如「光輝陣營」與英雄「光輝」同一陣營：去後綴後查框，避免落入 hash 自動框。
  part=String(part||"").trim();
  if(part==="JunAiKey 萬能代理")return "JunAiKey";
  return part.replace(/陣營$/,"");
}
function frameFor(faction){
  // 雙/三陣營以「·」連接：多色框多徽記，徽記並列保留各自框形。
  return String(faction||"").split("·").filter(Boolean).map(function(raw){
    var part=normalizeFaction(raw);
    if(FRAMES[part])return Object.assign({faction:part,auto:false},FRAMES[part]);
    var h=hash(part);
    return {faction:part,auto:true,color:"hsl("+(h%360)+" 65% 42%)",
      pattern:PATTERNS[h%PATTERNS.length],crest:part.charAt(0),
      shape:SHAPES[h%SHAPES.length],en:part};
  });
}
function cardRef(pool,code,name){return pool+"池 "+code+" "+name}
g.HERO_ALBUM={heroes:HEROES,realms:REALMS,frames:FRAMES,frameFor:frameFor,normalizeFaction:normalizeFaction,factionStrings124:FACTION_STRINGS_124,cardRef:cardRef,
 style:{name:"新藝術英雄輯",paper:"象牙羊皮紙",frame:"古金藤蔓月桂拱框完整包覆直式卡牌",lowerFrame:"纖薄",
  cardRatio:"5:7",layout:"12/48/28/12",illustrationPct:48,nameplate:"緊湊單列（小徽記+陣營名+英文小字）"},
 coreFive:["荷米斯","雅典娜","阿波羅","黑帝斯","守門人（參照 NS01-009 彩虹橋守望者·海姆達爾，明標參照）"],
 hermesNotHorus:"荷米斯 Hermes ≠ 荷魯斯 Horus"};
})(typeof window!=="undefined"?window:globalThis);
