// 真機 QA3（2026-12-18 itch.io 戰場截斷 + 劇情框上緣截斷）
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const css = arena.slice(arena.indexOf('真機QA3'));
assert.ok(css.length > 500, 'QA3 層存在');
// 敵/我單位卡總高收斂、靠上排列不上下溢出截斷
assert.ok(css.includes('--unit-img-h:clamp(36px,6dvh,56px)'), '單位圖限高');
assert.ok(css.includes('#eunits,#punits{align-content:flex-start;overflow:hidden'), '單位靠上不溢出');
assert.ok(css.includes('#battlefield .hp{width:34px;height:34px'), '主堡列收斂');
// 環境列單行、不與單位重疊
assert.ok(css.includes('#envzone{margin:0 4px;padding:2px 8px}'), '環境列收斂');
assert.ok(css.includes('#envzone h2,#handzone h2{display:none}'), '重複標題省高');
// 手牌不扇形旋轉、可橫捲、左右預留固定圓鈕
assert.ok(css.includes('#hand{justify-content:flex-start;overflow-x:auto'), '手牌橫捲');
assert.ok(css.includes('padding:8px calc(var(--endturn-size) + 14px) 2px 66px'), '手牌預留圓鈕');
assert.ok(css.includes('#hand .card{transform:none'), '手牌不旋轉截斷');
// 戰報限高不推擠戰場
assert.ok(css.includes('#enemyfx,#sharebox{max-height:72px;overflow-y:auto'), '戰報限高可捲');
// 劇情框上緣不截斷：靠上安全區 + 框頭 sticky + 短屏卡圖限高
assert.ok(css.includes('#avgOverlay{align-items:flex-start;padding-top:calc(10px + var(--safe-t))'), '劇情靠上安全區');
assert.ok(css.includes('#avgFrameHead{position:sticky;top:0'), '劇情框頭不截斷');
assert.ok(css.includes('#avgPortrait img{max-height:24dvh}'), '短屏劇情圖限高');
assert.ok(css.includes('.stageframe{scroll-margin-top:12px}'), '關卡框捲動留距');
assert.ok(css.includes('#avgBox{padding:0}'), '劇情框邊距齊平');
assert.ok(css.includes('#avgPortrait{padding:0;margin:0'), '卡圖框上下空白修掉');
assert.ok(css.includes('#avgPortrait img{display:block;margin:0 auto;border:0'), '卡圖齊平無空白邊');
assert.ok(css.includes('#avgText{margin:0;border-radius:0 0 16px 16px}'), '對話框下緣齊平');
console.log('test-device-qa3: 17 assertions PASS');
