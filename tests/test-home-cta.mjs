/* 專家#7 首頁單一主 CTA＋模式分層＋每日回訪入口（docs/HOME-CTA.md）。
   呈現/導覽層 only：主 CTA 一鍵開局、次層入口分層、每日狀態明示、
   開局收起結算再現、首局未完成不繞過模式鎖。 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');

// 單一主 CTA：恰一個 homeStart、金色大按鈕、一鍵開局
ok((arena.match(/id="homeStart"/g) || []).length === 1, 'single primary CTA');
for (const m of ['開始對戰 ▶', 'Start Battle ▶', 'window.startBattle=function()',
  "OmniAnalytics.track('play_start',{home:true})", 'CAMP_STAGE=null'])
  ok(arena.includes(m), `primary CTA: ${m}`);
// 模式分層：每日/關卡/信使/收藏次層入口，不與主 CTA 同級
for (const m of ['id="homeModes"', 'id="homeDaily"', 'id="homeCampaign"',
  'id="homeCourier"', 'id="homeCollection"', "homeGo('panel-campaign','campaign')",
  "homeGo('panel-rpg','courier')", "homeGo('panel-collection','collection')"])
  ok(arena.includes(m), `layered mode: ${m}`);
// 每日回訪：今日完成狀態＋連續天數，點擊直達每日挑戰
for (const m of ['今日未完成', '今日已完成・連續', 'Not done today', 'Done today · streak',
  'window.homeDaily=function()', 'OmniDaily.state()', 'OmniDaily.dateKey()'])
  ok(arena.includes(m), `daily return: ${m}`);
// 收起/再現：開局 hide、結算 fresh 才 show、面板開啟時不顯示
for (const m of ['body.home-on #homebar{display:block}',
  'body.panelopen #homebar{display:none}',
  'settle=function(win){var fresh=', '_settleHome(win);if(fresh)show()'])
  ok(arena.includes(m), `show/hide: ${m}`);
// 首局鎖不被繞過：firstRun 未完成時 homebar 不顯示
for (const m of ['function firstRunDone()', "localStorage.getItem('omnicard.firstRun.v1')",
  'if(!firstRunDone()){hide();return}'])
  ok(arena.includes(m), `first-run gate: ${m}`);
// 手機一屏：home-on 時戰場高度扣除 homebar，不遮手牌/底部選單
ok(arena.includes('body.home-on #battlefield{height:calc(100svh - 56px - 158px'), 'mobile one-screen height');
ok(!arena.includes('犧牲'), 'canon 奉獻 not 犧牲');
console.log(`test-home-cta ok: ${n} assertions`);
