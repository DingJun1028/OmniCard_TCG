// Legacy DC01 31 獨立賽制（經典保留，不入 Standard 192）
// 劇情機制融合：送達 vs 封緘為軸，四預組各以卡牌功能敘述推進史詩。
export const LEGACY_FORMAT={id:'legacy',label:'Legacy 經典 DC01',pool:'dc01',size:31,main:30,maxCopies:3,awakening:4,sideboard:6,bastionHp:25,trapLimit:3,secretArts:0,standardLegal:false};
export const LEGACY_IDS=Array.from({length:31},(_,i)=>'DC01-'+String(i+1).padStart(3,'0'));
export const LEGACY_AWAKENING=['DC01-005','DC01-012','DC01-018','DC01-025'];
export const isLegacyLegal=id=>LEGACY_IDS.includes(String(id).replace(/^dc01:/,''));
export const LEGACY_STORY=[
 {deck:'olympus-triad',arc:'正傳・三神協同',mechanic:'封緘控費／鐵壁站場／日珥點殺／冥河回收',story:'第一封信送達奧林匹斯：荷米斯以【封緘】遲滯敵手，雅典娜鐵壁守線，阿波羅日珥點殺，黑帝斯冥河回收——四線即四位神祇的卡面功能本身。'},
 {deck:'aegis-express',arc:'正傳・鐵壁特快',mechanic:'偵察鋪場／嘲諷屏障／協議覆寫四形態',story:'特快列車穿越封緘區：機械貓頭鷹掃描開路，埃癸斯屏障拖住回合，荷米斯以協議覆寫切換四形態收尾送達。'},
 {deck:'solar-beacon',arc:'正傳・日珥信標',mechanic:'信標標記／遠程點殺／封緘後連攜追擊',story:'信標點亮被封緘的座標：標記使傷害 +2，荷米斯落印【封緘】，阿波羅覺醒連攜立即免費追擊——日輪審判回收信標意象。'},
 {deck:'styx-ferry',arc:'正傳・冥河引渡',mechanic:'奉獻換牌／墓地回收／暗網封鎖連攜',story:'引渡協議以【奉獻】我方隨從換取抽牌與墓地回收，斯提克斯暗網封鎖敵方連攜，黑帝斯覺醒使全手牌【封緘】——送達者親渡冥河。'}];
export function validateLegacyDeck(counts){
 const errors=[];let total=0;
 for(const [gid,n] of Object.entries(counts||{})){
  const id=String(gid).replace(/^dc01:/,'');
  if(!isLegacyLegal(id)){errors.push(gid+' 非 Legacy DC01 31 合法池');continue}
  if(LEGACY_AWAKENING.includes(id))errors.push(id+' 為覺醒卡，走獨立覺醒區不進主牌組');
  if(!Number.isInteger(n)||n<1||n>LEGACY_FORMAT.maxCopies)errors.push(id+' 張數不合法（上限 '+LEGACY_FORMAT.maxCopies+'）');
  total+=Number.isInteger(n)?n:0;
 }
 if(total!==LEGACY_FORMAT.main)errors.push('主牌組須 30 張（現 '+total+'）');
 return {ok:!errors.length,errors:[...new Set(errors)],total,format:'legacy'};
}
export function legacyEntry(deckId){return LEGACY_STORY.find(s=>s.deck===deckId)||null}
