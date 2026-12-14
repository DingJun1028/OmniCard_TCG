// 直立版競技場：呈現層分區斷言（規則/存檔/ID 不變）
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
let n = 0; const ok = (c, m) => { if (!c) throw new Error(m); n++; };
// 戰場優先：主畫面只留戰場，功能進覆蓋面板
ok(html.includes('<main id="battlefield">'), 'battlefield main');
for (const p of ['panel-campaign','panel-arts','panel-collection','panel-log','panel-settings'])
  ok(html.includes(`class="panel" id="${p}"`), p);
ok(html.includes('id="bottomnav"') && html.includes('showPanel('), 'bottom nav');
ok(html.indexOf('id="battlefield"') < html.indexOf('id="panel-collection"'), 'battlefield before panels');
// 直立版面
ok(html.includes('max-width:480px'), 'portrait width');
ok(html.includes('#hand .card') && html.includes('margin-left:-26px'), 'hand fan overlap');
ok(html.includes('#eunits .card') && html.includes('object-fit:cover'), 'unit tokens');
// 既有 ID 全保留（邏輯零改動）
for (const id of ['lang','pool','mode','deck','status','campaign','ehp','php','cpu','eunits','punits','hand','env','secretbtn','awakenbtns','album','log'])
  ok(html.split(`id="${id}"`).length === 2, 'id ' + id);
ok(html.includes('omnicard.collection.v1') && html.includes('omnicard.campaign.v1'), 'save keys unchanged');
console.log(`test-vertical-arena: ${n} assertions passed`);
