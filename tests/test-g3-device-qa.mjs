// G3 真機 QA 三項修復迴歸測試（2026-12-18 DingJun 真機回饋）
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const loader = readFileSync(new URL('../arena/card-thumbs.js', import.meta.url), 'utf8');

// 1. 傷害方向區分：敵方受擊上方琥珀、我方受擊下方深紅，不再全場紅閃
assert.ok(arena.includes('.zone.foe.dmg-enemy'), '敵方受擊樣式（上方敵區）');
assert.ok(arena.includes('.zone.me.dmg-player'), '我方受擊樣式（下方我區）');
assert.ok(arena.includes('fxBastionDamage'), '主堡扣血方向偵測');
assert.ok(arena.includes("fxDamagePop('enemy',de)") && arena.includes("fxDamagePop('player',dp)"), '雙向傷害標籤');
assert.ok(arena.includes('敵方主堡 -') && arena.includes('我方主堡 -'), '方向標籤文字');
assert.ok(!arena.includes("ti>=0?'eunits':'battlefield'"), '攻擊主堡不再全場紅閃');

// 2. 回合字幕背景框
assert.ok(arena.includes('#turnbanner .turnbanner-box'), '回合字幕框樣式');
assert.ok(arena.includes('class="turnbanner-box"'), '回合字幕包框輸出');
assert.ok(arena.includes('background:rgba(8,10,26,.88)'), '字幕框深色背景與桌面區隔');

// 3. 劇情卡載入：分片到達重繪 AVG、失敗具名 fallback 不留空白
assert.ok(arena.includes("AVG&&typeof renderAvg==='function')renderAvg()"), '縮圖到達重繪劇情立繪');
assert.ok(arena.includes('thumbFail(c)'), '卡圖失敗 fallback');
assert.ok(arena.includes('卡圖暫缺'), 'fallback 具名佔位文字');
assert.ok(loader.includes('__thumbFailed'), '載入器失敗狀態查詢');
assert.ok(loader.includes('failed[shard]=true;notify()'), '分片失敗通知重繪');

console.log('test-g3-device-qa: 12 assertions PASS');
