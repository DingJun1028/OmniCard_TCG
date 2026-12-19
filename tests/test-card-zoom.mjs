import assert from 'node:assert';
import { readFileSync } from 'node:fs';
const zoom = readFileSync(new URL('../arena/card-zoom.js', import.meta.url), 'utf8');
const deckId = readFileSync(new URL('../arena/deck-id.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// 懶載接線：不進首屏 eager（index 無同步 script src）
ok(deckId.includes("_zoomSc.src='card-zoom.js'"), '經 deck-id 懶載 card-zoom.js');
ok(!index.includes('<script src="card-zoom.js"'), 'card-zoom 不在首屏同步載入');
// 長壓判定：450ms、移動取消、放開取消、右鍵選單抑制
ok(zoom.includes('HOLD_MS = 450'), '長壓 450ms');
ok(zoom.includes('MOVE_PX = 10') && zoom.includes('pointermove'), '移動超過門檻取消');
ok(zoom.includes('pointerup') && zoom.includes('pointercancel'), '放開／取消即取消計時');
ok(zoom.includes('contextmenu') && zoom.includes('-webkit-touch-callout:none'), '抑制長壓系統選單');
// 戰場範圍：手牌／雙方單位／環境；敵方暗置陷阱不揭露
for (const s of ["'#hand .card'", "'#punits .card'", "'#eunits .card'", "'#env .zonechip.env'"])
  ok(zoom.includes(s), '長壓範圍 ' + s);
ok(!zoom.includes('etraps'), '不揭露敵方暗置陷阱');
// 長壓後抑制 click，避免誤打出／誤攻擊／誤切換調度
ok(zoom.includes('suppressClick = true') && zoom.includes('stopPropagation'), '抑制長壓後 click');
// 無損：原圖 240×336，顯示寬上限即原圖寬、等比例 contain、不拉伸
ok(zoom.includes('width:min(240px,100%)'), '放大圖不超過原圖寬 240px');
ok(zoom.includes('aspect-ratio:5/7;object-fit:contain'), '等比例不變形');
ok(zoom.includes('width="240" height="336"'), '原生解析度標示');
// 完整說明：費用／攻血／護甲／關鍵字／完整卡文（不截斷）／裝備／狀態／敘事
for (const s of ['effCost(c)', 'effAtk(c)', 'effMaxHp(c)', 'c.armor', 'd.kw', 'd.text',
  'equipList(c)', 'Omni68Narrative', 'c.sealed', 'c.awakened', 'c.submerged'])
  ok(zoom.includes(s), '完整說明含 ' + s);
ok(!zoom.includes('d.text.slice'), '卡文不截斷');
// 重用既有關閉流程（按鈕／點背景／Esc／焦點陷阱皆在 index）
ok(zoom.includes("getElementById('carddetail')"), '重用 carddetail 彈窗');
ok(index.includes('closeCardDetail()'), '既有關閉流程存在');
console.log(`test-card-zoom ${n} assertions PASS`);
