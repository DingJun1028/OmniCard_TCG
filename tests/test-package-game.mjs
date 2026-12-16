/* 遊戲包裝整合器測試：合成 fixture，不依賴真實 arena 內容。 */
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { parseRefs, preflight, planTargets, buildRelease, verifyRelease, verifyZipEntries, TARGETS } from '../tools/package-game.mjs';

let passed = 0;
const ok = (label, fn) => { fn(); passed++; console.log(`PASS ${label}`); };

function fixture({ missingRef = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'omnicard-pack-'));
  mkdirSync(join(root, 'arena', 'thumbs'), { recursive: true });
  mkdirSync(join(root, 'gallery'), { recursive: true });
  writeFileSync(join(root, 'arena', 'index.html'),
    `<title>萬能卡牌</title><script src="app.js"></script><img src="thumbs/a.txt">` +
    '<script>el.innerHTML = `<img src="${card.thumb}">`;</script>' +
    `<a href="https://example.com/x">ext</a>${missingRef ? '<script src="nope.js"></script>' : ''}`);
  writeFileSync(join(root, 'arena', 'app.js'), 'console.log(1)');
  writeFileSync(join(root, 'arena', 'thumbs', 'a.txt'), 'thumb');
  writeFileSync(join(root, 'gallery', 'index.html'), '<title>圖鑑</title>');
  return root;
}

ok('parseRefs 只留本地引用', () => {
  assert.deepEqual(parseRefs('<script src="./a.js?v=1"></script><a href="https://x.y/">e</a><img src="b.png#s">'), ['a.js', 'b.png']);
});
ok('parseRefs 不誤報模板字串與動態組字', () => {
  const html = '<script src="app.js"></script>' +
    '<script>el.innerHTML = `<img src="${card.thumb}">`;' +
    "x.src = 'thumbs/' + id + '.png'; y.innerHTML = '<img src=\"dyn.png\">';</script>" +
    '<img src="{{thumb}}"><!-- <img src="commented.png"> --><img src="real.png">';
  assert.deepEqual(parseRefs(html), ['app.js', 'real.png']);
});
ok('preflight 通過完整 fixture', () => {
  const { arena, refs } = preflight(fixture());
  assert.equal(arena.length, 3);
  assert.deepEqual(refs, ['app.js', 'thumbs/a.txt']);
});
ok('preflight 缺引用檔即阻擋', () => {
  assert.throws(() => preflight(fixture({ missingRef: true })), /引用缺檔.*nope\.js/);
});
ok('planTargets 三目標齊全', () => {
  const plans = planTargets(fixture());
  assert.deepEqual(plans.map((p) => p.target), TARGETS);
  assert.ok(plans[0].entries.some((e) => e.name === 'index.html'));
  assert.ok(plans[1].entries.some((e) => e.name === 'gallery/index.html'));
  assert.ok(plans[2].entries.some((e) => e.name === 'omnicard-arena/README-OFFLINE.txt'));
});
ok('未知 target 報錯', () => assert.throws(() => planTargets(fixture(), ['steam']), /未知 target/));

const root = fixture();
const out = join(root, 'dist');
ok('dry-run 不寫檔', () => {
  const r = buildRelease({ root, out, dryRun: true });
  assert.equal(r.dryRun, true);
  assert.equal(existsSync(out), false);
});
let release;
ok('buildRelease 產三包＋release-manifest', () => {
  release = buildRelease({ root, out, version: 'testver12345' });
  assert.equal(release.targets.length, 3);
  for (const t of release.targets) assert.ok(existsSync(join(out, t.file)), t.file);
  assert.ok(existsSync(join(out, 'release-manifest.json')));
  assert.ok(existsSync(join(out, 'pages', 'arena', 'index.html')));
  assert.ok(existsSync(join(out, 'pages', 'gallery', 'index.html')));
});
ok('verifyRelease 回讀通過', () => {
  const r = verifyRelease(out);
  assert.equal(r.version, 'testver12345');
});
ok('itchio zip index 在根目錄', () => {
  const names = verifyZipEntries(readFileSync(join(out, 'omnicard-itchio-html.zip')), ['index.html', 'manifest.json']);
  assert.ok(names.includes('app.js'));
});
ok('可重現：同輸入同 sha256', () => {
  const out2 = join(root, 'dist2');
  const again = buildRelease({ root, out: out2, version: 'testver12345' });
  assert.deepEqual(again.targets.map((t) => t.sha256), release.targets.map((t) => t.sha256));
});
ok('竄改 zip 被 verifyRelease 抓出', () => {
  appendFileSync(join(out, 'omnicard-offline.zip'), 'x');
  assert.throws(() => verifyRelease(out), /大小不符|sha256 不符/);
});
ok('單一 target 只產一包', () => {
  const out3 = join(root, 'dist3');
  const r = buildRelease({ root, out: out3, targets: ['itchio'] });
  assert.equal(r.targets.length, 1);
  assert.equal(existsSync(join(out3, 'omnicard-pages.zip')), false);
});

console.log(`\ntest-package-game：${passed}/${passed} PASS`);
