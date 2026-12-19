#!/usr/bin/env node
/* 效能預算（docs/PERF-BUDGET.md）：首屏 eager / 懶載 lazy 量測與門檻。
   eager = arena/index.html + index 同步 <script src>；lazy = thumbs 分片 + spirit-art。
   不改數值、圖片等比例不變形（contain/cover + aspect-ratio 由 test 守）。 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const BUDGET = {
  indexBytes: 520_000, eagerBytes: 780_000, eagerGzipBytes: 260_000,
  lazyShardBytes: 600_000, arenaTotalBytes: 9_900_000, // 2026-12-20 英雄輯高解析（懶載分片，首屏 eager 不變）
};
export function measure(root = ROOT) {
  const index = readFileSync(join(root, 'arena/index.html'));
  const srcs = [...index.toString('utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
  const eagerFiles = ['arena/index.html', ...srcs.map(s => 'arena/' + s)];
  const eager = eagerFiles.reduce((a, f) => a + statSync(join(root, f)).size, 0);
  const eagerGzip = eagerFiles.reduce((a, f) => a + gzipSync(readFileSync(join(root, f))).length, 0);
  const shards = readdirSync(join(root, 'arena/thumbs')).map(f => ({ f, bytes: statSync(join(root, 'arena/thumbs', f)).size }));
  const lazy = shards.reduce((a, s) => a + s.bytes, 0) + statSync(join(root, 'arena/spirit-art.js')).size;
  const arenaTotal = readdirSync(join(root, 'arena'), { recursive: true })
    .filter(f => !statSync(join(root, 'arena', f)).isDirectory())
    .reduce((a, f) => a + statSync(join(root, 'arena', f)).size, 0);
  return { indexBytes: index.length, eagerFiles, eagerBytes: eager, eagerGzipBytes: eagerGzip,
    lazyBytes: lazy, lazyShards: shards.length, maxShard: Math.max(...shards.map(s => s.bytes)), arenaTotalBytes: arenaTotal };
}
export function check(m, b = BUDGET) {
  return [
    ['index', m.indexBytes, b.indexBytes], ['eager 首屏', m.eagerBytes, b.eagerBytes],
    ['eager gzip', m.eagerGzipBytes, b.eagerGzipBytes], ['最大懶載分片', m.maxShard, b.lazyShardBytes],
    ['arena 總量', m.arenaTotalBytes, b.arenaTotalBytes],
  ].map(([label, value, limit]) => ({ label, value, limit, ok: value <= limit }));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const m = measure(), rows = check(m);
  if (process.argv.includes('--json')) console.log(JSON.stringify({ ...m, rows }, null, 2));
  else { console.log(`首屏 eager ${m.eagerBytes} B（gzip ${m.eagerGzipBytes} B，${m.eagerFiles.length} 檔）｜懶載 ${m.lazyBytes} B（${m.lazyShards} 分片+spirit-art）｜arena 總量 ${m.arenaTotalBytes} B`);
    for (const r of rows) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.label} ${r.value} <= ${r.limit}`); }
  if (rows.some(r => !r.ok)) process.exit(1);
}
