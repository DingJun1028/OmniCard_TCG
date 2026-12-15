import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const nav=html.slice(html.indexOf('<nav id="bottomnav"'),html.indexOf('</nav>'));
const checks=[
 ['7 nav buttons', (nav.match(/<button/g)||[]).length===7],
 ['zh labels intact', ['戰場','關卡','奧義・覺醒','收藏','信使','紀錄','設定'].every(x=>nav.includes('>'+x+'<'))],
 ['en labels in dict', ["'戰場':'Battle'","'關卡':'Stage'","'奧義・覺醒':'Arts·Awaken'","'收藏':'Collection'","'信使':'Courier'","'紀錄':'Log'","'設定':'Settings'"].every(x=>html.includes(x))],
 ['no undefined dict typo', !html.includes('ARENA_ARENA_UI_EN')&&html.includes('ARENA_UI_EN[key]')],
 ['aria-label bilingual', html.includes("tr('主要功能','Main navigation')")],
 ['skiplink bilingual', html.includes("'跳到戰場':'Skip to battlefield'")],
 ['en nav font fit', html.includes('html[lang="en"] #bottomnav button{font-size:11px')],
 ['lang persisted', html.includes("localStorage.setItem('omnicard.lang',LANG)")],
];
let fail=0;for(const [n,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+n);if(!ok)fail++}
process.exit(fail?1:0);
