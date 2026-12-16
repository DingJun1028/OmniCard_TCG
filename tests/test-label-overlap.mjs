/* 檔字修復 2026-12-17（DingJun 真機截圖）：環境卡單位徽章遮環境標籤、
   空單位區標籤與手牌提示重疊。呈現層 only，不改規則/數值/存檔。 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const css = arena.slice(arena.indexOf('檔字修復'), arena.indexOf('</style></head>'));

// 單位區底部預留徽章通道（badge bottom:-9px 不再溢出壓環境列）
ok(css.includes('#eunits,#punits{padding:8px 2px 16px'), 'badge channel padding');
ok(css.includes('#eunits,#punits{padding:6px 2px 15px}'), 'mobile badge channel');
// 環境列不透明、置頂層、不被單位卡遮字
ok(css.includes('#envzone{position:relative;z-index:3;flex:none'), 'envzone above units');
ok(css.includes('background:rgba(10,13,31,.94)'), 'envzone opaque');
ok(css.includes('#envzone h2{margin:0 0 2px;line-height:1.35}'), 'env label spacing');
// 空單位區標籤獨立成行（非裸文字），中英皆然
ok(css.includes('.zoneempty{display:block;text-align:center;line-height:1.45'), 'zoneempty block');
ok(arena.split('zoneempty').length - 1 >= 3, 'both unit zones use zoneempty');
ok(arena.includes("tr('單位區（2×3）空','Unit zone (2×3) empty')"), 'empty label zh/en kept');
// 手牌區與單位區拉開間距、提示行高不重疊
ok(css.includes('#handzone{position:relative;z-index:2;flex:none;margin-top:8px}'), 'handzone gap');
ok(css.includes('#handzone h2{line-height:1.4;margin:4px 0 2px}'), 'hand hint spacing');
// 徹底分行（DingJun 第二次截圖）：戰場自然高度，flex 不壓縮溢出遮字
ok(css.includes('#battlefield{height:auto;min-height:0;overflow:visible}'), 'battlefield natural height');
ok(css.includes('#battlefield>.zone.foe,#battlefield>.zone.me{display:block}'), 'foe/me block rows');
ok(css.includes('#etraps,#ptraps{display:block;clear:both;margin:5px 0 3px;line-height:1.55}'), 'trap labels own row');
ok(css.includes('#handzone h2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis'), 'hand hint one line');
// 正典用字與圖片不變形維持
ok(!arena.includes('犧牲'), 'canon 奉獻 not 犧牲');
ok(arena.includes('object-fit:contain'), 'art contain, no distortion');
console.log(`test-label-overlap ok: ${n} assertions`);
