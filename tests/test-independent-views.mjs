import assert from 'node:assert';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// 7 independent views
for (const v of ['battlefield','campaign','arts','collection','courier','log','settings']) {
  ok(html.includes(`data-view="${v}"`), `view ${v}`);
  ok(html.includes(`role="tab" data-view="${v}"`), `tab ${v}`);
}
ok((html.match(/role="tabpanel"/g) || []).length >= 7, 'tabpanels');
ok(html.includes('body.panelopen #battlefield{display:none}'), 'battlefield hidden in other views');
ok(html.includes('body.panelopen{overflow:hidden}'), 'no long-page scroll behind panel');
ok(html.includes('VIEW_SCROLL'), 'per-view scroll restore');
ok(html.includes("location.hash"), 'hash routing');
ok(html.includes("addEventListener('hashchange'"), 'back/deep-link handling');
ok(html.includes('aria-selected'), 'tab aria-selected');
ok(html.includes('btn.disabled'), 'first-run locked tabs respected on deep link');
ok(html.includes('overscroll-behavior:contain'), 'panel scroll containment');
console.log(`test-independent-views ${n}/${n} PASS`);
