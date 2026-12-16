import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const css=html.slice(html.indexOf('底部選單／手牌重疊修復'),html.indexOf('</style></head>'));
const checks=[
 ['mobile one-screen battlefield',css.includes('@media (max-width:767px)')&&css.includes('#battlefield{height:calc(100dvh - 56px - var(--nav-h) - var(--safe-b) - 6px);min-height:0;overflow:hidden}')],
 ['body reserves nav',css.includes('body{padding-bottom:calc(var(--nav-h) + var(--safe-b) + 6px)}')],
 ['unit zones shrink',css.includes('#eunits,#punits{min-height:0')&&css.includes('width:clamp(72px,11dvh,104px)')],
 ['hand height follows viewport',css.includes('#hand .card{height:clamp(138px,23dvh,182px)}')&&css.includes('#hand{padding:18px 58px 4px 6px}')],
 ['attack row single line above nav',css.includes('#attackrow{flex:0 0 auto;flex-wrap:nowrap;overflow-x:auto')&&css.includes('padding:4px 64px 2px 4px')],
 ['spirit above nav',css.includes('#spiritBtn{bottom:calc(var(--nav-h) + var(--safe-b) + 8px)!important}')],
 ['nav and hand intact',html.includes('id="bottomnav"')&&html.includes('id="hand"')&&html.includes('id="attackrow"')],
];
let fail=0;for(const [n,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+n);if(!ok)fail++}
process.exit(fail?1:0);
