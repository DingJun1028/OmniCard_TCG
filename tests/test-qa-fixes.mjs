import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const checks=[
 ['panel opaque',html.includes('.panel{background:#05070f}')],
 ['nav nowrap',html.includes('#bottomnav button{white-space:nowrap')],
 ['affinity formatted',!html.includes('JSON.stringify(RPG.affinity)')&&html.includes("||'尚無'")],
 ['ehp initial',html.includes('id="ehp" aria-label="對手主堡生命">30<')],
 ['php initial',html.includes('id="php" aria-label="我方主堡生命">30<')],
 ['compact units',html.includes('#eunits,#punits{min-height:72px')],
 ['quest align',html.includes('#rpgquests>div{display:flex;justify-content:space-between')],
 ['building align',html.includes('.building{align-items:center}')],
 ['bgm tracks',html.includes('BGM_TRACKS')&&html.includes("localStorage.getItem('omnicard.bgm')")],
 ['sfx',html.includes('fxSfx')&&html.includes('fxPop')],
 ['fx hooks',html.includes('_doAttackFx')&&html.includes('_openPackFx')&&html.includes('_rpgSettleFx')],
 ['reduced motion',html.includes('prefers-reduced-motion')],
];
let fail=0;for(const [n,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+n);if(!ok)fail++}
process.exit(fail?1:0);
// music/fx checks appended
