// 覺醒打出／姿態切換結算（維度信使軌，競技場 v1）
// 正典依據：docs/MAIN-STORY.md「協議覆寫／覺醒（保留生命與裝備）」、覺醒區 4（不進主牌組）。
// 覺醒全 11 張（DC01 四張＋DC02–DC05／EG01／TK01／OM01；124 預組用，見 docs/COURIER124-DECKS.md）；非 DC01 覺醒專屬進場效果已逐卡接上（2026-12-15）；005 回手／018 連攜／協議覆寫選形態已接（2026-12-16）。
// 保留生命＝保留已受傷害（2026-12-15 定版；curHp = 覺醒 hp − 本體已受傷害，至少 1；不採保留當前生命值）；裝備系統未建，保留 tempAtk/armor 欄位。
export const AWAKENING_BASES = {
  'DC01-005': ["DC01-001", "DC01-002", "DC01-003", "DC01-004"], // 荷米斯四形態 → 白金極限・光速使徒
  'DC01-012': ["DC01-011"], // 雅典娜 → 絕對防線
  'DC01-018': ["DC01-017"], // 阿波羅 → 日冕裁決
  'DC01-025': ["DC01-024"], // 黑帝斯 → 深淵暴君
  'DC02-002': ["DC02-001"], // 阿瑞斯 → 赤紅災厄
  'DC03-002': ["DC03-001"], // 波塞頓 → 怒濤海皇
  'DC04-002': ["DC04-001"], // 宙斯 → 萬神之王
  'DC05-002': ["DC05-001"], // 赫斯提亞 → 永恆聖火
  'EG01-013': ["EG01-001"], // 拉 → 太陽神之舟
  'TK01-015': ["TK01-001"], // 天照 → 日輪神樂完全體
  'OM01-003': ["DC01-001", "DC01-002", "DC01-003", "DC01-004", "NS01-006", "EG01-006", "TK01-007"], // 荷米斯各神域形態 → 全維度使徒
};
export const HERMES_FORMS = ['DC01-001','DC01-002','DC01-003','DC01-004'];
export const isAwakening = c => !!c && c.id in AWAKENING_BASES;
export function baseIndex(pl, awkId) {
  const bases = AWAKENING_BASES[awkId] || [];
  return pl.units.findIndex(u => bases.includes(u.id) && !u.awakened);
}
export function awakeningCond(pl, card) {
  if (!isAwakening(card)) return { ok:false, reason:'非覺醒卡' };
  if (!pl.awakening || !pl.awakening.some(c => c.id === card.id)) return { ok:false, reason:'不在覺醒區（已打出或本模式無覺醒區）' };
  if (pl.postureLock) return { ok:false, reason:'姿態切換被封鎖（斯提克斯暗網封鎖）' };
  if (baseIndex(pl, card.id) < 0) return { ok:false, reason:'場上沒有對應本體（' + AWAKENING_BASES[card.id].join('／') + '）' };
  if (pl.cpu < card.cost) return { ok:false, reason:'CPU 不足（需 ' + card.cost + '，目前 ' + pl.cpu + '）' };
  return { ok:true, reason:'' };
}
// 護甲吸收傷害，回傳實際扣血
export function damageUnit(u, dmg, ignoreArmor = false) {
  const absorbed = ignoreArmor ? 0 : Math.min(u.armor || 0, dmg);
  u.armor = (u.armor || 0) - absorbed;
  u.curHp -= (dmg - absorbed);
  return dmg - absorbed;
}
// 姿態切換：同格覆寫，保留已受傷害、tempAtk、armor、atkd；速攻形態解除疲勞
export function postureSwitch(pl, unitIdx, form) {
  const old = pl.units[unitIdx]; if (!old || !form) return null;
  const taken = Math.max(0, old.hp - (old.curHp ?? old.hp));
  const next = { ...form, curHp: Math.max(1, form.hp - taken),
    tempAtk: old.tempAtk || 0, armor: old.armor || 0, atkd: !!old.atkd,
    sick: old.sick && !String(form.kw || '').includes('速攻'),
    awakened: !!form.awakened, baseUnder: old.baseUnder || null, posture: form.id };
  pl.units[unitIdx] = next;
  return next;
}
// 覺醒打出：付費、移出覺醒區、本體墊於覺醒之下（陣亡時一併進墓地由 collectDead 處理 baseUnder），進場效果簡化結算
const effAtk = u => (u.atk || 0) + (u.tempAtk || 0);
const isTrapCard = c => String(c.type || '').includes('陷阱');
const isUnitCard = c => /隨從|首領|合體|單位/.test(String(c.type || ''));
function setTrapsFrom(pl, n, trapLimit) {
  let set = 0;
  for (const src of [pl.deck || [], pl.grave || []]) {
    while (set < n && (pl.traps || []).length < trapLimit) {
      const i = src.findIndex(isTrapCard); if (i < 0) break;
      pl.traps.push(src.splice(i, 1)[0]); set++;
    }
  }
  return set;
}
export function applyAwakening(pl, foe, card, log = () => {}, ctx = {}) {
  const chk = awakeningCond(pl, card);
  if (!chk.ok) return chk;
  const idx = baseIndex(pl, card.id);
  const base = pl.units[idx];
  pl.cpu -= card.cost;
  pl.awakening = pl.awakening.filter(c => c.id !== card.id);
  const unit = postureSwitch(pl, idx, { ...card, awakened:true });
  unit.baseUnder = base; unit.awakened = true;
  if (card.id === 'DC01-005') { unit.attacksLeft = 2; log('超速攻・雙重打擊：本回合可攻擊 2 次，第二次無視嘲諷'); }
  if (card.id === 'DC01-012') {
    pl.units.forEach(u => { u.armor = (u.armor || 0) + 3; });
    log('神盾共鳴：我方全場隨從護甲 +3；檢視敵方暗置陷阱 ' + foe.traps.length + ' 張' +
      (foe.traps.length ? '（' + foe.traps.map(t => t.name).join('、') + '）' : ''));
  }
  if (card.id === 'DC01-018') {
    const targets = foe.units.filter(u => u.sealedUnit || (u.tempAtk || 0) < 0);
    targets.forEach(u => damageUnit(u, 4));
    log('日冕裁決：對 ' + targets.length + ' 個被封緘／負面狀態敵方單位造成 4 點神聖傷害');
  }
  if (card.id === 'DC01-025') {
    [...pl.units, ...foe.units].forEach(u => { u.armor = 0; });
    foe.hand.forEach(c => { c.sealed = true; });
    foe.cursedDraw = true; foe.curseUsedThisTurn = false;
    log('冥河領域：消滅雙方所有護甲，敵方手牌全數封緘（費用 +2）；敵方每回合首次抽牌改受 2 點真實傷害');
  }
  if (card.id === 'DC02-002') {
    const ts = foe.units.filter(u => effAtk(u) <= 2);
    ts.forEach(u => { u.curHp = 0; });
    log('赤紅災厄：消滅敵方 ' + ts.length + ' 個攻擊力 ≤2 的隨從／屏障');
  }
  if (card.id === 'DC03-002') {
    // 競技場無前後排：推回後排簡化為敵方全場本回合無法攻擊
    foe.units.forEach(u => { damageUnit(u, 2); u.atkd = true; u.attacksLeft = 0; });
    log('怒濤海皇：敵方全場 2 點水壓傷害，本回合無法攻擊（無前後排，推回後排之簡化）');
  }
  if (card.id === 'DC04-002') {
    foe.units.forEach(u => damageUnit(u, 3, true));
    const cleared = (foe.traps || []).length;
    foe.grave = [...(foe.grave || []), ...(foe.traps || [])]; foe.traps = [];
    const envCleared = ctx.clearFoeEnv ? ctx.clearFoeEnv() : false;
    log('萬神之王：敵方全場 3 點真實傷害，清除敵方陷阱 ' + cleared + ' 張' + (envCleared ? '與環境卡' : ''));
  }
  if (card.id === 'DC05-002') {
    pl.deck = pl.deck || []; pl.grave = pl.grave || [];
    let back = 0;
    for (let i = pl.grave.length - 1; i >= 0 && back < 2; i--) {
      const c = pl.grave[i];
      if (isUnitCard(c) && !(c.id in AWAKENING_BASES)) { pl.deck.push(pl.grave.splice(i, 1)[0]); back++; }
    }
    pl.deck.sort(() => Math.random() - 0.5);
    pl.shield = (pl.shield || 0) + 5;
    log('永恆聖火：墓地 ' + back + ' 張非覺醒隨從洗回牌庫，主堡護盾 +5（護盾 ' + pl.shield + '）');
  }
  if (card.id === 'EG01-013') {
    const stars = pl.starlight || 0; pl.starlight = 0;
    foe.units.forEach(u => damageUnit(u, stars * 2, true));
    log('太陽神之舟：消耗星輝 ' + stars + '，敵方全場 ' + stars * 2 + ' 點神聖真實傷害');
  }
  if (card.id === 'TK01-015') {
    pl.traps = pl.traps || [];
    const set = setTrapsFrom(pl, 2, ctx.trapLimit ?? 3);
    foe.units.forEach(u => { u.tempAtk = (u.tempAtk || 0) - 2; });
    log('日輪神樂：自牌庫／墓地覆蓋陷阱 ' + set + ' 張，敵方全場攻擊力永久 -2');
  }
  if (card.id === 'OM01-003') {
    pl.units.forEach(u => { u.sealedUnit = false; if ((u.tempAtk || 0) < 0) u.tempAtk = 0; u.frozen = 0; });
    (pl.hand || []).forEach(c => { c.sealed = false; });
    pl.postureLock = false;
    pl.starlight = (pl.starlight || 0) + 2;
    pl.traps = pl.traps || [];
    const set = setTrapsFrom(pl, 1, ctx.trapLimit ?? 3);
    const factions = new Set(pl.units.map(u => u === unit ? (u.faction || base.faction) : u.faction).filter(Boolean)).size;
    const sync = factions >= 4;
    if (sync) { unit.attacksLeft = 2; unit.tempAtk = (unit.tempAtk || 0) + (unit.atk || 0); }
    log('全維度使徒：解除我方異常與封鎖，星輝 +2（累計 ' + pl.starlight + '），覆蓋陷阱 ' + set + ' 張' +
      (sync ? '；維度同調 4 達成（' + factions + ' 陣營），本回合雙重打擊且攻擊力翻倍' : '；維度同調未達 4（' + factions + ' 陣營）'));
  }
  log('覺醒・姿態切換：' + base.name + ' → ' + card.name + '（保留已受傷害，生命 ' + unit.curHp + '/' + unit.hp + '）');
  return { ok:true, unit };
}
// DC01-008 協議覆寫：荷米斯覆寫為其餘三形態之一（競技場取下一形態輪替），保留生命與裝備欄位
export function protocolOverride(pl, poolById, log = () => {}, chosenId = null, foe = null) {
  const idx = pl.units.findIndex(u => HERMES_FORMS.includes(u.id) && !u.awakened);
  if (idx < 0) return { ok:false, reason:'場上沒有荷米斯形態' };
  const cur = pl.units[idx];
  if (chosenId && (!HERMES_FORMS.includes(chosenId) || chosenId === cur.id))
    return { ok:false, reason:'協議覆寫須選其餘三種形態之一' };
  const nextId = chosenId || HERMES_FORMS[(HERMES_FORMS.indexOf(cur.id) + 1) % HERMES_FORMS.length];
  const form = poolById[nextId]; if (!form) return { ok:false, reason:'形態資料缺失 ' + nextId };
  const unit = postureSwitch(pl, idx, form);
  log('協議覆寫・四維同調：' + cur.name + ' → ' + form.name + '（保留生命 ' + unit.curHp + '/' + unit.hp + ' 與裝備欄位）');
  if (foe) hermesEntryEffect(pl, foe, unit, log);
  return { ok:true, unit };
}

