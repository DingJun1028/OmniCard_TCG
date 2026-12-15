import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const elements=readFileSync(new URL('../arena/elements.js',import.meta.url),'utf8');
const spirit=readFileSync(new URL('../arena/spirit.js',import.meta.url),'utf8');
// kind() unit classification: any type containing 單位/隨從/首領/合體 is a unit
const kindSrc=html.match(/function kind\(c\)\{[^}]+\}/)[0];
const kind=new Function('isEquipment',kindSrc+';return kind')(()=>false);
const checks=[
 // P0-1: faction skill-tree icon is internally generated SVG markup; it must be
 // inserted as markup, never escaped into visible raw "<svg ..." text.
 ['P0-1 faction icon not escaped', elements.includes("'<div class=\"node\"><div class=\"ic\">'+n.icon+'</div>")],
 ['P0-1 no esc(n.icon) anywhere', !elements.includes('esc(n.icon)')],
 ['P0-1 icon column fixed width', elements.includes('.skillTree .ic{font-size:18px;flex:0 0 32px')],
 // P0-2: played unit must land in the unit zone and stay visible.
 ['P0-2 kind treats 單位-containing types as unit',
   kind({type:'單位'})==='unit'&&kind({type:'治療單位'})==='unit'&&kind({type:'隨從'})==='unit'&&kind({type:'法術'})==='spell'],
 ['P0-2 play pushes unit and auto-selects it',
   html.includes('G.p.units.push(nu);sel=G.p.units.length-1;')],
 ['P0-2 render shows units, empty text only as fallback',
   html.includes("$('punits').innerHTML=G.p.units.map(")],
 ['P0-2 unit zones cannot be flex-compressed',
   html.includes('#battlefield>.zone{flex:0 0 auto}')&&html.includes('#eunits,#punits{min-height:126px')],
 // P1
 ['P1 nav selected tab high contrast', html.includes('#bottomnav button.on{color:#1a1405')],
 ['P1 spirit button below card detail dialog', spirit.includes('z-index:40;width:48px')],
 ['P1 panel bottom padding clears spirit button', html.includes('.panel{padding-bottom:calc(88px')],
 ['P1 hand cards equal height, art undistorted',
   html.includes('#hand .card{display:flex;flex-direction:column;height:192px')&&html.includes('#hand .card img.cimg{height:82px;width:100%;object-fit:contain')],
 ['P1 unaffordable hand card grayed + red cost',
   html.includes("'unaffordable'")&&html.includes('#hand .card.unaffordable{filter:grayscale(.85)')&&html.includes('#hand .card.unaffordable .cost{color:#fff;background:#b91c1c')],
 ['P1 toast below topbar with close button',
   html.includes('#toast{top:calc(62px')&&html.includes('id="toastclose"')&&html.includes('id="toastmsg"')],
 ['P1 topbar title not truncated', html.includes('#topbar h1{font-size:clamp(14px,4.3vw,17px)')],
];
let fail=0;for(const [n,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+n);if(!ok)fail++}
process.exit(fail?1:0);
