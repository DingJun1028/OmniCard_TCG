import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { STARLIGHT_CANDIDATES, STARLIGHT_SOURCES, simulateStarlight, valuePerStar, boatValuePerStar } from '../src/engine/starlight-sim.mjs';
import { STARLIGHT_COST, spendStarlight } from '../src/traps/traps.mjs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// 現行建議值不變（未定版）
ok(STARLIGHT_COST === 3, 'cost 3 current');
const pl = { starlight: 5 }; const r = spendStarlight(pl);
ok(r.draw === 1 && r.bastionShield === 2 && pl.starlight === 2, 'spend unchanged');
// 候選齊全且標未定版
ok(STARLIGHT_CANDIDATES.length === 5 && STARLIGHT_CANDIDATES.every((c) => c.status.startsWith('candidate')), 'candidates');
ok(STARLIGHT_CANDIDATES.some((c) => c.id === 'cost3-draw1-shield2' && c.status === 'candidate-current'), 'current candidate');
ok(STARLIGHT_SOURCES.map((s) => s.id).join() === 'EG01-010,EG01-016,OM01-003', 'sources');
ok(STARLIGHT_SOURCES.every((s) => s.story.includes('星輝') || s.story.includes('日光')), 'story fusion');
// 可重現＋方向性：成本越高達成率越低；價值/點排序合理
const a = simulateStarlight({ games: 4000 }), b = simulateStarlight({ games: 4000 });
assert.deepEqual(a, b); n++;
const by = Object.fromEntries(a.candidates.map((c) => [c.id, c]));
ok(by['cost2-draw1'].reachRate > by['cost3-draw1-shield2'].reachRate, 'reach 2>3');
ok(by['cost3-draw1-shield2'].reachRate > by['cost4-draw1-shield2'].reachRate, 'reach 3>4');
ok(a.avgStars > 0.5 && a.avgStars < 3, 'avg stars sane');
ok(valuePerStar(by['cost3-draw1-shield2']) > valuePerStar(by['cost3-draw1']), 'shield adds value');
ok(boatValuePerStar() === 1, 'boat per star');
ok(a.verdict.includes('未定版') && a.story.includes('等 DingJun 裁決'), 'not final');
// docs 同步且明示未定版
const doc = readFileSync(new URL('../docs/STARLIGHT-SIM.md', import.meta.url), 'utf8');
ok(doc.includes('未定版') && doc.includes('3=抽1+盾+2') && doc.includes('太陽神之舟'), 'docs');
console.log(`test-starlight-sim PASS (${n} assertions)`);
