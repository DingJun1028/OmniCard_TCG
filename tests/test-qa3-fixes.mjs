import {readFileSync} from 'node:fs';import assert from 'node:assert';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const spirit=readFileSync(new URL('../arena/spirit.js',import.meta.url),'utf8');
const modes=readFileSync(new URL('../arena/modes.js',import.meta.url),'utf8');
// 手牌不重疊：橫向捲動、無負邊距（QA3 覆寫在後）
assert.ok(html.includes('#hand{display:flex;overflow-x:auto'));
assert.ok(html.includes('#hand .card{width:96px;flex:0 0 96px;margin-left:0'));
assert.ok(html.indexOf('margin-left:0')>html.indexOf('margin-left:-26px'));
// 面板全屏不透明
assert.ok(html.includes('.panel{inset:0 0 56px 0;max-height:none;background:#05070f'));
// 停用灰階、對比、標題不換行
assert.ok(html.includes('button:disabled{background:#334155!important'));
assert.ok(html.includes('h1{white-space:nowrap'));
assert.ok(html.includes('.acard.unseen{opacity:.78}'));
// 內部 ID 不外露
assert.ok(!html.includes('unlockedPackPools().join'));
assert.ok(html.includes("codex53:'正典 53'"));
assert.ok(!html.includes('（sets/'));
// 新對局回戰場
assert.ok(html.includes('function goBattlefield()'));
assert.ok(html.includes('newGame();goBattlefield()'));
assert.ok(modes.includes('goBattlefield()'));
// 嚮導避讓：縮小、泡泡不透明、標題斷行
assert.ok(spirit.includes('width:48px;height:48px'));
assert.ok(spirit.includes('background:#0d122b'));
assert.ok(spirit.includes('overflow-wrap:anywhere'));
// 護盾恆顯示、攻擊鈕停用狀態、比例不變
assert.ok(html.includes("'🛡'+(G.e.shield||0)"));
assert.ok(html.includes('id="attackbtn" disabled'));
assert.ok(html.includes('aspect-ratio:5/7'));
console.log('test-qa3-fixes ok');
