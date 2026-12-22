import assert from 'node:assert';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
const qa2=html.indexOf('QA2 2026-12-15');
ok(qa2>html.indexOf('min-height:60vh'),'QA2 overrides earlier log height');
const css=html.slice(qa2,html.indexOf('</style>',qa2));
// 面板空白收斂
ok(css.includes('.panel{inset:0 0 auto 0;max-height:calc(100svh - 56px)'),'panel shrinks to content');
ok(css.includes('#log{min-height:160px;max-height:46svh}'),'log height converged');
ok(css.includes('#battlefield{display:flex;flex-direction:column;min-height:calc(100svh - 132px)}'),'battlefield fills viewport');
ok(css.includes('#hand:empty::after'),'empty hand hint');
ok(css.includes('#eunits:empty::after'),'empty unit zone hint');
// 收藏下拉對比
ok(css.includes('select:disabled{background:#24304f;color:#dbe4ff;opacity:1;-webkit-text-fill-color:#dbe4ff'),'disabled select readable');
ok(html.includes('id="secretselect" disabled')&&html.includes('id="collfilter" disabled'),'collection selects present');
// 斷行
ok(css.includes('#panel-campaign .zone>button{display:block'),'campaign button own line');
ok(css.includes('#campinfo{display:block'),'campaign info own line');
ok(css.includes('overflow-wrap:anywhere'),'long text wraps');
// 呈現層而已：關鍵 ID 與模式腳本保留
for(const id of ['panel-campaign','panel-arts','panel-collection','panel-rpg','panel-log','panel-settings','attackrow','bottomnav'])ok(html.includes(`id="${id}"`),'id kept '+id);
ok(html.includes('modes.js'),'modes script kept');
console.log(`test-qa2-blank-contrast: ${n} assertions passed`);
