// OmniCard_TCG 英雄卡牌角色集（Hero Character Set）
// 依《維度信使》正傳小說全集（卡牌引用版）與維度信使 124 卡池編纂：
// 16 位正傳英雄，數值／卡號／引用次數皆對齊既有卡牌，不另造新卡數值。
// 定位為角色收藏／敘事資料層；不改變 Standard 192 合法池，standardLegal=false。
// 命名空間 hero: 與 courier:/omni:/cc01:/dc01:/stage: 並列，避免重號。

export const HERO_SET_META = Object.freeze({
id: 'hero-character-set-01',
nameZh: '英雄卡牌角色集',
nameEn: 'Hero Character Set',
namespace: 'hero:',
size: 16,
standardLegal: false,
artRatioPercent: 48,
stock: '350gsm black core',
source: '維度信使正傳小說全集（卡牌引用版）＋維度信使 124 卡池',
});

// [code, nameZh, nameEn, pantheon, faction, theme, roleZh, cost, atk, hp,
// baseCard, awakeningCard, signatureCard, citeCount, token, profileZh, novelRefs, relations]
const ROWS = [
['HERO-01', '荷米斯・萬能代理', 'Hermes, OmniAgent', '奧林匹斯', '光輝', 'Platinum_Teal', '主角／信使', 3, 3, 3,
'DC01-001 標準特派·荷米斯', 'OM01-003 創世特派·全維度使徒荷米斯', 'DC01-007 純銀羽翼刺針手杖', 54, '羽翼刺針手杖',
'正傳主角。四形態（標準特派／零度潛行／耀金神官／便服調查員）以協議覆寫切換，姿態三段 A 迎戰準備→B 極速突進→C 終端結算；核心張力是送達 vs 封緘——「你們可以讓我遲到，但你們不能讓信消失。」',
['序章・維度之間的第一封信', '第一章・標準特派', '第二章・零度潛行', '第五章・耀金神官', '第八章・封緘的真相'],
['雅典娜（鐵壁特快）', '阿波羅（日珥信標）', '黑帝斯（冥河引渡）']],
['HERO-02', '雅典娜', 'Athena, Aegis Tactician', '奧林匹斯', '秩序', 'Aegis_Indigo', '防禦反擊', 5, 2, 8,
'DC01-011 智略神盾·雅典娜', 'DC01-012 絕對防線·智慧女神雅典娜', 'DC01-013 埃癸斯全息神盾', 44, '埃癸斯神盾',
'秩序陣營主神。鐵壁不是牆，是秩序本身：任何攻擊都要先回答「你憑什麼打到這裡」；與荷米斯組成正傳第一組雙神連攜，鐵壁保證信不被改寫、特快保證信不過期。',
['第三章・鐵壁特快', '第七章・三神協同'],
['荷米斯（鐵壁特快）', '阿努比斯（絕對秩序天秤 OM01-008）']],
['HERO-03', '阿波羅', 'Apollo, Solar Marksman', '奧林匹斯', '日光', 'Solar_Amber', '遠程狙擊', 4, 6, 2,
'DC01-017 輝耀狙擊·阿波羅', 'DC01-018 日冕裁決·太陽神阿波羅', 'DC01-019 日輪複合光弓', 39, '日輪光弓',
'日光陣營主神。不築牆，他點燈：信標讓隱匿陷阱現形、被封緘的手牌看清費用——「規則被看見，就不能被偷改。」與荷米斯組成日珥信標連攜。',
['第四章・日珥信標', '第七章・三神協同'],
['荷米斯（日珥信標）', '宙斯（日冕雷霆 DC05-006）']],
['HERO-04', '黑帝斯', 'Hades, Lord of the Underworld', '奧林匹斯', '冥界', 'Styx_Obsidian', '首領／登記', 6, 4, 8,
'DC01-024 冥府主宰·黑帝斯', 'DC01-025 深淵暴君·完全體黑帝斯', 'DC01-027 冥河雙叉戟：深淵權柄', 30, '冥河雙叉戟',
'冥界主宰，收容所有沒能送達的信，只登記不評判——「墓地是登記處。終點是被遺忘。而我不遺忘任何一封信。」塔納托斯（DC01-026）為其死神執行官。',
['第六章・冥河引渡', '第七章・三神協同'],
['荷米斯（冥河引渡）', '塔納托斯（執行官）']],
['HERO-05', '阿瑞斯', 'Ares, Vanguard Annihilator', '奧林匹斯', '戰火', 'Ares_Crimson', '破陣先鋒', 5, 5, 4,
'DC02-001 湮滅武裝·阿瑞斯', 'DC02-002 赤紅災厄·戰神阿瑞斯', 'DC02-003 破城動能長矛', 31, '破城長矛',
'戰火陣營主神，第四位主神企劃。第七裝甲連與重力錨點強制接戰為其體系；新亞歷山大暴雨封鎖夜（DC02-007）是其主場環境。',
['第3篇・第四位主神企劃：湮滅武裝·阿瑞斯'],
['須佐之男（雷炎破陣雙刃 OM01-009）']],
['HERO-06', '波塞頓', 'Poseidon, Deep Sea Sovereign', '奧林匹斯', '海域', 'Ocean_Abyssal', '控場／淹沒', 6, 4, 7,
'DC03-001 深海霸主·波塞頓', 'DC03-002 怒濤海皇·完全體波塞頓', 'DC03-003 海神三叉戟：亞特蘭提斯', 26, '海神三叉戟',
'海域主神。亞特蘭提斯深海壓境（DC03-005）與深淵漩渦（DC03-007）構成淹沒控場；特里同·潮汐先鋒（DC03-004）為其先鋒，淹沒共鳴呼應。',
['第6篇・海域擴充', '第二部第三章・三叉戟與日輪的交叉線'],
['特里同（潮汐先鋒）', '阿波羅（三叉戟與日輪）']],
['HERO-07', '宙斯', 'Zeus, King of Gods', '奧林匹斯', '天穹', 'Olympus_Thunder', '裁決／終結', 7, 5, 7,
'DC04-001 星穹裁決·宙斯', 'DC04-002 萬神之王·天穹宙斯', 'DC04-003 雷霆權杖：奧林匹斯之巔', 20, '雷霆權杖',
'萬神之王。奧林匹斯雷雲審判域（DC04-005）與高壓電弧反制網（DC04-006）為其裁決體系；與奧丁雙王雷霆裁決（OM01-006）、與阿波羅日冕雷霆（DC05-006）雙神合體。',
['第9篇・天穹擴充'],
['奧丁（雙王雷霆裁決）', '阿波羅（日冕雷霆）']],
['HERO-08', '赫斯提亞', 'Hestia, Keeper of the Sacred Flame', '奧林匹斯', '聖火', 'Hearth_Amber', '守護／避難', 4, 2, 6,
'DC05-001 聖域守護者·赫斯提亞', 'DC05-002 永恆聖火·爐灶女神赫斯提亞', 'DC05-003 永恆聖火提燈', 15, '永恆聖火提燈',
'爐灶女神，聖火避難所（DC05-004）的守護者；奧林匹斯擴充的收束者，與雙神合體卡同季登場，象徵戰後歸處。',
['第12篇・聖火與雙神合體'],
['荷米斯＆雅典娜（光速神盾 DC05-005）']],
['HERO-09', '量子拉', 'Quantum Ra, Solar Barque Navigator', '赫利奧波利斯', '太陽船', 'Solar_Gold', '領航／終結', 7, 6, 7,
'EG01-001 太陽船領航者·量子拉', 'EG01-013 太陽神之舟：赫利奧波利斯號', 'EG01-008 赫利奧波利斯·黃金方尖碑陣', 18, '黃金方尖碑',
'埃及神域太陽船領航者，與阿波菲斯混沌暗影巨蛇（EG01-007）為宿敵；與天照雙日永恆耀斑（OM01-007）跨神域合體。',
['第18篇・赫利奧波利斯擴充'],
['天照（雙日永恆耀斑）', '阿波菲斯（宿敵）']],
['HERO-10', '荷魯斯', 'Horus, Sky Falcon', '赫利奧波利斯', '天空', 'Falcon_Cyan', '機動偵察', 4, 4, 3,
'EG01-003 天空戰隼·機動荷魯斯', 'EG01-017 蒼穹之眼·完全體荷魯斯', 'EG01-002 太陽神之眼：荷魯斯全息目鏡', 13, '荷魯斯全息目鏡',
'天空戰隼，太陽神之眼全息目鏡為其專屬寶具；聖甲蟲護衛隊（EG01-012）為其近衛。',
['第18篇・赫利奧波利斯擴充'],
['量子拉（太陽船）']],
['HERO-11', '量子阿努比斯', 'Quantum Anubis, Judge of the Dead', '赫利奧波利斯', '冥界審判', 'Anubis_Black', '審判／對帳', 5, 4, 6,
'EG01-004 冥界審判官·量子阿努比斯', 'EG01-018 靈魂天秤·終審阿努比斯', 'EG01-014 阿努比斯的冥界權杖', 16, '冥界權杖',
'冥界審判官，靈魂天秤（EG01-009）秤量每封信的命運；與雅典娜絕對秩序天秤（OM01-008）跨神域合體——秩序與審判同秤。',
['第18篇・赫利奧波利斯擴充'],
['雅典娜（絕對秩序天秤）', '瑪阿特（真理之羽 EG01-005）']],
['HERO-12', '量子托特', 'Quantum Thoth, Scribe of Truth', '赫利奧波利斯', '真理書記', 'Thoth_Ivory', '記錄／校準', 4, 2, 5,
'EG01-011 真理書記官·量子托特', 'EG01-019 三重協議·星軌托特', 'EG01-015 星軌校準羅盤：三重協議', 15, '星軌校準羅盤',
'真理書記官，記錄神域協議與星軌校準；三重協議羅盤呼應信使的送達誓言。',
['第19篇・真理書記擴充'],
['瑪阿特（真理之羽）', '荷米斯（協議）']],
['HERO-13', '量子奧丁', 'Quantum Odin, One-Eyed Sage', '瓦爾哈拉', '英靈殿', 'Valhalla_Frost', '智者／統帥', 7, 5, 8,
'NS01-001 獨眼智者·量子奧丁', 'NS01-017 諸神黃昏協議·完全體奧丁', 'NS01-002 永恆之槍：昆古尼爾軌道系統', 18, '昆古尼爾軌道槍',
'瓦爾哈拉獨眼智者，世界樹量子主機核心（NS01-013）為其根基；諸神黃昏最終防禦協議（NS01-008）是其終局指令。',
['北歐擴充・瓦爾哈拉'],
['宙斯（雙王雷霆裁決）', '海姆達爾（彩虹橋守望者 NS01-009）']],
['HERO-14', '機甲索爾', 'Mecha Thor, Thunder Hammer', '瓦爾哈拉', '雷霆', 'Thor_Storm', '重裝突擊', 5, 6, 5,
'NS01-003 雷霆重錘·機甲索爾', 'NS01-018 雷霆重錘·完全體索爾', 'NS01-007 彩虹橋·跨維度傳送陣', 17, '雷霆重錘',
'雷霆重錘機甲，彩虹橋跨維度傳送陣為其投送通道；女武神機甲布倫希爾德（NS01-004）與其並肩。',
['北歐擴充・瓦爾哈拉'],
['布倫希爾德（女武神機甲）', '洛基（詭計駭客 NS01-005）']],
['HERO-15', '天照大御神', 'Amaterasu, Radiant Empress', '高天原', '日輪', 'Amaterasu_Sun', '光輝統帥', 7, 5, 7,
'TK01-001 天照大御神·光輝女皇', 'TK01-015 天照·日輪神樂完全體', 'TK01-002 八咫鏡：全息反射矩陣', 14, '八咫鏡',
'高天原光輝女皇，八咫鏡反射矩陣與千本鳥居（TK01-009）為其聖域；與拉雙日永恆耀斑（OM01-007）。天岩戶封印（TK01-012）是其永夜隔絕之鑰。',
['高天原擴充・幕府'],
['量子拉（雙日永恆耀斑）', '須佐之男（雷鳴劍豪）']],
['HERO-16', '須佐之男', 'Susanoo, Thunder Swordsman', '高天原', '雷鳴', 'Susanoo_Storm', '劍豪破陣', 5, 5, 4,
'TK01-003 須佐之男·雷鳴劍豪', 'TK01-017 天叢雲·雷鳴完全體須佐之男', 'TK01-004 天叢雲劍：高頻電磁太刀', 15, '天叢雲劍',
'雷鳴劍豪，天叢雲劍高頻電磁太刀為其專屬武器；居合反擊櫻吹雪幻影（TK01-011）為其劍技。與阿瑞斯雷炎破陣雙刃（OM01-009）。',
['高天原擴充・幕府'],
['阿瑞斯（雷炎破陣雙刃）', '天照（日輪）']],
];