// DC01-005 擊殺回手：0 費回手（costOverride 0，下次打出免費），原地召喚 2/2 全息分身；本體墊卡進墓地，裝備欄位隨分身保留
export function return005ToHand(pl, idx, log = () => {}) {
  const u = pl.units[idx];
  if (!u || u.id !== 'DC01-005' || u.curHp <= 0) return { ok:false, reason:'非存活的白金極限・光速使徒' };
  const clone = { id:'HOLO', name:'全息分身', type:'隨從', cost:0, atk:2, hp:2, curHp:2, rarity:'token', kw:'', text:'光速使徒擊殺回手後原地留下的全息分身。', sick:true, equipment:u.equipment || null };
  pl.units[idx] = clone;
  if (u.baseUnder) { pl.grave = pl.grave || []; pl.grave.push(u.baseUnder); }
  const card = { id:u.id, name:u.name, type:u.type, cost:u.cost, atk:u.atk, hp:u.hp, rarity:u.rarity, kw:u.kw, text:u.text || '', costOverride:0 };
  pl.hand = pl.hand || []; pl.hand.push(card);
  log('光速使徒擊殺回手：0 費回手，原地召喚 2/2 全息分身（送達完成、信使撤離，分身留守原格）');
  return { ok:true, card, clone };
}
// DC01-018 連攜：荷米斯施加【封緘】時，阿波羅立即免費追擊 1 次（每回合限 1 次，避免連鎖無限）
export function apolloCombo(pl, log = () => {}) {
  const apollo = pl.units.find(u => u.id === 'DC01-018' && u.awakened && u.curHp > 0);
  if (!apollo) return { ok:false, reason:'日冕裁決・太陽神阿波羅不在場' };
  if (apollo.comboUsedThisTurn) return { ok:false, reason:'連攜本回合已觸發' };
  apollo.comboUsedThisTurn = true;
  apollo.attacksLeft = (apollo.attacksLeft || 0) + 1;
  apollo.atkd = false; apollo.sick = false;
  log('連攜・日珥信標：荷米斯封緘落印，阿波羅免費追擊 1 次（日輪審判不待回合）');
  return { ok:true, unit:apollo };
}
// 荷米斯形態進場特效（協議覆寫附帶當回合進場特效；001 封緘觸發 018 連攜）
export function hermesEntryEffect(pl, foe, unit, log = () => {}) {
  if (!unit) return { ok:false };
  if (unit.id === 'DC01-001') {
    const t = [...(foe.hand || [])].sort((a,b) => (b.cost||0) - (a.cost||0))[0];
    if (t) { t.sealed = true; log('標準特派進場：封緘對手手牌費用最高的「' + t.name + '」（下回合費用 +2）'); apolloCombo(pl, log); }
    return { ok:true };
  }
  if (unit.id === 'DC01-003') {
    const back = foe.units.filter(u => (u.cost || 0) <= 2 && !u.awakened);
    foe.units = foe.units.filter(u => !back.includes(u));
    foe.deck = [...(foe.deck || []), ...back];
    (pl.hand || []).forEach(c => { if (/法術|指令/.test(String(c.type||''))) c.costOverride = Math.max(0, (c.costOverride ?? c.cost ?? 0) - 1); });
    log('耀金神官進場：敵方費用 ≤2 隨從 ' + back.length + ' 張洗回牌庫，我方手牌法術費用 -1');
    return { ok:true };
  }
  if (unit.id === 'DC01-004') {
    const spells = (foe.hand || []).filter(c => /法術|指令/.test(String(c.type||'')));
    const t = spells.sort((a,b) => (b.cost||0) - (a.cost||0))[0];
    if (t) { pl.hand = pl.hand || []; pl.hand.push({ ...t }); log('調查員進場：檢視對手手牌，複製法術「' + t.name + '」加入手牌'); }
    else log('調查員進場：檢視對手手牌（無法術可複製）');
    return { ok:true };
  }
  return { ok:true }; // 002 零度潛行：隱匿/繞牆為常駐關鍵字，無進場結算
}
