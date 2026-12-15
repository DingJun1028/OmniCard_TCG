import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const checks=[
 ['drag hint bilingual',html.includes("id='draghint'")&&html.includes('拖曳我方單位到敵方單位／主堡即可攻擊')&&html.includes('Drag your unit onto an enemy unit')],
 ['svg arrow overlay non-blocking',html.includes('#dragarrow{position:fixed')&&html.includes('pointer-events:none')&&html.includes('marker-end')],
 ['target highlight',html.includes('.dragtarget{outline:3px solid #f87171')],
 ['pointer drag threshold',html.includes("addEventListener('pointerdown'")&&html.includes("addEventListener('pointermove'")&&html.includes('<12')],
 ['drop calls existing doAttack',html.includes('sel=i;doAttack(target.ti)')],
 ['bastion drop target',html.includes("head.contains(document.getElementById('ehp'))")&&html.includes('ti:-1')],
 ['junaikey not targetable',html.includes("kind(G.e.units[i])!=='junaikey'")],
 ['attacker gating',html.includes('!G.p.units[i].sick&&!G.p.units[i].atkd')],
 ['click flow preserved',html.includes('doAttack(${i})')&&html.includes('onclick="attackBastion()"')],
 ['click suppressed after drag',html.includes('suppressClick')&&html.includes('stopPropagation')],
 ['esc cancels drag',html.includes("e.key==='Escape'&&drag&&drag.active")],
 ['touch drag no scroll hijack on units',html.includes('#punits .card{touch-action:none')],
];
let fail=0;for(const [n,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+n);if(!ok)fail++}
process.exit(fail?1:0);
