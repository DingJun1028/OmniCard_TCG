import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const modes=readFileSync(new URL('../arena/modes.js',import.meta.url),'utf8');
const checks=[
 ['no window alert in arena',!/(^|[^A-Za-z])alert\(/.test(html)],
 ['no window alert in modes',!/(^|[^A-Za-z])alert\(/.test(modes)],
 ['toast element aria-live',html.includes('id="toast" role="status" aria-live="polite"')],
 ['toast non-blocking',html.includes('#toast{')&&html.includes('pointer-events:none')],
 ['toast auto-hide',html.includes("classList.remove('show')")&&html.includes('2600')],
 ['alertB routes to toast',html.includes('function alertB(zh,en){toast(tr(zh,en))}')],
 ['cpu detail need/have',html.includes("CPU 不足（需 '+effCost(c)+'，目前 '+G.p.cpu+'）")],
 ['reduced motion',html.includes('@media (prefers-reduced-motion:reduce){#toast{transition:none}}')],
 ['save import notices via toast',html.includes("toast('已匯入 '+n+' 組存檔")&&html.includes("toast('匯入失敗：'+e.message)")],
];
let fail=0;for(const [n,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+n);if(!ok)fail++}
process.exit(fail?1:0);
