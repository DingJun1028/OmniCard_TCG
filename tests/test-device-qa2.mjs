// 真機 QA2 迴歸測試（2026-12-18 vm.esggo.co 截圖六項）
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const css = arena.slice(arena.indexOf('真機QA2'));
assert.ok(css.length > 500, 'QA2 層存在');
// 1 關卡頁/劇情彈窗不浮結束回合與精靈頭像
assert.ok(css.includes('body:not([data-view=battlefield]) #endturn'), '非戰場隱藏結束回合');
assert.ok(css.includes('body.panelopen #spiritBtn{display:none!important}'), '面板隱藏精靈頭像');
assert.ok(css.includes('body:has(#avgOverlay.open) #endturn'), '劇情彈窗隱藏結束回合');
// 2 劇情卡上下空白收斂
assert.ok(css.includes('#avgPortrait img{width:auto;height:auto'), '劇情卡圖自適應');
assert.ok(css.includes('max-height:32svh'), '劇情卡圖限高');
assert.ok(css.includes('#avgBox{max-height:calc(100svh'), '劇情框限高可捲');
// 3 敵單位徽章不遮陷阱、對手列不擁擠
assert.ok(css.includes('#eunits .badge,#punits .badge{bottom:2px'), '徽章收進卡內');
assert.ok(css.includes('#etraps,#ptraps{margin-top:8px'), '陷阱標籤留距');
assert.ok(css.includes('#ehandbacks{display:none}'), '對手手牌背隱藏省寬');
// 4 手牌文字不互遮
assert.ok(css.includes('#hand .card{margin-left:-14px}'), '手牌重疊收斂');
assert.ok(css.includes('#hand .cmeta,#hand .ctext{font-size:10px}'), '手牌字級收斂');
// 5 操作鈕列不截斷
assert.ok(css.includes('#attackrow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))'), '操作列四欄網格');
assert.ok(css.includes('#attackrow button{min-width:0'), '操作鈕可縮');
assert.ok(css.includes('#mytitle:empty{display:none}'), '空稱號不佔位');
// 6 荷米斯頭像不遮戰報
assert.ok(css.includes('#enemyfx,#sharebox{padding-right:72px}'), '戰報右側預留頭像');
assert.ok(css.includes('#spiritBtn{width:52px;height:52px}'), '頭像縮小');
console.log('test-device-qa2: 16 assertions PASS');
