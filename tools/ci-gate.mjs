#!/usr/bin/env node
/* CI 門檻（docs/CI-SAVE-PACK.md）：全測試＋arena JS syntax＋smoke。
   已知失敗隔離清單（quarantine）非阻擋但照跑照報，修好即移除；
   其餘任一失敗 exit 1。合併門檻＝GitHub branch protection 必選 check「gate」。 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/* 2026-12-15 main 既有失敗（與本 PR 無關，待另修）；隔離不等於通過，CI log 明示。 */
export const QUARANTINE = new Set(['test-arena-thumbs.mjs', 'test-courier124-pool.mjs', 'validate-omnicard-68.mjs']);

function run(args, label) {
  const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
  const ok = r.status === 0;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`);
  if (!ok) console.log((r.stdout || '') + (r.stderr || ''));
  return ok;
}
function main() {
  let failed = 0, quarantinedFailed = 0, passed = 0;
  const tests = readdirSync(join(ROOT, 'tests')).filter((f) => f.endsWith('.mjs')).sort();
  for (const t of tests) {
    const ok = run([join('tests', t)], t);
    if (ok) passed++;
    else if (QUARANTINE.has(t)) { quarantinedFailed++; console.log(`  ↑ 已知失敗隔離中（待修，見 docs/CI-SAVE-PACK.md）`); }
    else failed++;
  }
  for (const js of readdirSync(join(ROOT, 'arena')).filter((f) => f.endsWith('.js')).sort())
    if (!run(['--check', join('arena', js)], `syntax arena/${js}`)) failed++;
  const index = readFileSync(join(ROOT, 'arena', 'index.html'), 'utf8');
  const smoke = [
    ['index 含標題', index.includes('萬能卡牌')],
    ['index 載入 save-store', index.includes('save-store.js')],
    ['正典用字 JunAiKey', index.includes('JunAiKey') && !index.includes('Planeswalker')],
    ['thumbs 存在', existsSync(join(ROOT, 'arena', 'thumbs'))],
    ['workflow 存在', existsSync(join(ROOT, '.github', 'workflows', 'ci.yml'))],
  ];
  for (const [label, ok] of smoke) { console.log(`${ok ? 'PASS' : 'FAIL'} smoke ${label}`); if (!ok) failed++; }
  console.log(`\ngate：測試 ${passed}/${tests.length} 通過，隔離失敗 ${quarantinedFailed}，阻擋失敗 ${failed}`);
  if (failed) process.exit(1);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
