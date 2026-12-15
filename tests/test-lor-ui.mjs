import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const css=html.slice(html.indexOf('LoR 化戰場介面'),html.indexOf('</style></head>'));
const checks=[
 ['fullscreen battlefield', css.includes('#battlefield{display:flex;flex-direction:column;min-height:calc(100dvh')],
 ['hero hp badge', css.includes('#battlefield .hp{')&&css.includes('border-radius:50%')],
 ['units stand large, text hidden', css.includes('#eunits .card,#punits .card{position:relative;width:104px')&&css.includes('#eunits .ctext,#punits .ctext{display:none}')],
 ['atk/hp badges', html.includes('class="badge atk"')&&html.includes('class="badge hp2"')&&css.includes('.badge.hp2')],
 ['ready glow', css.includes('#punits .card.ready{')&&html.includes("?'ready':''")],
 ['hand fan', css.includes('rotate(calc((var(--i,0)')&&html.includes('--i:${i};--n:${G.p.hand.length}')],
 ['mana crystals', html.includes('id="cpupips"')&&html.includes("$('cpupips')")&&css.includes('#cpupips{')],
 ['enemy hand backs', html.includes('id="ehandbacks"')&&css.includes('#ehandbacks i{')],
 ['round end-turn right', css.includes('#endturn{position:fixed;right:10px')&&css.includes('border-radius:50%')],
 ['attack token', html.includes('id="attacktoken"')&&html.includes("$('attacktoken')")],
 ['turn banner', html.includes('id="turnbanner"')&&css.includes('@keyframes lorbanner')],
 ['panel hides floaters', css.includes('body.panelopen #endturn')&&html.includes("classList.toggle('panelopen'")],
 ['art undistorted', css.includes('#eunits .card img.cimg,#punits .card img.cimg{height:96px;width:100%;object-fit:contain}')],
 ['reduced motion', css.includes('@media (prefers-reduced-motion:reduce)')&&css.includes('#turnbanner.show{animation:none')],
 ['rules intact', html.includes('function endTurn()')&&html.includes('function doAttack')&&html.includes('id="bottomnav"')],
];
let fail=0;for(const [n,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+n);if(!ok)fail++}
process.exit(fail?1:0);
