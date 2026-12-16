/* 單一彈窗佇列：萬能精靈教學與首局引導依序顯示，不同時遮手牌。
   佇列邏輯直接抽 arena/spirit.js 實作驗證，非複製邏輯。 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const spirit = readFileSync(new URL('../arena/spirit.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');

/* --- 佇列行為：抽出 modalShow/modalClose 實作執行 --- */
const start = spirit.indexOf('var modalCur=null,modalQ=[];');
const end = spirit.indexOf('var artLoading=false;');
ok(start >= 0 && end > start, 'queue implementation present in spirit.js');
const window = {};
new Function('window', spirit.slice(start, end))(window);
const Q = window.OmniModalQueue;
ok(Q && Q.show && Q.close && Q.cancel, 'OmniModalQueue API exposed');
const opened = [];
Q.show('spiritTut', () => opened.push('spiritTut'));
ok(Q.current() === 'spiritTut' && opened.join() === 'spiritTut', 'first modal opens immediately');
Q.show('firstRun', () => opened.push('firstRun'));
ok(opened.join() === 'spiritTut', 'second modal queued, not opened (no double modal)');
ok(Q.queued().join() === 'firstRun', 'queued id recorded');
Q.show('firstRun', () => opened.push('dup'));
ok(Q.queued().length === 1, 'duplicate enqueue deduped');
Q.show('spiritTut', () => opened.push('again'));
ok(opened.join() === 'spiritTut', 're-show current modal is a no-op');
Q.close('unknown');
ok(Q.current() === 'spiritTut' && opened.join() === 'spiritTut', 'close unknown id is a no-op');
Q.close('spiritTut');
ok(Q.current() === 'firstRun' && opened.join() === 'spiritTut,firstRun',
  'closing first opens queued modal sequentially');
ok(Q.queued().length === 0, 'queue drained');
Q.show('spiritTut', () => opened.push('spirit2'));
Q.cancel('spiritTut');
ok(Q.current() === 'firstRun' && Q.queued().length === 0,
  'cancel removes queued only, current untouched');
Q.close('firstRun');
ok(Q.current() === null, 'queue empty after final close');
Q.show('firstRun', () => opened.push('firstRun2'));
ok(Q.current() === 'firstRun' && opened.at(-1) === 'firstRun2', 'queue reusable after drain');

/* --- 接線：精靈教學走佇列、關閉釋放、氣泡不疊加、焦點入框 --- */
ok(spirit.includes("modalShow('spiritTut',function(){"),
  'spirit tutorial opens through queue');
ok(spirit.includes("modalClose('spiritTut')}"), 'spirit tutorial close releases queue');
ok(spirit.includes("bubble.classList.remove('open');tutStep=0;renderTut();tut.classList.add('open')"),
  'hint bubble closed before tutorial opens');
ok(spirit.includes("document.getElementById('tutNext');if(b)b.focus()"),
  'focus moves into tutorial on actual open');

/* --- 接線：首局歡迎/解鎖走同一佇列，關閉釋放 --- */
ok(html.includes("OmniModalQueue.show('firstRun',fn)"), 'first-run uses shared queue');
ok(html.includes("OmniModalQueue.close('firstRun')"), 'first-run close releases queue');
ok(html.includes('function showWelcome(){mqShow(function(){'), 'welcome queued');
ok(html.includes('function showUnlock(win){mqShow(function(){'), 'unlock queued');
ok(html.includes("OmniModalQueue.cancel('spiritTut')"),
  'practice start defers queued spirit tutorial (no modal over hand)');
ok((html.match(/mqClose\(\)/g) || []).length >= 4,
  'welcome/unlock/finish paths all release queue');

/* --- 順序：精靈教學先於首局歡迎，兩者皆在開局前依序完成 --- */
const spiritDelay = Number(spirit.match(/startTutorial\(\)\},(\d+)\)/)?.[1]);
const welcomeDelay = Number(html.match(/setTimeout\(showWelcome,(\d+)\)/)?.[1]);
ok(spiritDelay > 0 && welcomeDelay > spiritDelay,
  `spirit tutorial (${spiritDelay}ms) before welcome (${welcomeDelay}ms)`);
ok(!spirit.includes('fetch(') && !html.slice(html.indexOf('首局單一路徑')).includes('fetch('),
  'no upload introduced');

console.log(`test-modal-queue ${n} assertions PASS`);
