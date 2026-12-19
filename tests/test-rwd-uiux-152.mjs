// RWD UI/UX 152（2026-12-19 真機截圖：主堡列/環境/手牌提示重疊、結束回合裁切）
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const h = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const css = h.slice(h.indexOf('RWD-UIUX152'));
assert.ok(css.length > 500, '152 layer exists');
// itch iframe 可能以 >767px 寬呈現，斷點放寬至 900px
assert.ok(css.includes('@media(max-width:900px)'), 'breakpoint covers iframe');
// 主堡列換行不重疊、CPU 菱形列隱藏（chip 已顯示數值）
assert.ok(css.includes('#battlefield .zone h2{flex-wrap:wrap'), 'bastion row wraps');
assert.ok(css.includes('#cpupips{display:none}'), 'cpu pips hidden');
// 環境/手牌標題獨立成行
assert.ok(css.includes('#envzone h2,#handzone h2{display:block!important'), 'labels own row');
// 手牌不負邊距重疊、流體寬高、scroll-snap
assert.ok(css.includes('flex:0 0 clamp(96px,27vw,118px)!important'), 'hand fluid width');
assert.ok(css.includes('scroll-snap-type:x mandatory'), 'hand snap');
// 攻擊列觸控目標與字級流體、不截字
assert.ok(css.includes('#attackrow button{min-height:44px'), 'touch target');
assert.ok(css.includes('white-space:normal;line-height:1.25'), 'no truncation');
// 結束回合/攻擊/精靈 dock 安全區內、不裁切，戰場預留底部空間
assert.ok(css.includes('bottom:calc(var(--nav-h) + var(--safe-b) + 10px)'), 'endturn dock');
assert.ok(css.includes('padding:4px 8px 92px'), 'dock reserve');
assert.ok(!h.includes('犧牲'), 'canon 奉獻');
console.log('test-rwd-uiux-152: 11 assertions PASS');
