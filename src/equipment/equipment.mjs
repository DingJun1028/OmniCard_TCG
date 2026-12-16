// 裝備結算核心（武器／聖物／寶具／防具／神器；競技場 arena/index.html 內嵌同步版）
// 規則見 docs/EQUIPMENT.md。每單位五槽各 1 件：weapon／relic／treasure／armor／artifact（68 神器 2026-12-15 定版轉裝備）。
export const EQUIP_SLOTS = { '專屬武器': 'weapon', '專屬聖物': 'relic', '專屬寶具': 'treasure', '專屬防具': 'armor', '神器': 'artifact'};
export const SLOT_ZH = { weapon: '武器', relic: '聖物', treasure: '寶具', armor: '防具', artifact: '神器'};
// 神聖雙蛇杖治療量定版（PB：2費帶4.4–5.0；身體+2/+1=2.9，技能權重1.6，合計4.5達額度；治療2錨點≈1.0、需宿主攻擊後觸發）
export const CADUCEUS_HEAL = 2;
export const isEquipment = c =>!!c && c.type in EQUIP_SLOTS;
export const equipSlot = c => (c && EQUIP_SLOTS[c.type]) || null;
// 修正值來源：專屬池 atkMod/hpMod；DC01 池以 atk/hp 保存修正值；缺欄視為 0。
export const equipMods = c => ({ atk: c?.atkMod?? c?.atk?? 0, hp: c?.hpMod?? c?.hp?? 0});
export const emptyEquipment = () => ({ weapon: null, relic: null, treasure: null, armor: null, artifact: null});
export const equipList = u => Object.values(u?.equipment || {}).filter(Boolean);
export const equipAtkBonus = u => equipList(u).reduce((s, c) => s + equipMods(c).atk, 0);
export const equipHpBonus = u => equipList(u).reduce((s, c) => s + equipMods(c).hp, 0);
export const effAtkOf = u => u.atk + (u.tempAtk || 0) + equipAtkBonus(u);
export const effMaxHpOf = u => u.hp + equipHpBonus(u);
export const hasEquip = (u, id) => equipList(u).some(c => c.id === id);

export function canEquip(unit, card) {
if (!isEquipment(card)) return { ok: false, reason: '非裝備卡'};
if (!unit) return { ok: false, reason: '場上沒有可裝備的友方單位'};
if (unit.type === 'JunAiKey') return { ok: false, reason: 'JunAiKey 不可裝備（忠誠度非生命）'};
if (!(unit.type === '單位' || String(unit.type).includes('隨從') || String(unit.type).includes('首領')))
return { ok: false, reason: '只能裝備於友方單位'};
return { ok: true, reason: ''};
}

// 裝上（同槽舊裝備回傳 replaced，呼叫端送墓地）。生命同步增減，卸裝 HP 至少 1、不因卸裝死亡（2026-12-15 定版）。
export function applyEquipment(unit, card) {
const chk = canEquip(unit, card);
if (!chk.ok) return chk;
unit.equipment = unit.equipment || emptyEquipment();
const slot = equipSlot(card), replaced = unit.equipment[slot] || null;
if (replaced?.id === 'DC01-013') unit.armor = Math.max(0, (unit.armor || 0) - 3); // 埃癸斯神盾護甲回收
unit.curHp = Math.max(1, (unit.curHp?? unit.hp) - (replaced? equipMods(replaced).hp: 0) + equipMods(card).hp);
unit.equipment[slot] = card;
if (card.id === 'DC01-013') unit.armor = (unit.armor || 0) + 3; // 簡化：進場護甲 +3
return { ok: true, slot, replaced, mods: equipMods(card),
 bastionShield: (card.type === '神器' && card.id === 'DC01-014')? 4: 0}; // 證據金庫：裝上時主堡獲得 4 點護盾（docs/BASTION-SHIELD.md）
}

// 卸裝：扣除生命修正後 HP 至少 1（2026-12-15 定版）。
export function removeEquipment(unit, slot) {
const old = unit?.equipment?.[slot] || null;
if (!old) return null;
if (old.id === 'DC01-013') unit.armor = Math.max(0, (unit.armor || 0) - 3);
unit.curHp = Math.max(1, (unit.curHp?? unit.hp) - equipMods(old).hp);
unit.equipment[slot] = null;
return old;
}

// 單位陣亡：回收全部裝備（呼叫端送墓地），並回報離場觸發。
export function collectEquipment(unit) {
const cards = equipList(unit);
if (unit) unit.equipment = emptyEquipment();
return { cards, deathDraw: cards.some(c => c.id === 'DC01-006')? 2: 0,
deathShield: cards.some(c => c.id === 'DC01-006')? 3: 0, // 機密公事包：離場主堡獲得 3 點護盾
 deathSummon: cards.some(c => c.type === '神器' && c.id === 'DC01-022')}; // 封印公事包：持有者陣亡特召（type 守衛防 DC01 編號跨池碰撞）
}

