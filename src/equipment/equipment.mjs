// 裝備結算核心（武器／聖物／寶具／防具／神器；競技場 arena/index.html 內嵌同步版）
// 規則見 docs/EQUIPMENT.md。每單位五槽各 1 件：weapon／relic／treasure／armor／artifact（68 神器 2026-12-15 定版轉裝備）。
export const EQUIP_SLOTS = { '專屬武器': 'weapon', '專屬聖物': 'relic', '專屬寶具': 'treasure', '專屬防具': 'armor', '神器': 'artifact'};
export const SLOT_ZH = { weapon: '武器', relic: '聖物', treasure: '寶具', armor: '防具', artifact: '神器'};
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
let healAfter = hasEquip(unit, 'DC01-021') && equipList(unit).some(c => c.type === '神器') ? 2 : 0; // 神聖雙蛇杖：攻擊後治療生命最低友軍 2（2026-12-15 定版）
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
return { atk, ignoreArmor, skipTrap, splashDamage, splashIndices, debuffTarget, bastionOnKill, healAfter};
}
