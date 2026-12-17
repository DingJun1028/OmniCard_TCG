// RWD 最佳實踐迴歸測試（2026-12-18 真機截圖驅動）
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const css = arena.slice(arena.indexOf('RWD最佳實踐2026-12-18'));
assert.ok(css.length > 500, 'RWD 層存在');

// 流體尺寸 token（dvh 分級，非固定 px）
for (const t of ['--hand-h:clamp(', '--unit-w:clamp(', '--endturn-size:clamp(', '21dvh'])
  assert.ok(css.includes(t), '流體 token ' + t);

// 單屏戰場：dvh 扣頂欄/選單/安全區，手牌與攻擊列保留區
assert.ok(css.includes('height:calc(100dvh - var(--topbar-h) - var(--nav-h) - var(--safe-b)'), '單屏高度公式');
assert.ok(css.includes('body.home-on #battlefield'), '首頁列高度扣除');
assert.ok(css.includes('#handzone{flex:0 0 auto}'), '手牌區不被壓縮');

// 固定元素不遮手牌/選單、安全區四邊
assert.ok(css.includes('padding:16px calc(var(--endturn-size) + 16px)'), '手牌右側預留結束回合');
assert.ok(css.includes('right:max(10px,var(--safe-r))'), '結束回合安全區');
assert.ok(css.includes('--safe-l:env(safe-area-inset-left'), '左安全區 token');
assert.ok(css.includes('bottom:calc(var(--nav-h) + var(--safe-b) + var(--hand-h)'), '結束回合高於手牌+選單');

// 觸控目標 ≥44px
for (const s of ['#attackrow button,#bdeck button{min-height:44px}', '#toastclose{min-height:44px'])
  assert.ok(css.includes(s), '觸控目標 ' + s);
assert.ok(css.includes('touch-action:manipulation'), '防雙擊縮放延遲');

// 標籤不溢出、字幕框限寬、手牌一行提示保留
assert.ok(css.includes('#etraps,#ptraps,#env{white-space:nowrap'), '陷阱標籤單行');
assert.ok(css.includes('#turnbanner .turnbanner-box{max-width:92vw'), '字幕框限寬');
assert.ok(arena.includes('手牌（點選打出・選單位點敵方攻擊）'), '手牌一行提示');

// 高度/寬度分級
for (const q of ['max-height:700px', 'min-height:900px', 'max-width:360px', 'min-width:431px', 'orientation:landscape'])
  assert.ok(css.includes(q), '分級 ' + q);

// 既有最佳實踐不回歸：viewport-fit、安全區、減少動態、結束回合 body 層
assert.ok(arena.includes('viewport-fit=cover'), 'viewport-fit');
assert.ok(arena.includes('prefers-reduced-motion:reduce'), '減少動態');
assert.ok(arena.includes('</div><button id="endturn"'), '結束回合不在 topbar 內');

console.log('test-rwd-best-practice: 23 assertions PASS');
