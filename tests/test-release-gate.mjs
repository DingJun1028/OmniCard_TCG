import assert from 'node:assert';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkCiYml, checkItchLogin, checkDeviceQa, checkStarlight, checkZip, evaluateReleaseGate } from '../tools/release-gate.mjs';
import { buildRelease } from '../tools/package-game.mjs';
import { QA_PLAN } from '../tools/device-qa.mjs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const root = new URL('..', import.meta.url).pathname;

/* ci.yml：缺檔 blocked；內容齊但 protection 未驗證仍 blocked；兩者齊才 pass */
ok(checkCiYml(root).status === 'blocked', 'ci.yml 缺檔 blocked 不假裝通過');
const fake = mkdtempSync(join(tmpdir(), 'rg-'));
mkdirSync(join(fake, '.github', 'workflows'), { recursive: true });
writeFileSync(join(fake, '.github', 'workflows', 'ci.yml'),
  'jobs:\n  gate:\n    steps: [{run: node tools/ci-gate.mjs}]\n  package:\n    steps: []\n');
ok(checkCiYml(fake).status === 'blocked', 'protection 未驗證 blocked');
ok(checkCiYml(fake, 'verified').status === 'pass', 'ci.yml+protection pass');
writeFileSync(join(fake, '.github', 'workflows', 'ci.yml'), 'jobs:\n  gate:\n    steps: []\n');
ok(checkCiYml(fake, 'verified').status === 'fail', '缺 package/ci-gate fail');

/* itch 登入：無證據不推定 */
ok(checkItchLogin().status === 'blocked' && checkItchLogin('blocked').status === 'blocked', 'itch 未驗證 blocked');
ok(checkItchLogin('verified').status === 'pass', 'itch 人工驗證 pass');

/* 真機 QA：無證據 not-run，證據齊 pass */
ok(checkDeviceQa({}).status === 'not-run', 'QA 無證據 not-run');
const full = {}; for (const s of QA_PLAN) full[s.id] = { file: `qa-shots/${s.id}-450x920.png`, bytes: 999,
  geometry: { slot: { x: 0, y: 100, width: 450, height: 300 }, pair: { x: 0, y: 850, width: 450, height: 70 }, objectFit: 'contain', touchTarget: { x: 0, y: 100, width: 120, height: 48 }, labels: [{ id: 'etraps', rect: { x: 0, y: 300, width: 450, height: 16 }, fontSize: 11 }, { id: 'envzone', rect: { x: 0, y: 320, width: 450, height: 20 }, fontSize: 12 }] } };
ok(checkDeviceQa(full).status === 'pass', 'QA 證據齊 pass');

/* 星輝定版 */
ok(checkStarlight(root).status === 'pass', '星輝 3=抽1+盾+2 pass');

/* zip：未提供 not-run；新打包 pass；版本不符/竄改 fail */
ok(checkZip({ root }).status === 'not-run', 'zip 未提供 not-run');
const out = mkdtempSync(join(tmpdir(), 'rgzip-'));
buildRelease({ root, out, targets: ['itchio'], version: 'a43b81a00000' });
const zipPath = join(out, 'omnicard-itchio-html.zip');
ok(checkZip({ root, zipPath, expectedVersion: 'a43b81a00000' }).status === 'pass', 'zip 一致 pass');
ok(checkZip({ root, zipPath, expectedVersion: 'deadbeef0000' }).status === 'fail', 'zip 過期版本 fail');
const buf = readFileSync(zipPath); buf[200] ^= 0xff; /* 首檔壓縮資料竄改→CRC/解壓 fail */
const bad = join(out, 'bad.zip'); writeFileSync(bad, buf);
ok(checkZip({ root, zipPath: bad }).status === 'fail', 'zip 竄改 fail');

/* 總判定：現況 blocked 且列阻擋；全證據齊才 ready-for-approval（仍需核准） */
const now = evaluateReleaseGate({ root });
ok(!now.ready && now.verdict === 'blocked' && now.blockers.includes('ci-yml')
  && now.blockers.includes('itch-login') && now.blockers.includes('device-qa'), '現況 blocked 列阻擋');
const ready = evaluateReleaseGate({ root: fake, branchProtection: 'verified', itchLogin: 'verified',
  deviceQaEvidence: full, zipPath, expectedVersion: 'a43b81a00000' });
/* fake 無 docs/arena，星輝與 zip 會 fail——只驗證判定邏輯不假 ready */
ok(!ready.ready, '證據不齊不假 ready');
const docs = readFileSync(join(root, 'docs', 'RELEASE-GATE.md'), 'utf8');
ok(docs.includes('ci.yml') && docs.includes('itch') && docs.includes('not-run') && docs.includes('逐項核准'), 'docs 同步');
console.log(`test-release-gate ${n} assertions PASS verdict-now=${now.verdict} blockers=${now.blockers.join(',')}`);
