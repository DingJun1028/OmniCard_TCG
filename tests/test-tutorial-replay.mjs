import { readFileSync } from 'node:fs';
import { SCRIPT_STEPS, tutorialProgress, replayPlan } from '../src/engine/first-script.mjs';

const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
const start = html.indexOf('首局單一路徑');
const block = html.slice(start, html.indexOf('</script>', start));
let n = 0, fail = 0;
const ok = (name, cond) => { n++; console.log((cond ? 'PASS ' : 'FAIL ') + name); if (!cond) fail++; };

// 每步機制—劇情融合（中英），且 arena 同步
ok('8 steps lessons bilingual', SCRIPT_STEPS.length === 8 && SCRIPT_STEPS.every(s =>
  s.lessonZh.includes('機制：') && s.lessonZh.includes('劇情：') &&
  s.lessonEn.startsWith('Mechanic:') && s.lessonEn.includes('Story:')));
ok('lessons synced to arena', SCRIPT_STEPS.every(s => block.includes(s.lessonZh) && block.includes(s.lessonEn)));
ok('lesson rendered in bar', block.includes('fsLesson') && block.includes('s.lessonZh') && block.includes('s.lessonEn'));
// 進度 x/8 + progressbar
ok('progress math', tutorialProgress(0).label === '1/8' && tutorialProgress(7).percent === 100 &&
  tutorialProgress(99).current === 8 && tutorialProgress(-1).current === 1);
ok('progress bar aria', block.includes('role="progressbar"') && block.includes('aria-valuenow') &&
  block.includes('(SCRIPT.step+1)/FS_STEPS.length*100'));
// 重看入口與計畫
ok('settings replay entry', html.includes('OmniFirstRun.replay()') && html.includes('重看教學 Replay Tutorial'));
ok('replay plan no recount', (() => { const p = replayPlan({ done: true });
  return p.allowed && p.preserveFirstRunState && !p.trackPlayStart && !p.trackTutorialComplete && !p.showUnlock && p.steps === 8; })());
ok('replay blocked while script active', replayPlan({}, true).allowed === false &&
  block.includes('教學進行中，先完成或跳過腳本'));
ok('replay preserves first-run state', block.includes('if(!replay){S.stage=1;save()}') &&
  block.includes('startPractice(true)') && block.includes('replay:replayTutorial'));
ok('replay no duplicate counting', block.includes('重看教學完成（不重複計數）') &&
  block.includes('else if(window.OmniAnalytics)OmniAnalytics.track') &&
  block.includes('if(!replay&&window.OmniAnalytics)'));
ok('replay no unlock popup', block.includes('fresh&&!wasReplay&&!S.done'));
ok('skip anytime in replay', block.includes('已離開重看教學，自由對局') && block.includes('fsSkip'));
ok('script state exposes replay', block.includes('replay:SCRIPT.replay') && block.includes('SCRIPT.replay=!!replay'));
ok('welcome start not replay', block.includes('startPractice(false)'));
ok('canon wording', !block.includes('Planeswalker') && block.includes('Core Bastion'));
ok('no upload', !block.includes('fetch(') && !block.includes('sendBeacon'));
// inline JS syntax
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let syntaxOk = scripts.length > 0;
for (const s of scripts) { try { new Function(s); } catch { syntaxOk = false; } }
ok('inline JS syntax (' + scripts.length + ' blocks)', syntaxOk);
console.log(`tutorial-replay: ${n - fail}/${n} PASS`);
process.exit(fail ? 1 : 0);
