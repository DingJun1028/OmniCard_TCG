// 陷阱完整觸發結算（同步 arena/index.html 內嵌版；docs/TRAPS.md）
// 取代舊簡化：攻擊時第一張陷阱固定對攻擊者 2 傷。
// 規則：陷阱只在自身觸發條件成立時觸發（找第一張符合者，非第一張）；
// 觸發後進墓地；DC01-002 在場時敵方陷阱不可觸發；昆古尼爾（NS01-002 裝備）無視陷阱中斷。
// 事件 event: {type:'attack'|'play'|'draw'|'allyDeath'|'move', attacker, card,
// targetType:'bastion'|'unit', attackIndexThisTurn, playedCountThisTurn,
// drawsThisTurn, dead, defenderUnitCount}
export const TRAP_IDS = ['DC01-041','DC01-010','DC01-016','DC01-022','DC01-031','DC01-035','DC01-036',
'DC02-006','DC03-007','DC04-006','EG01-010','EG01-016','NS01-016','TK01-011','TK01-012','OM01-012'];
const kw = c => Array.isArray(c && c.kw) ? c.kw.join('、') : String((c && c.kw) || '');
const isSpell = c => c &&!/隨從|首領|合體|單位|陷阱|環境|JunAiKey/.test(String(c.type || ''));
export function trapTriggers(trap, ev) {
if (!trap ||!ev) return false;
const a = ev.attacker || {}, c = ev.card || {};
switch (trap.id) {
case 'DC01-041': return ev.type === 'attack'; // 零度封閉網：對手攻擊時
case 'DC01-010': return ev.type === 'attack' && ev.targetType === 'bastion'; // 後排簡化為主堡
case 'DC01-016': return ev.type === 'attack' || (ev.type === 'play' && isSpell(c));
case 'DC01-022': return (ev.type === 'attack' && kw(a).includes('遠程')) || (ev.type === 'play' && isSpell(c));
case 'DC01-031': return ev.type === 'attack' && (ev.attackIndexThisTurn || 1) >= 2;
case 'DC01-035': return ev.type === 'play' && /隨從|首領|單位/.test(String(c.type || '')) && /速攻/.test(kw(c));
case 'DC01-036': return ev.type === 'play' && isSpell(c) && (c.cost || 0) >= 4;
case 'DC02-006': return ev.type === 'move'; // arena 尚無移動事件，引擎就緒待接
case 'DC03-007': return ev.type === 'attack' &&!!a.submerged; // 淹沒狀態待接
case 'DC04-006': return ev.type === 'play' && (ev.playedCountThisTurn || 0) >= 3;
case 'EG01-010': return ev.type === 'attack' && ev.targetType === 'bastion';
case 'EG01-016': return ev.type === 'attack' && ev.targetType === 'unit' && (ev.defenderUnitCount || 0) >= 2;
case 'NS01-016': return ev.type === 'allyDeath';
case 'TK01-011': return ev.type === 'attack' && ev.targetType === 'unit';
case 'TK01-012': return ev.type === 'draw' && (ev.drawsThisTurn || 0) >= 2;
case 'OM01-012': return ev.type === 'play' && isSpell(c) && /全場|清場/.test(String(c.text || ''));
default: return false;
}
}
// 回傳效果描述，由 arena 套用（取消攻擊／傷害修正／召喚／凍結等）
export function trapEffect(trap) {
switch (trap.id) {
case 'DC01-041': return { cancelAttack: true, freezeAttacker: 1};
case 'DC01-010': return { cancelAttack: true, summon: { id: 'TOKEN-DECOY', name: '全息誘餌', type: '隨從', cost: 0, atk: 0, hp: 2, kw: '', text: '陷阱召喚的誘餌。'}};
case 'DC01-016': return { halveAndReflect: true};
case 'DC01-022': return { cancelAttack: true, cancelCard: true, atkDebuffAllAttackerSide: -2};
case 'DC01-031': return { cancelAttack: true, destroyAttacker: true, summon: { id: 'TOKEN-WRAITH', name: '冥河怨靈', type: '隨從', cost: 0, atk: 3, hp: 3, kw: '—', text: '陷阱召喚的怨靈。'}};
case 'DC01-035': return { sleepPlayed: true, permAtkPlayed: -1};
case 'DC01-036': return { cancelCard: true, shuffleCardToDeck: true, bastionDamage: 3};
case 'DC02-006': return { damageAttacker: 3, freezeAttacker: 0, cannotAttackThisTurn: true};
case 'DC03-007': return { cancelAttack: true, exileAttacker: 1};
case 'DC04-006': return { damageAllAttackerSide: 2, cpuZeroAttackerSide: true};
case 'EG01-010': return { freezeAttacker: 1, starlight: 1};
case 'EG01-016': return { redirectToOtherUnit: true, starlight: 1};
case 'NS01-016': return { summonFromDeckLowerCost: true};
case 'TK01-011': return { counterBuff: 2};
case 'TK01-012': return { handLockAttackerSide: true};
case 'OM01-012': return { cancelCard: true, bastionDamage: 3};
default: return {};
}
}
export function findTrap(traps, ev) {
const i = (traps || []).findIndex(t => trapTriggers(t, ev));
return i < 0? null: { index: i, trap: traps[i], effect: trapEffect(traps[i])};
}
