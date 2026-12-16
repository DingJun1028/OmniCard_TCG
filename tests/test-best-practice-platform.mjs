import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const arena=readFileSync(new URL('../arena/index.html',import.meta.url),'utf8');
const gallery=readFileSync(new URL('../gallery/index.html',import.meta.url),'utf8');
for(const [name,html] of [['arena',arena],['gallery',gallery]]){
  assert.match(html,/Content-Security-Policy/,name+' CSP');
  assert.match(html,/object-src 'none'/,name+' object-src');
  assert.match(html,/:focus-visible/,name+' focus visible');
  assert.match(html,/prefers-reduced-motion:reduce/,name+' reduced motion');
  assert.match(html,/decoding="async"/,name+' async image decode');
  assert.doesNotMatch(html,/\beval\s*\(/,name+' no eval');
}
assert.match(arena,/class="skiplink" href="#battlefield"/);
assert.match(arena,/aria-label="主要功能"/);
assert.match(arena,/aria-current/);
assert.match(arena,/function sanitizeReplay/);
assert.match(arena,/REPLAY=d\.steps;replayIdx=d\.step;replayLocked=true/); // 回放分享深化：v2 定點解碼＋落地鎖定
assert.match(gallery,/type="search"/);
assert.match(gallery,/id="n" role="status" aria-live="polite"/);
assert.match(gallery,/role="dialog" aria-modal="true"/);
console.log('best-practice platform ok');
