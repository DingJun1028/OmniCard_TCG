import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const css=html.slice(html.indexOf('RWD UI/UX + art direction'),html.indexOf('</style></head>'));
const checks=[
 ['design tokens', ['--gold:#d4af37','--cyan:#01eefd','--violet:#9218fb','--nav-h:56px','--tap:44px'].every(x=>css.includes(x))],
 ['safe-area insets', css.includes('env(safe-area-inset-bottom')&&css.includes('env(safe-area-inset-top')],
 ['small phone breakpoint', css.includes('@media (max-width:360px)')],
 ['large phone breakpoint', css.includes('@media (min-width:481px)')&&css.includes('max-width:560px')],
 ['tablet/desktop breakpoint', css.includes('@media (min-width:768px)')&&css.includes('max-width:760px')],
 ['short landscape', css.includes('@media (max-height:500px) and (orientation:landscape)')],
 ['avg dialogue styled', ['#avgText{','#avgSpeaker{','#avgLine{','#avgChoices button{','#avgNext{'].every(x=>css.includes(x))],
 ['card detail dialog styled', css.includes('#carddetail .box{')&&css.includes('#carddetailclose{')],
 ['toast shares trim', css.includes('#toast{')&&css.includes('border-color:var(--gold)')],
 ['art never distorted', css.includes('#hand .card img.cimg{object-fit:contain}')&&css.includes('#carddetail img{object-fit:contain')],
 ['dialog aria labels', html.includes('aria-label="劇情對話"')&&html.includes('aria-label="卡牌詳情"')],
 ['focus trap + restore', html.includes('Dialog focus trap')&&html.includes("e.key!=='Tab'")&&html.includes('lastFocus.focus()')],
 ['reduced motion respected', css.includes('@media (prefers-reduced-motion:reduce)')],
 ['nav/dialog rules intact', html.includes('id="bottomnav"')&&html.includes('function closeCardDetail()')&&html.includes('function avgAdvance()')],
];
let fail=0;for(const [n,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+n);if(!ok)fail++}
process.exit(fail?1:0);
