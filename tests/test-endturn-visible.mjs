/* 結束回合按鈕固定可見 2026-12-17（DingJun itch.io 真機截圖）：
   #endturn 原在 #topbar 內，topbar 的 backdrop-filter 使其成為
   position:fixed 子元素的包含塊，bottom 偏移以頂欄為基準，
   按鈕被推到畫面外無法結束回合。呈現層 only。 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');

// 根因守衛：topbar 有 backdrop-filter，endturn 不得是其子元素
ok(/#topbar\{[^}]*backdrop-filter/.test(arena), 'topbar backdrop-filter (containing block)');
const topbar = arena.match(/<div id="topbar">[\s\S]*?<\/div>/)[0];
ok(!topbar.includes('id="endturn"'), 'endturn outside topbar');
ok(arena.includes('</div><button id="endturn" onclick="endTurn()" aria-keyshortcuts="e" title="結束回合 (E)">結束回合</button>'), 'endturn body-level, onclick kept');

// 固定定位：右側、底部選單＋手牌上方，手機 clamp 保留
ok(arena.includes('#endturn{position:fixed;right:10px;bottom:calc(var(--nav-h) + var(--safe-b) + 196px)'), 'fixed above nav+hand');
ok(arena.includes('#endturn{bottom:calc(var(--nav-h) + var(--safe-b) + clamp(196px,28svh,238px))}'), 'mobile bottom clamp');
// 層級高於底部選單(z10)與手牌(z6)，不被遮擋
const zs = [...arena.matchAll(/#endturn\{[^}]*z-index:(\d+)/g)].map(m => +m[1]);
ok(zs.length && Math.max(...zs) > 10, 'endturn z-index above bottomnav');
// 面板開啟時仍隱藏（不擋分頁內容）、調度/敵方行動 disabled 邏輯保留
ok(arena.includes('body.panelopen #endturn,body.panelopen #attacktoken{display:none}'), 'hidden when panel open');
ok(arena.includes("_et.disabled=_mull||ENEMY_FX.active"), 'disabled logic kept');
ok(arena.includes('<h2>手牌（點選打出・選單位點敵方攻擊）</h2>'), 'hand hint refined');
ok(arena.includes('#handzone h2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis'), 'hand hint one line');
ok(!arena.includes('犧牲'), 'canon 奉獻 not 犧牲');
ok(arena.includes('<body data-view="battlefield">'),'initial battlefield view');
ok(arena.includes('#endturn{display:block!important;z-index:60}'),'endturn always visible');
ok(arena.includes('#attacktoken{display:flex!important;z-index:60;opacity:.55}'),'attack always visible');
ok(arena.includes('id="attacktoken" role="button"'),'attack clickable');
console.log(`test-endturn-visible ok: ${n} assertions`);
