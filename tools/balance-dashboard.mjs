#!/usr/bin/env node
// Standard 平衡儀表板 CLI：node tools/balance-dashboard.mjs [--games 1000] [--seed 20261216] [--json]
import { COURIER124_POOL } from '../src/pools/courier124.mjs';
import { COURIER124_DECKS } from '../src/decks/courier124-decks.mjs';
import { simulateBalance } from '../src/engine/balance-sim.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? Number(args[i + 1]) : dflt; };
const byId = new Map(COURIER124_POOL.map((c) => [c.id, c]));
const decks = COURIER124_DECKS.map((d) => ({
  id: d.id, name: d.name,
  cards: Object.entries(d.main).flatMap(([id, n]) => Array(n).fill(byId.get(id))),
}));
const r = simulateBalance({ decks, gamesPerPair: opt('--games', 1000), seed: opt('--seed', 20261216) });
if (args.includes('--json')) { console.log(JSON.stringify(r, null, 2)); process.exit(0); }
console.log(`# Standard 平衡儀表板（種子 ${r.seed}，每配對 ${r.gamesPerPair} 局，總 ${r.games} 局）`);
console.log(`先手勝率 ${r.firstWinRate}%（目標 48–52%）｜平均回合 ${r.avgTurns}｜磚手率 ${r.brickRate}%｜和局 ${r.drawRate}%｜空抽敗 ${r.fatigueRate}%｜逾時 ${r.timeoutRate}%`);
console.log('\n| 牌組 | 勝率(先+後) | 磚手率 |');
console.log('|---|---|---|');
for (const d of r.decks) console.log(`| ${d.name} (${d.id}) | ${d.winRate}% | ${d.brickRate}% |`);
console.log('\n| 先手 \\ 後手 | ' + decks.map((d) => d.id).join(' | ') + ' |');
console.log('|---|' + decks.map(() => '---').join('|') + '|');
for (const a of decks) {
  const row = decks.map((b) => r.matchups.find((m) => m.first === a.id && m.second === b.id).firstWinRate + '%');
  console.log(`| ${a.id} | ${row.join(' | ')} |`);
}
console.log('\n補償變體（同種子，每配對 ' + Math.min(500, r.gamesPerPair) + ' 局）：');
for (const v of [{label:'現行（後手抽1）',secondShield:0,secondExtraDraw:0},{label:'後手護盾+2',secondShield:2,secondExtraDraw:0},{label:'後手護盾+5',secondShield:5,secondExtraDraw:0},{label:'後手再抽1',secondShield:0,secondExtraDraw:1}]) {
  const vr = simulateBalance({ decks, gamesPerPair: Math.min(500, r.gamesPerPair), seed: r.seed, secondShield: v.secondShield, secondExtraDraw: v.secondExtraDraw });
  console.log(`- ${v.label}：先手勝率 ${vr.firstWinRate}%｜平均回合 ${vr.avgTurns}`);
}
console.log('\n校準建議（不改數值）：');
for (const s of r.suggestions) console.log('- ' + s);
