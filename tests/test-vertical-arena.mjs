// 直立版競技場：呈現層分區斷言（規則/存檔/ID 不變）
// 2026-12-16 對齊現行 UI：LoR 戰場（#73）＋獨立分頁 Views（#78，tabpanel/data-view）
// ＋手牌橫向 scroll-snap 不重疊（#89 底部選單不遮手牌）。
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
let n = 0; const ok = (c, m) => { if (!c) throw new Error(m); n++; };
// 戰場優先：主畫面只留戰場，功能進獨立分頁面板
ok(html.includes('<main id="battlefield" role="tabpanel" data-view="battlefield">'), 'battlefield main tabpanel');
for (const p of ['panel-campaign','panel-arts','panel-collection','panel-heroes','panel-rpg','panel-log','panel-settings'])
  ok(html.includes(`class="panel" id="${p}" role="tabpanel"`), p + ' tabpanel');
ok(html.includes('id="bottomnav"') && html.includes('role="tablist"') && html.includes('showPanel('), 'bottom nav tablist');
ok((html.match(/<button role="tab" data-view=/g) || []).length === 8, 'eight view tabs');
ok(html.indexOf('id="battlefield"') < html.indexOf('id="panel-collection"'), 'battlefield before panels');
// 直立版面
ok(html.includes('max-width:480px'), 'portrait width');
// 手牌：橫向捲動 scroll-snap、卡不重疊（margin-left:0），非舊扇形負 margin
ok(html.includes('#hand{display:flex;overflow-x:auto') && html.includes('scroll-snap-type:x proximity'), 'hand horizontal scroll-snap');
ok(html.includes('#hand .card{width:96px;flex:0 0 96px;margin-left:0;scroll-snap-align:start'), 'hand cards no overlap');
ok(html.includes('#eunits .card') && html.includes('object-fit:cover'), 'unit tokens');
// 既有 ID 全保留（邏輯零改動）
for (const id of ['lang','pool','mode','deck','status','campaign','ehp','php','cpu','eunits','punits','hand','env','secretbtn','awakenbtns','album','log'])
  ok(html.split(`id="${id}"`).length === 2, 'id ' + id);
ok(html.includes('omnicard.collection.v1') && html.includes('omnicard.campaign.v1'), 'save keys unchanged');
console.log(`test-vertical-arena: ${n} assertions passed`);