// 攻擊觸發（競技場簡化，見 docs/EQUIPMENT.md 表）：
// target=null 表示攻擊主堡；foeUnits/targetIndex 供濺射相鄰格計算。
export function attackModifiers(unit, target, foeUnits = [], targetIndex = -1, equalUnits = false) {
let atk = effAtkOf(unit), ignoreArmor = false, skipTrap = false;
let healAfter = hasEquip(unit, 'DC01-021') && equipList(unit).some(c => c.type === '神器') ? CADUCEUS_HEAL : 0; // 神聖雙蛇杖：攻擊後治療生命最低友軍 2（2026-12-15 定版）
let splashDamage = 0, splashIndices = [], debuffTarget = 0, bastionOnKill = 0;
if (hasEquip(unit, 'DC02-003') && target && ((target.armor || 0) > 0 || String(target.kw || '').includes('嘲諷'))) {
atk *= 2; ignoreArmor = true; // 破城動能長矛
}
if (hasEquip(unit, 'DC01-007') || hasEquip(unit, 'TK01-004')) ignoreArmor = true; // 刺針手杖／天叢雲劍
if (hasEquip(unit, 'EG01-014') && equalUnits) ignoreArmor = true; // 冥界權杖
if (hasEquip(unit, 'NS01-002')) { skipTrap = true; bastionOnKill = 3;} // 昆古尼爾
if (target && targetIndex >= 0 && (hasEquip(unit, 'DC03-003') || hasEquip(unit, 'DC04-003'))) {
splashDamage = 2; // 海神三叉戟／雷霆權杖：相鄰格（競技場無前後排，簡化）
splashIndices = [targetIndex - 1, targetIndex + 1].filter(i => i >= 0 && i < foeUnits.length);
}
if (target && hasEquip(unit, 'DC01-027')) debuffTarget = -2; // 冥河雙叉戟
return { atk, ignoreArmor, skipTrap, splashDamage, splashIndices, debuffTarget, bastionOnKill, healAfter,
 triggers: [...passiveTriggerQueue(unit, 'beforeAttack'), ...passiveTriggerQueue(unit, 'onHit'),
  ...passiveTriggerQueue(unit, 'onKill'), ...passiveTriggerQueue(unit, 'afterAttack')]};
}

// 裝備被動觸發順序（2026-12-16 定版，依卡面敘述融合劇情）：
// 同一事件多件裝備同時觸發時，依「事件階段 → 槽位序 → 卡號」deterministic 結算，
// 不依裝上先後，避免同局面不同結果。劇情意象：武器先開鋒、聖物定錨、寶具顯靈、
// 防具承傷、神器收尾——信使的裝備如儀式依序點亮。
export const SLOT_ORDER = ['weapon', 'relic', 'treasure', 'armor', 'artifact'];
export const PASSIVE_PHASES = {
  equip: 10,          // 裝上：護甲/主堡護盾
  beforeAttack: 20,   // 攻擊宣告：倍擊/無視護甲/必中
  onHit: 30,          // 命中：濺射/汲取
  onKill: 40,         // 擊殺：主堡真傷
  afterAttack: 50,    // 攻擊後：治療
  onDeath: 60,        // 陣亡：抽牌/護盾/特召
};
const PASSIVE_DEFS = [
  { id: 'DC01-013', phase: 'equip', effect: 'armor+3', story: '埃癸斯神盾展開全息壁壘' },
  { id: 'DC01-014', phase: 'equip', effect: 'bastionShield+4', story: '證據金庫封緘主堡，護盾升起', artifactOnly: true },
  { id: 'DC02-003', phase: 'beforeAttack', effect: 'doubleVsArmorTaunt', story: '破城動能長矛蓄滿動能，破甲倍擊' },
  { id: 'DC01-007', phase: 'beforeAttack', effect: 'ignoreArmor', story: '純銀羽翼刺針手杖穿透護甲' },
  { id: 'TK01-004', phase: 'beforeAttack', effect: 'ignoreArmor', story: '天叢雲劍劍氣拔刀，無視護甲' },
  { id: 'EG01-014', phase: 'beforeAttack', effect: 'ignoreArmorIfEqual', story: '冥界權杖秤量雙方，齊平則穿甲' },
  { id: 'NS01-002', phase: 'beforeAttack', effect: 'skipTrap', story: '昆古尼爾必中貫穿，無視陷阱中斷' },
  { id: 'DC03-003', phase: 'onHit', effect: 'splash2', story: '海神三叉戟掀起淹沒，濺射相鄰格' },
  { id: 'DC04-003', phase: 'onHit', effect: 'splash2', story: '雷霆權杖連鎖電弧躍向相鄰格' },
  { id: 'DC01-027', phase: 'onHit', effect: 'debuffTarget-2', story: '冥河雙叉戟汲取魂能，目標攻擊 -2' },
  { id: 'NS01-002', phase: 'onKill', effect: 'bastionTrue3', story: '昆古尼爾擊殺貫穿至敵方主堡' },
  { id: 'DC01-021', phase: 'afterAttack', effect: 'healLowest2', story: '神聖雙蛇杖回春，治療生命最低友軍 2', artifactOnly: true },
  { id: 'DC01-006', phase: 'onDeath', effect: 'deathDraw2Shield3', story: '機密公事包開啟：抽 2 張，主堡護盾 +3' },
  { id: 'DC01-022', phase: 'onDeath', effect: 'deathSummon', story: '封印公事包解封，特召手牌最強單位', artifactOnly: true },
];
// 回傳該單位在指定事件的被動觸發佇列（已排序）；event 省略＝全部階段。
export function passiveTriggerQueue(unit, event = null) {
  const held = equipList(unit);
  return PASSIVE_DEFS
    .filter(d => (!event || d.phase === event))
    .flatMap(d => held.filter(c => c.id === d.id && (!d.artifactOnly || c.type === '神器'))
      .map(c => ({ cardId: c.id, name: c.name, slot: equipSlot(c), phase: d.phase,
        phaseOrder: PASSIVE_PHASES[d.phase], effect: d.effect, story: d.story })))
    .sort((a, b) => a.phaseOrder - b.phaseOrder
      || SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot)
      || a.cardId.localeCompare(b.cardId));
}
