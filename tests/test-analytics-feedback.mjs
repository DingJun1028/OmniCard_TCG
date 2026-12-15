import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const block=html.slice(html.indexOf('埋點回饋閉環'));
const events=['page_view','play_start','tutorial_complete','match_start','match_complete','mode_enter','feedback_click','share_click','return_visit'];
const checks=[
 ['9 events declared',events.every(e=>block.includes("'"+e+"'"))],
 ['local-only storage key',block.includes("omnicard.analytics.v1")&&block.includes('localStorage.setItem(KEY')],
 ['no upload',!block.includes('fetch(')&&!block.includes('sendBeacon')&&!block.includes('XMLHttpRequest')],
 ['ref sanitized',block.includes('cleanRef')&&block.includes('[a-z0-9_-]{1,32}')&&block.includes("get('ref')")],
 ['first/last ref kept',block.includes('refFirst')&&block.includes('refLast')],
 ['event cap 500',block.includes('CAP=500')],
 ['feedback to TCG issues',block.includes('github.com/DingJun1028/OmniCard_TCG/issues/new')],
 ['feedback prefill context',['分類 Category','嚴重度 Severity','重現步驟 Steps','渠道 Ref','回放步數 Replay steps'].every(x=>block.includes(x))],
 ['feedback button resident',block.includes("fb.id='feedbackbtn'")&&block.includes('💬 回饋')],
 ['export copy clear',['data-analytics-export','data-analytics-copy','data-analytics-clear'].every(x=>block.includes(x))],
 ['hooks wrap existing fns',['showPanel=function','newGame=function','settle=function','shareReplay=function'].every(x=>block.includes(x))],
 ['tutorial observer',block.includes("getElementById('spiritTut')")&&block.includes('tutorial_complete')],
 ['public API',block.includes('window.OmniAnalytics')],
];
let fail=0;for(const [n,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+n);if(!ok)fail++}
process.exit(fail?1:0);
