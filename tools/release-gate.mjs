#!/usr/bin/env node
/* 發布門檻總檢（docs/RELEASE-GATE.md）：ci.yml／itch 登入／真機 QA／星輝／zip 一致性。
   自動證據與人工證據分離：登入、branch protection、截圖未提供證據一律 blocked/not-run，
   絕不推定通過；本工具只檢查，不合併、不上傳、不發布。 */
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { inflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { evaluateEvidence } from './device-qa.mjs';
import { collectFiles } from './package-game.mjs';
import { crc32 } from './package-itchio.mjs';
import { STARLIGHT_COST, spendStarlight } from '../src/traps/traps.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const item = (id, label, status, detail, action) => ({ id, label, status, detail, ...(action ? { action } : {}) });

export function checkCiYml(root = ROOT, branchProtection = 'unknown') {
  const p = join(root, '.github', 'workflows', 'ci.yml');
  if (!existsSync(p)) return item('ci-yml', 'CI workflow', 'blocked',
    '.github/workflows/ci.yml 不存在（GitHub App 無法推送 workflow）',
    'DingJun 經 GitHub 網頁加入 ci.yml，確認 Actions gate 綠燈後設為 branch protection required check');
  const y = readFileSync(p, 'utf8');
  const missing = [
    [/^\s{2}gate:/m, 'gate job'], [/ci-gate\.mjs/, 'tools/ci-gate.mjs'],
    [/^\s{2}package:/m, 'package job'],
  ].filter(([re]) => !re.test(y)).map(([, n]) => n);
  if (missing.length) return item('ci-yml', 'CI workflow', 'fail', `ci.yml 缺：${missing.join('、')}`);
  if (branchProtection !== 'verified') return item('ci-yml', 'CI workflow', 'blocked',
    'ci.yml 內容齊，但 branch protection required check=gate 未提供驗證證據',
    '於 GitHub 設定確認 gate 為 required check 後以 --branch-protection verified 重跑');
  return item('ci-yml', 'CI workflow', 'pass', 'ci.yml gate/package 齊，required check 已驗證');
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
    r.verdict === 'pass' ? undefined : '依 tools/device-qa.mjs 計畫實跑六槽位截圖，證據 JSON 以 --device-qa-evidence 傳入');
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
  return {
    ready: blockers.length === 0,
    verdict: blockers.length === 0 ? 'ready-for-approval' : 'blocked',
    checks, blockers: blockers.map((c) => c.id),
    note: 'ready 只代表可送 DingJun 核准發布；合併／上傳／發布仍逐項核准，本工具不執行',
  };
}

function main() {
  const args = process.argv.slice(2);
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
    console.log(`\n發布門檻：${result.verdict}${result.blockers.length ? `（阻擋：${result.blockers.join('、')}）` : ''}\n${result.note}`);
  }
  if (!result.ready) process.exit(1);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
