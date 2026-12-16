import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const block=html.slice(html.indexOf('首局單一路徑'));
const checks=[
 ['storage key',block.includes("omnicard.firstRun.v1")],
 ['veteran auto-skip',block.includes("omnicard.spirit.v1")&&block.includes('tutorialDone')&&block.includes('sp.games')],
 ['single CTA welcome',block.includes('frStart')&&block.includes('開始教學局')],
 ['returning player skip',block.includes('frSkip')&&block.includes('老玩家')],
 ['practice pool cc01',block.includes("pool.value='cc01'")&&block.includes("mode.value='omnicard'")],
 ['rookie shield disclosed',block.includes('G.p.shield=(G.p.shield|0)+3')&&block.includes('新手護盾 +3')],
 ['nav locks except battle/settings (script locks settings too)',block.includes('frLocked')&&block.includes('i===0||(i===6&&!SCRIPT.active)')],
 ['script step highlight',block.includes('frHighlight')&&block.includes('fsHighlight')&&block.includes('#hand > *')],
 ['script tutorial chained',block.includes('startScript(!!replay)')&&block.includes('FS_STEPS')],
 ['unlock on first settle',block.includes('settle=function')&&block.includes('showUnlock')],
 ['unlock next steps',block.includes('panel-campaign')&&block.includes('全模式解鎖')],
 ['bilingual',block.includes('Welcome to OmniCard')&&block.includes('歡迎來到萬能卡牌')],
 ['analytics hook',block.includes("OmniAnalytics.track('play_start',{firstRun:true})")],
 ['public API',block.includes('window.OmniFirstRun')&&block.includes('reset')],
 ['no upload',!block.includes('fetch(')&&!block.includes('sendBeacon')],
];
let fail=0;for(const [n,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+n);if(!ok)fail++}
process.exit(fail?1:0);
