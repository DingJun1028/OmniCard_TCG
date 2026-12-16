/* 專家#8 收藏／經濟透明：鎖定成就條件、重複卡轉碎片、保底進度、星級獎勵上限 UI 明示。
   數值單一真相在 src/rpg/rpg.mjs，arena 顯示須同步；不改任何經濟數值。 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { SHARD_VALUE, CRAFT_COST, GACHA_RATES, PITY_PACKS, RECYCLE_MULTIPLIER, EXCHANGE_DUPES, STAR_REWARD_CAP, DAILY_REWARD_CAP, recycleDuplicate } from '../src/rpg/rpg.mjs';
import { STAR_SHARDS, CAMPAIGN_STAGES } from '../src/campaign/campaign.mjs';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

// 上限數學：34 關 × 3★ = 102★；102×20=2,040 碎片；每關首次 3★ 1 包 = 34 包
ok(CAMPAIGN_STAGES.length === 34, '34 stages');
ok(STAR_REWARD_CAP.stars === CAMPAIGN_STAGES.length * 3, 'star cap 102');
ok(STAR_REWARD_CAP.shards === STAR_REWARD_CAP.stars * STAR_SHARDS, 'shard cap 2040');
ok(STAR_REWARD_CAP.packs === CAMPAIGN_STAGES.length, 'pack cap 34');
ok(DAILY_REWARD_CAP.shardsPerDay === 30 && DAILY_REWARD_CAP.packPerStreakDays === 7, 'daily cap');
ok(PITY_PACKS === 10 && EXCHANGE_DUPES === 3 && RECYCLE_MULTIPLIER === 1.5, 'pity/exchange/recycle constants');
ok(Object.values(GACHA_RATES).reduce((a, b) => a + b, 0) === 100, 'rates sum 100');
for (const r of Object.keys(GACHA_RATES)) ok(SHARD_VALUE[r] > 0 && CRAFT_COST[r] === SHARD_VALUE[r] * 8, `shard/craft ${r}`);
// 回收實算 = SHARD_VALUE × 1.5
const st = { shards: 0 }; const owned = { A: { copies: 2 } };
ok(recycleDuplicate(st, { id: 'A', rarity: 'rare' }, owned).shards === Math.round(SHARD_VALUE.rare * 1.5), 'recycle math');

const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
// 鎖定成就顯示條件與進度（擁有/收藏分/滿冊）
for (const m of ['needText', "tr('擁有 '+d.owned+'/'+need.owned", "tr('收藏分 '+d.score+'/'+need.score", "tr('滿冊 '+d.owned+'/'+CODEX.length"])
  ok(arena.includes(m), `locked condition UI: ${m}`);
// 經濟透明面板：換算表、集換、保底進度、獎勵上限（中英）
for (const m of ['economyinfo', '經濟透明', 'Economy Transparency', '保底進度', 'Pity progress',
  '星級獎勵上限：碎片 2,040＋卡包 34', 'Star reward cap: 2,040 shards + 34 packs',
  '每日挑戰每日上限 30 碎片', '3 張同稀有度重複→1 張同稀有度未擁有',
  '收藏獎勵僅外觀／稱號／便利，不影響勝負'])
  ok(arena.includes(m), `economy UI: ${m}`);
// arena 數值與 src 同步
ok(arena.includes('const SHARD_VALUE={common:5,uncommon:10,rare:20,epic:40,legendary:80,mythic:120,cosmic:200}'), 'arena shard sync');
ok(arena.includes('const CRAFT_COST={common:40,uncommon:80,rare:160,epic:320,legendary:640,mythic:960,cosmic:1600}'), 'arena craft sync');
ok(!arena.includes('犧牲'), 'canon 奉獻 not 犧牲');
console.log(`test-economy-transparency ok: ${n} assertions`);
