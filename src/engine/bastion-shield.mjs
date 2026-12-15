// 主堡護盾核心（競技場 arena/index.html 內嵌同步版；規則見 docs/BASTION-SHIELD.md）
// 2026-12-15 定版：護盾可疊加、跨回合保留、不設上限；普通傷害先扣護盾，溢出扣生命。
// 真實傷害與「失去生命」無視護盾，直接扣生命。回復只回生命（上限模式生命），不轉護盾。
export function gainShield(player, amount) {
  const gain = Math.max(0, amount || 0);
  player.shield = (player.shield || 0) + gain;
  return player.shield;
}

// 回傳 { absorbed, hpDamage, shield, hp }：absorbed=護盾吸收量，hpDamage=實際扣生命量。
export function damageBastion(player, amount, { trueDamage = false } = {}) {
  const dmg = Math.max(0, amount || 0);
  const absorbed = trueDamage ? 0 : Math.min(player.shield || 0, dmg);
  player.shield = (player.shield || 0) - absorbed;
  const hpDamage = dmg - absorbed;
  player.hp -= hpDamage;
  return { absorbed, hpDamage, shield: player.shield, hp: player.hp };
}

// 失去生命（非傷害）：無視護盾。
export const loseBastionLife = (player, amount) => damageBastion(player, amount, { trueDamage: true });
