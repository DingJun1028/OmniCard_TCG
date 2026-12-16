import { readFileSync } from 'node:fs';
import { SCRIPT_STEPS, OPENING_HAND, ENEMY_BASTION_HP, validateScript } from '../src/engine/first-script.mjs';

const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const blockStart = html.indexOf('首局單一路徑');
const block = html.slice(blockStart, html.indexOf('</script>', blockStart));
// 從 arena 擷取 CC01 卡池（JSON 陣列）驗證腳本保證
const poolStart = html.indexOf('const CC01_POOL=') + 'const CC01_POOL='.length;
const pool = JSON.parse(html.slice(poolStart, html.indexOf(';\n', poolStart)));
const v = validateScript(pool);

const checks = [
  ['script guarantee math', v.ok && v.damage.total >= ENEMY_BASTION_HP],
  ['8 steps', SCRIPT_STEPS.length === 8 && block.includes("action:'lethal'")],
  ['fixed opening hand synced', OPENING_HAND.every(id => block.includes("'" + id + "'")) && block.includes('FS_HAND')],
  ['enemy bastion 6 disclosed', block.includes('G.e.hp=6') && block.includes('敵主堡 6')],
  ['mulligan skipped in script', block.includes('G.mulligan={pending:false')],
  ['fixed enemy hand/deck', block.includes("fsCard('CC01-006')") && block.includes("fsCard('CC01-002')")],
  ['step banner + progress', block.includes('frScript') && block.includes('fsBar') && block.includes('aria-live')],
  ['highlight targets', block.includes('fsHighlight') && block.includes('#hand > *') && block.includes('#eunits > *') && block.includes('attackbtn')],
  ['action gating play/attack/endTurn', block.includes('_fsPlay') && block.includes('_fsAttack') && block.includes('_fsEndTurn') && block.includes('fsHint')],
  ['other modes hidden during script', block.includes('frScriptOn') && block.includes('i===6&&!SCRIPT.active')],
  ['skip script escape', block.includes('fsSkip') && block.includes('skipScript')],
  ['analytics tutorial_complete script', block.includes("track('tutorial_complete',{script:true")],
  ['first-run path preserved', block.includes('omnicard.firstRun.v1') && block.includes('showUnlock') && block.includes("track('play_start',{firstRun:true})")],
  ['bilingual steps', SCRIPT_STEPS.every(s => s.zh && s.en) && block.includes('First-game script')],
  ['no upload', !block.includes('fetch(') && !block.includes('sendBeacon')],
  ['public API', block.includes('window.OmniFirstRun') && block.includes('script:function')],
];
// inline JS syntax（只解析不執行）
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let syntaxOk = scripts.length > 0;
for (const s of scripts) { try { new Function(s); } catch { syntaxOk = false; } }
checks.push(['inline JS syntax (' + scripts.length + ' blocks)', syntaxOk]);

let fail = 0;
for (const [n, ok] of checks) { console.log((ok ? 'PASS' : 'FAIL') + ' ' + n); if (!ok) fail++; }
if (!v.ok) console.log('validateScript errors:', v.errors);
process.exit(fail ? 1 : 0);
