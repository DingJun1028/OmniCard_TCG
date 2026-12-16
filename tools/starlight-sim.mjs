#!/usr/bin/env node
// 星輝兌換模擬 CLI：node tools/starlight-sim.mjs [--games N] [--seed S] [--json]
import { simulateStarlight, STARLIGHT_SOURCES } from '../src/engine/starlight-sim.mjs';
const args = process.argv.slice(2);
const num = (k, d) => { const i = args.indexOf(k); return i >= 0 ? Number(args[i + 1]) : d; };
const r = simulateStarlight({ games: num('--games', 20000), seed: num('--seed', 20261216) });
if (args.includes('--json')) { console.log(JSON.stringify(r, null, 2)); process.exit(0); }
console.log(`星輝兌換模擬（種子 ${r.seed}，${r.games} 局，候選率未定版）`);
console.log(`平均星輝/局 ${r.avgStars}｜零星輝 ${r.zeroRate}%｜太陽神之舟囤積價值/點 ${r.boatValuePerStar}`);
for (const s of STARLIGHT_SOURCES) console.log(`來源 ${s.id} ${s.name} +${s.gain}：${s.story}`);
for (const c of r.candidates)
  console.log(`${c.label}：達成率 ${c.reachRate}%｜兌換/局 ${c.exchangesPerGame}｜價值/點 ${c.valuePerStar}`);
console.log(r.verdict);
console.log(r.story);