// 6 位覺醒敘事＋卡號指派（2026-12-16）：各神域下一序號 EG01-017~019／NS01-017~018／TK01-017，
// standardLegal=false 不入 Standard 192；機制與敘事完全融合，覺醒保留已受傷害（最低 1）。
const AWAKENING_NARRATIVES = {
'HERO-10': { nameZh: '蒼穹之眼·完全體荷魯斯', narrativeZh: '太陽神之眼全息目鏡（EG01-002）由偵察模式切換為裁決模式——目鏡不再只是看見戰場，而是把整片天空標記為太陽船的航道；聖甲蟲護衛隊（EG01-012）由近衛改為標記的執行者。覺醒的代價是視野全開：他看見所有陷阱，也被所有人看見。', flavorZh: '天空沒有死角。死角只是還沒被標記。', mechanic:{keyword:'標記／揭露',effectZh:'覺醒進場：揭露敵方全部蓋放陷阱（只揭露不移除）；被標記單位受攻擊時先結算標記。',fusedZh:'目鏡裁決模式把天空標成航道——揭露即標記，陷阱無死角。'}, artZh: '目鏡全息光環擴至全臉、視線俯瞰戰場、信物「荷魯斯全息目鏡」放大為主視覺；Falcon_Cyan 主色。' },
'HERO-11': { nameZh: '靈魂天秤·終審阿努比斯', narrativeZh: '靈魂天秤（EG01-009）由秤量改為終審——每封未送達的信在此對帳：寄件人、收件人、封緘狀態逐項核銷，不再只是登記（與黑帝斯「只登記不評判」形成對照：黑帝斯收容，阿努比斯結案）。', flavorZh: '每一封信，都要結案。', mechanic:{keyword:'終審／對帳',effectZh:'覺醒進場：檢視雙方墓地並登記結案；此後離場單位先經終審登記才進墓地。',fusedZh:'天秤由秤量改終審——離場不是消失，是結案。'}, artZh: '冥界權杖（EG01-014）與天秤同框、羽毛與信封分置兩盤、視線直視觀者如宣判；Anubis_Black 主色。' },
'HERO-12': { nameZh: '三重協議·星軌托特', narrativeZh: '星軌校準羅盤（EG01-015）三重協議全開——記錄、校準、見證同時運作；托特不再事後書記，而是讓協議在發生的當下就被寫入星軌，任何改寫都會留下軌跡偏差。這是對封緘篡改的敘事性反制，與荷米斯「信不能消失」互為表裡：荷米斯保送達，托特保紀錄。', flavorZh: '寫下的，不會被偷改；偷改的，會留下軌跡。', mechanic:{keyword:'見證／防篡改',effectZh:'覺醒後：對我方單位的封緘（Seal）與費用改寫留下見證紀錄，下回合開始時還原被改寫值。',fusedZh:'協議寫入星軌——偷改留下軌跡偏差，偏差即還原依據。'}, artZh: '羅盤三環展開環繞、書記筆尖點在星軌交點、視線專注於落筆處；Thoth_Ivory 主色。' },
'HERO-13': { nameZh: '諸神黃昏協議·完全體奧丁', narrativeZh: '諸神黃昏最終防禦協議（NS01-008）啟動，世界樹量子主機核心（NS01-013）由根基轉為戰時運算——獨眼智者以一隻眼換來的不是知識，是終局的推演權：所有英靈的部署在協議下重新編排。覺醒即宣示「防禦已無退路」。', flavorZh: '黃昏不是結束。是最後一次部署。', mechanic:{keyword:'終局部署',effectZh:'覺醒進場：我方全部單位可重新部署至任意空格（保留已受傷害與裝備）；此後單位離場改為退回部署區一次。',fusedZh:'黃昏協議重編英靈部署——退場是重新部署，不是結束。'}, artZh: '昆古尼爾軌道槍（NS01-002）軌道環全開、獨眼光芒與世界樹枝幹數據流同框、視線望向戰場盡頭；Valhalla_Frost 主色。' },
'HERO-14': { nameZh: '雷霆重錘·完全體索爾', narrativeZh: '彩虹橋跨維度傳送陣（NS01-007）由投送通道改為雷霆導引——重錘每一擊都經彩虹橋借道，落點不再是揮擊的位置，而是橋的另一端；布倫希爾德（NS01-004）並肩標記落點，洛基（NS01-005）的詭計在橋上無處藏身。', flavorZh: '你躲得開錘子。躲不開橋。', mechanic:{keyword:'彩虹橋導引',effectZh:'覺醒後：索爾攻擊可指定任意敵方單位（繞過嘲諷），落點經彩虹橋導引結算。',fusedZh:'重錘借道橋的另一端——躲得開錘子，躲不開橋。'}, artZh: '重錘高舉、彩虹橋光弧自錘頭延伸出框、視線鎖定落點；Thor_Storm 主色。信物「雷霆重錘」與專屬卡彩虹橋並存（武器為信物、投送系統為專屬卡）。' },
'HERO-16': { nameZh: '天叢雲·雷鳴完全體須佐之男', narrativeZh: '居合反擊櫻吹雪幻影（TK01-011）由反擊技升為領域——天叢雲劍（TK01-004）高頻電磁太刀的斬擊軌跡停留在空氣中如櫻吹雪，踏入者先被軌跡切過，才聽見雷聲。與天照日輪神樂完全體（TK01-015）一靜一動：日輪照耀，雷鳴清場。', flavorZh: '雷聲到的時候，刀已經收了。', mechanic:{keyword:'居合領域／反擊',effectZh:'覺醒後：敵方單位攻擊須佐之男或踏入其格鄰時，先受居合反擊結算，再進行原攻擊。',fusedZh:'斬擊軌跡如櫻吹雪停留——踏入者先被軌跡切過，才聽見雷聲。'}, artZh: '拔刀瞬間、櫻瓣與電弧同軌、視線與刀鋒同向；Susanoo_Storm 主色。' },
};

