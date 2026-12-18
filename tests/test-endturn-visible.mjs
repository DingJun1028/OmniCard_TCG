import assert from 'node:assert';import fs from 'node:fs';
const h=fs.readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
assert.ok(h.includes('<body data-view="battlefield">'),'初始戰場 view，結束回合不被隱藏規則誤殺');
const css=h.slice(h.indexOf('結束回合恆常可見'));
assert.ok(css.includes('body[data-view=battlefield] #endturn{display:block!important'),'戰場恆常顯示');
assert.ok(css.includes('position:fixed;right:max(10px,var(--safe-r))'),'右側固定 safe-area');
assert.ok(css.includes('z-index:60;pointer-events:auto'),'高 z-index 可按不被手牌頭像遮');
assert.ok(css.includes('bottom:calc(var(--nav-h) + var(--safe-b) + var(--hand-h) + 44px)'),'位於手牌與底欄之上');
console.log('test-endturn-visible: 5 assertions PASS');
