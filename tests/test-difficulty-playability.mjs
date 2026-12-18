// 難易度與可玩性（2026-12-18）：普通=正典不變，簡單/困難為難度修正
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const a = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// 選擇器與持久化
ok(a.includes('id="diffbar"'), '首頁難易度選擇器');
for (const k of ['easy', 'normal', 'hard']) ok(a.includes(`data-diff="${k}"`), '選項 ' + k);
ok(a.includes("omnicard.difficulty.v1"), '難易度本機持久化');
ok(a.includes('aria-pressed'), '選中狀態無障礙標示');
// 普通=正典
ok(a.includes("normal:{zh:'普通'"), '普通存在');
ok(a.includes('eHp:0,aiCap:10'), '普通主堡/AI 不修正');
ok(a.includes('drop:3'), '普通勝利掉落 3 選 1 正典');
// 簡單/困難修正
ok(a.includes('eHp:-5,aiCap:2'), '簡單敵主堡-5 AI 至多出2張');
ok(a.includes('eHp:5'), '困難敵主堡+5');
ok(a.includes("aiPick:'high'"), '困難 AI 優先高費');
ok(a.includes("aiPick:'low'"), '簡單 AI 先出低費');
ok(a.includes('drop:2') && a.includes('drop:4'), '掉落 簡單2/困難4');
ok(a.includes("G.diff!=='easy'&&secretCond"), '簡單 AI 不打奧義');
ok(a.includes('Math.max(10,G.e.hp+DIFFS[G.diff].eHp)'), '主堡修正有下限');
ok(a.includes('s.enemyHp+diffCfg().eHp'), '關卡主堡隨難易度');
ok(a.includes('cfg.enemyHp+diffCfg().eHp'), '每日挑戰主堡隨難易度');
ok(a.includes('guard++<diffCfg().aiCap'), 'AI 出牌上限生效');
// 可玩性提示與節奏
ok(a.includes('id="playhint"'), '下一步提示列');
ok(a.includes('function playHint()'), '提示邏輯');
ok(a.includes('確認調度'), '起手引導提示');
ok(a.includes("et.classList.toggle('pulse',done)"), '無事可做時結束回合脈衝');
ok(a.includes('ENEMY_FX.speed=DIFFS[G.diff].fx'), '演出節奏隨難易度');
ok(a.includes('fx:800') && a.includes('fx:350'), '簡單慢/困難快');
console.log(`test-difficulty-playability: ${n} assertions PASS`);