export const HERO_ROSTER = Object.freeze(ROWS.map((r) => Object.freeze({
id: `hero:${r[0]}`, code: r[0], nameZh: r[1], nameEn: r[2], pantheon: r[3],
faction: r[4], theme: r[5], roleZh: r[6], cost: r[7], atk: r[8], hp: r[9],
baseCard: r[10], awakeningCard: r[11], signatureCard: r[12], citeCount: r[13],
token: r[14], profileZh: r[15], novelRefs: Object.freeze(r[16]),
relations: Object.freeze(r[17]),
awakeningNarrative: AWAKENING_NARRATIVES[r[0]] ? Object.freeze(AWAKENING_NARRATIVES[r[0]]) : null,
typeZh: '英雄單位', typeEn: 'Hero Unit', standardLegal: false,
})));

export const powerBudget = (h) => h.atk + h.hp * 0.9;
export const getHero = (idOrCode) =>
HERO_ROSTER.find((h) => h.id === idOrCode || h.code === idOrCode) || null;
export const heroesByPantheon = (p) => HERO_ROSTER.filter((h) => h.pantheon === p);

export function validateHeroRoster(roster = HERO_ROSTER) {
const errors = [];
if (roster.length!== 16) errors.push(`size:${roster.length}`);
const seen = new Set(); const tokens = new Set(); const base = new Set(); const awk = new Set();
for (const h of roster) {
if (seen.has(h.id)) errors.push(`duplicate:${h.id}`); seen.add(h.id);
if (!h.id.startsWith('hero:HERO-')) errors.push(`namespace:${h.id}`);
if (tokens.has(h.token)) errors.push(`token-duplicate:${h.token}`); tokens.add(h.token);
if (base.has(h.baseCard)) errors.push(`base-duplicate:${h.baseCard}`); base.add(h.baseCard);
if (h.awakeningCard) { if (awk.has(h.awakeningCard)) errors.push(`awakening-duplicate:${h.awakeningCard}`); awk.add(h.awakeningCard); }
if (!/^(DC0[1-5]|EG01|NS01|TK01|OM01)-\d{3} /.test(h.baseCard)) errors.push(`base-format:${h.code}`);
if (h.standardLegal!== false) errors.push(`standard:${h.code}`);
if (powerBudget(h) > h.cost * 2.5) errors.push(`pb:${h.code}`);
if (!h.profileZh ||!h.novelRefs.length ||!h.relations.length) errors.push(`profile:${h.code}`);
if (!(h.citeCount > 0)) errors.push(`cite:${h.code}`);
if (!h.awakeningCard) errors.push(`awakening-card:${h.code}`);
if (h.awakeningCard && !/^(DC0[1-5]|EG01|NS01|TK01|OM01)-\d{3} /.test(h.awakeningCard)) errors.push(`awakening-format:${h.code}`);
if (h.awakeningNarrative && !h.awakeningNarrative.mechanic?.effectZh) errors.push(`awakening-mechanic:${h.code}`);
}
return { ok: errors.length === 0, errors};
}
