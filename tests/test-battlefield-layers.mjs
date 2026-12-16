/* 專家#2 戰場資訊分層（docs/BATTLEFIELD-LAYERS.md）。
   呈現層 only：主堡生命/護盾/星輝/CPU 固定藥丸標籤、可攻擊/威脅/
   關鍵字圖示短標籤、陷阱/環境晶片；敵陷阱只露數量不露名。 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');

// 第一層固定可讀：生命圓徽＋護盾/星輝/CPU 藥丸，aria 帶即時數值
for (const m of ['class="bastionchip" id="eshield"', 'class="bastionchip" id="pshield"',
  'class="bastionchip cpu"', 'id="estarlight"', 'id="pstarlight"', 'id="cpupips"',
  "setAttribute('aria-label',tr('對手主堡生命 '", "tr('我方主堡護盾 '"])
  ok(arena.includes(m), `fixed layer: ${m}`);
// 第二層威脅標籤：可攻擊/敵威脅/疲勞/已攻擊＋關鍵字圖示短字（中英）
for (const m of ['function unitTags(c,extra', '⚔ 可攻擊', '⚔ Ready', '⚠ 威脅', '⚠ Threat',
  '💤 疲勞', '✓ 已攻擊', '🛡 嘲諷', '👁 隱匿', '🪽 飛行', '⚡ 先攻', '💨 速攻',
  '🏹 貫穿', '⛨ 護甲', '❄ 凍結', '🌊 淹沒', '✦ 覺醒',
  '#eunits .card.threat', "kind(c)==='unit'&&!G.winner?'threat'"])
  ok(arena.includes(m), `threat tags: ${m}`);
// 標籤只在單位區顯示，手牌不被標籤擠壓；圖片 contain 不變形
ok(arena.includes('#eunits .utags,#punits .utags{display:flex'), 'tags scoped to unit zones');
ok(arena.includes('.utags{display:none}'), 'tags hidden elsewhere (hand)');
ok(arena.includes('#eunits .card img.cimg,#punits .card img.cimg{height:96px;width:100%;object-fit:contain}'),
  'unit art contain, no distortion');
// 第三層陷阱/環境晶片；敵陷阱只露數量（暗置）不露卡名
for (const m of ['🪤 ', '敵陷阱 ', '（暗置）', '我方陷阱 ', '🌍 ', 'zonechip env', '環境 無'])
  ok(arena.includes(m), `trap/env chips: ${m}`);
ok(!/\$\('etraps'\)\.innerHTML=[^;]*dispName/.test(arena), 'enemy trap names not revealed');
ok(!arena.includes('犧牲'), 'canon 奉獻 not 犧牲');
console.log(`test-battlefield-layers ok: ${n} assertions`);
