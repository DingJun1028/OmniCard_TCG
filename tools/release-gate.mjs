#!/usr/bin/env node
/* 發布門檻總檢（docs/RELEASE-GATE.md）：ci.yml／itch 登入／真機 QA／星輝／zip 一致性。
   自動證據與人工證據分離：登入、branch protection、截圖未提供證據一律 blocked/not-run，
   絕不推定通過；本工具只檢查，不合併、不上傳、不發布。 */
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { inflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { evaluateEvidence, QA_PLAN } from './device-qa.mjs';
import { collectFiles } from './package-game.mjs';
import { crc32 } from './package-itchio.mjs';
import { STARLIGHT_COST, spendStarlight } from '../src/traps/traps.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const item = (id, label, status, detail, action) => ({ id, label, status, detail, ...(action ? { action } : {}) });


/* ci.yml 正典範本（階段A G1 同步源）：DingJun 網頁貼上須與此逐字一致（正規化換行/尾空白後比對），
   漂移即 fail 明示，不推定等效。--print-ci-yml 可輸出範本供貼上。 */
export const EXPECTED_CI_YML = `name: CI
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  gate:
    name: gate
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: 測試＋syntax＋smoke 門檻
        run: node tools/ci-gate.mjs
  package:
    name: package-itchio
    needs: gate
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: 打包 itch.io zip（manifest＋sha256）
        run: node tools/package-itchio.mjs --out dist/omnicard-itchio-html.zip
      - name: 驗證 zip
        run: node tools/package-itchio.mjs --verify dist/omnicard-itchio-html.zip
      - uses: actions/upload-artifact@v4
        with:
          name: omnicard-itchio-html
          path: dist/omnicard-itchio-html.zip
          if-no-files-found: error
`;
export const normalizeYml = (y) => String(y ?? '').replace(/\r\n/g, '\n').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').trim() + '\n';
export function ciYmlSync(y) {
  const actual = normalizeYml(y), expected = normalizeYml(EXPECTED_CI_YML);
  const required = [
    [/^name: CI$/m, 'name: CI'], [/pull_request:/, 'pull_request 觸發'], [/branches: \[main\]/, 'push main 觸發'],
    [/permissions:\n  contents: read/, 'permissions contents:read'], [/^\s{2}gate:/m, 'gate job'],
    [/^\s{4}name: gate$/m, 'required check 名 gate'], [/ci-gate\.mjs/, 'tools/ci-gate.mjs'],
    [/^\s{2}package:/m, 'package job'], [/needs: gate/, 'package needs gate'],
    [/package-itchio\.mjs --verify/, 'zip 驗證步'], [/upload-artifact@v4/, 'upload-artifact'],
    [/node-version: 22/g, 'node 22'],
  ];
  const missing = required.filter(([re]) => !re.test(actual)).map(([, n]) => n);
  return { exact: actual === expected, missing,
    expectedSha256: sha256(Buffer.from(expected)), actualSha256: sha256(Buffer.from(actual)) };
}

export function checkCiYml(root = ROOT, branchProtection = 'unknown') {
  const p = join(root, '.github', 'workflows', 'ci.yml');
  if (!existsSync(p)) return item('ci-yml', 'CI workflow', 'blocked',
    `.github/workflows/ci.yml 不存在（GitHub App 無法推送 workflow）；正典範本 sha256=${ciYmlSync('').expectedSha256.slice(0, 12)}…`,
    'DingJun 經 GitHub 網頁貼上正典範本（node tools/release-gate.mjs --print-ci-yml），確認 Actions gate 綠燈後設 branch protection required check=gate');
  const sync = ciYmlSync(readFileSync(p, 'utf8'));
  if (sync.missing.length) return item('ci-yml', 'CI workflow', 'fail', `ci.yml 缺：${sync.missing.join('、')}`,
    '以正典範本整檔覆蓋後重跑；不逐行猜補');
  if (!sync.exact) return item('ci-yml', 'CI workflow', 'fail',
    `ci.yml 與正典範本漂移（實際 sha256=${sync.actualSha256.slice(0, 12)}… ≠ 正典 ${sync.expectedSha256.slice(0, 12)}…）`,
    '以 --print-ci-yml 輸出整檔覆蓋同步，或先修訂正典範本再同步；漂移不推定等效');
  if (branchProtection !== 'verified') return item('ci-yml', 'CI workflow', 'blocked',
    'ci.yml 與正典範本一致，但 branch protection required check=gate 未提供驗證證據',
    '於 GitHub 設定確認 gate 為 required check 後以 --branch-protection verified 重跑');
  return item('ci-yml', 'CI workflow', 'pass', 'ci.yml 與正典一致，required check 已驗證');
}

export function checkItchLogin(status = 'unknown') {
  if (status === 'verified') return item('itch-login', 'itch.io 登入', 'pass', '人工驗證登入成功（證據由操作者提供）');
  return item('itch-login', 'itch.io 登入', 'blocked',
    status === 'blocked' ? '登入目前失敗（帳密或 GitHub 連結待修）' : '未提供登入成功證據，不推定已登入',
    'DingJun 修復 Secure Vault 帳密或 itch.io↔GitHub 連結，登入 edit 頁成功後以 --itch-login verified 重跑；上傳仍逐項核准');
}

export function checkDeviceQa(evidence = {}) {
  const r = evaluateEvidence(evidence);
  return item('device-qa', '真機 QA 450×920', r.verdict === 'pass' ? 'pass' : r.verdict,
    `${r.pass}/${r.total} 槽位通過；${r.note}`,
    r.verdict === 'pass' ? undefined : '依 tools/device-qa.mjs 計畫實跑九槽位截圖（含環境/陷阱/單位區檔字槽），證據 JSON 以 --device-qa-evidence 傳入');
}

export function checkStarlight(root = ROOT) {
  const docPath = join(root, 'docs', 'STARLIGHT-SIM.md');
  const doc = existsSync(docPath) ? readFileSync(docPath, 'utf8') : '';
  const got = spendStarlight({ starlight: 3 });
  const ok = STARLIGHT_COST === 3 && got?.draw === 1 && got?.bastionShield === 2 && got?.remaining === 0
    && spendStarlight({ starlight: 2 }) === null && doc.includes('定版') && doc.includes('3=抽1+盾+2');
  return item('starlight', '星輝定版', ok ? 'pass' : 'fail',
    ok ? '3=抽1+盾+2 實作與正典一致，不足 3 不可兌換' : '星輝實作或正典與定版 3=抽1+盾+2 不一致');
}

/* 解析 zip local headers（打包器產物格式），逐檔 CRC＋解壓。 */
export function readZipEntries(buf) {
  const out = new Map(); let i = 0;
  while (i + 30 <= buf.length && buf.readUInt32LE(i) === 0x04034b50) {
    const method = buf.readUInt16LE(i + 8), crc = buf.readUInt32LE(i + 14);
    const compLen = buf.readUInt32LE(i + 18), nameLen = buf.readUInt16LE(i + 26), extraLen = buf.readUInt16LE(i + 28);
    const name = buf.subarray(i + 30, i + 30 + nameLen).toString('utf8');
    const comp = buf.subarray(i + 30 + nameLen + extraLen, i + 30 + nameLen + extraLen + compLen);
    const data = method === 8 ? inflateRawSync(comp) : Buffer.from(comp);
    if (crc32(data) !== crc) throw new Error(`CRC 不符：${name}`);
    out.set(name, data); i += 30 + nameLen + extraLen + compLen;
  }
  if (!out.size) throw new Error('zip 無可解析條目');
  return out;
}

export function checkZip({ root = ROOT, zipPath, expectedVersion } = {}) {
  if (!zipPath) return item('zip', 'zip 一致性', 'not-run', '未提供 zip 路徑',
    '打包後以 --zip <path> --expected-version <main 前12碼> 重跑；打包≠上傳');
  try {
    const buf = readFileSync(zipPath);
    const entries = readZipEntries(buf);
    if (!entries.has('index.html')) throw new Error('index.html 不在 zip 根目錄');
    if (!entries.has('manifest.json')) throw new Error('zip 缺 manifest.json');
    const manifest = JSON.parse(entries.get('manifest.json').toString('utf8'));
    if (expectedVersion && manifest.version !== expectedVersion)
      throw new Error(`manifest version=${manifest.version} ≠ 預期 ${expectedVersion}（zip 過期，須重打包）`);
    const arena = new Map(collectFiles(root, 'arena').map((f) => [f.name, f.data]));
    const listed = new Set();
    for (const f of manifest.files || []) {
      listed.add(f.path);
      const data = entries.get(f.path);
      if (!data) throw new Error(`manifest 列檔不在 zip：${f.path}`);
      if (data.length !== f.size || sha256(data) !== f.sha256) throw new Error(`manifest 雜湊不符：${f.path}`);
      const src = arena.get(f.path);
      if (!src || sha256(src) !== f.sha256) throw new Error(`與目前 arena/ 不一致：${f.path}（zip 過期，須重打包）`);
    }
    for (const name of arena.keys()) if (!listed.has(name)) throw new Error(`arena 檔未入 zip：${name}`);
    for (const name of entries.keys()) if (name !== 'manifest.json' && !listed.has(name)) throw new Error(`zip 多出未列檔：${name}`);
    return item('zip', 'zip 一致性', 'pass',
      `${entries.size} 檔、${buf.length} B、version=${manifest.version}、CRC/manifest/arena 逐檔一致、sha256=${sha256(buf)}`);
  } catch (e) {
    return item('zip', 'zip 一致性', 'fail', e.message, '以目前 main 重打包並驗證後重跑；不上傳');
  }
}

export function evaluateReleaseGate(opts = {}) {
  const checks = [
    checkCiYml(opts.root, opts.branchProtection),
    checkItchLogin(opts.itchLogin),
    checkDeviceQa(opts.deviceQaEvidence),
    checkStarlight(opts.root),
    checkZip(opts),
  ];
  const blockers = checks.filter((c) => c.status !== 'pass');
  const stageAIds = ['ci-yml', 'itch-login', 'device-qa'];
  return {
    ready: blockers.length === 0,
    verdict: blockers.length === 0 ? 'ready-for-approval' : 'blocked',
    mainVersion: opts.expectedVersion || null,
    summary: { pass: checks.length - blockers.length, total: checks.length,
      blocked: checks.filter((c) => c.status === 'blocked').length,
      notRun: checks.filter((c) => c.status === 'not-run').length,
      fail: checks.filter((c) => c.status === 'fail').length },
    /* 里程碑階段A（發布門清零）預期 vs 實際快照：供建設表交叉比對，不自動改表 */
    stageA: { expected: 'G1 ci.yml+required check、G2 itch 登入+上傳公開驗證、G3 真機 QA 九槽位全 pass',
      actual: stageAIds.map((id) => { const c = checks.find((x) => x.id === id); return `${id}=${c.status}`; }).join('、'),
      cleared: stageAIds.every((id) => checks.find((x) => x.id === id)?.status === 'pass'),
      qaSlots: QA_PLAN.length,
      next: '階段A清零後進階段B M4 冷啟動（回饋30份/首次完成率基準）；完成前先給下一階段計畫' },
    checks, blockers: blockers.map((c) => c.id),
    note: 'ready 只代表可送 DingJun 核准發布；合併／上傳／發布仍逐項核准，本工具不執行',
  };
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--print-ci-yml')) { process.stdout.write(EXPECTED_CI_YML); return; }
  const opt = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
  const evidencePath = opt('--device-qa-evidence');
  const result = evaluateReleaseGate({
    zipPath: opt('--zip') ? resolve(opt('--zip')) : undefined,
    expectedVersion: opt('--expected-version'),
    itchLogin: opt('--itch-login'),
    branchProtection: opt('--branch-protection'),
    deviceQaEvidence: evidencePath ? JSON.parse(readFileSync(resolve(evidencePath), 'utf8')) : {},
  });
  if (args.includes('--json')) console.log(JSON.stringify(result, null, 2));
  else {
    for (const c of result.checks) console.log(`${c.status.toUpperCase().padEnd(7)} ${c.label}：${c.detail}${c.action ? `\n        → ${c.action}` : ''}`);
    console.log(`階段A 預期：${result.stageA.expected}\n階段A 實際：${result.stageA.actual}（QA ${result.stageA.qaSlots} 槽）\n下一階段：${result.stageA.next}`);
    console.log(`\n發布門檻：${result.verdict}${result.blockers.length ? `（阻擋：${result.blockers.join('、')}）` : ''}\n${result.note}`);
  }
  if (!result.ready) process.exit(1);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
