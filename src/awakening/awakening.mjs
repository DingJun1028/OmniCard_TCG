// 覺醒打出／姿態切換結算（維度信使軌，競技場 v1）
// 正典依據：docs/MAIN-STORY.md「協議覆寫／覺醒（保留生命與裝備）」、覺醒區 4（不進主牌組）。
// 覺醒全 11 張（DC01 四張＋DC02–DC05／EG01／TK01／OM01；124 預組用，見 docs/COURIER124-DECKS.md）；非 DC01 覺醒為姿態切換結算，專屬進場效果待逐卡接上。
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
export function damageUnit(u, dmg) {
  const absorbed = Math.min(u.armor || 0, dmg);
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
export function applyAwakening(pl, foe, card, log = () => {}) {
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
  log('覺醒・姿態切換：' + base.name + ' → ' + card.name + '（保留已受傷害，生命 ' + unit.curHp + '/' + unit.hp + '）');
  return { ok:true, unit };
}
// DC01-008 協議覆寫：荷米斯覆寫為其餘三形態之一（競技場取下一形態輪替），保留生命與裝備欄位
export function protocolOverride(pl, poolById, log = () => {}) {
  const idx = pl.units.findIndex(u => HERMES_FORMS.includes(u.id) && !u.awakened);
  if (idx < 0) return { ok:false, reason:'場上沒有荷米斯形態' };
  const cur = pl.units[idx];
  const nextId = HERMES_FORMS[(HERMES_FORMS.indexOf(cur.id) + 1) % HERMES_FORMS.length];
  const form = poolById[nextId]; if (!form) return { ok:false, reason:'形態資料缺失 ' + nextId };
  const unit = postureSwitch(pl, idx, form);
  log('協議覆寫・四維同調：' + cur.name + ' → ' + form.name + '（保留生命 ' + unit.curHp + '/' + unit.hp + ' 與裝備欄位）');
  return { ok:true, unit };
}
