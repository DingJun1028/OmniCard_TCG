#!/usr/bin/env node
/* 遊戲包裝整合器：單一入口產出全部發布包，統一 manifest/sha256/驗證。
   目標：
     itchio   arena/ → dist/omnicard-itchio-html.zip（index.html 在 zip 根，browser-play）
     pages    arena/+gallery/ → dist/pages/ 目錄＋dist/omnicard-pages.zip（Pages/Altare 鏡像）
     offline  arena/ → dist/omnicard-offline.zip（omnicard-arena/ 資料夾＋離線說明）
   用法：node tools/package-game.mjs [--target all|itchio|pages|offline] [--out dist]
         node tools/package-game.mjs --dry-run            只列計畫不寫檔
         node tools/package-game.mjs --verify <distDir>   依 release-manifest.json 回讀驗證
   產物可重現：固定 DOS 時間戳、排序檔案、manifest 不含時間；版本取 GITHUB_SHA 前 12 碼。
   上傳/發布不在本工具範圍：itch.io 上傳取代＋重勾 browser-play＋Save 仍逐項核准。 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, relative, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { buildZip, verifyZip, crc32 } from './package-itchio.mjs';

export { crc32 };
export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
export const TARGETS = ['itchio', 'pages', 'offline'];

export function collectFiles(root, sub) {
  const base = join(root, sub);
  if (!existsSync(base)) throw new Error(`來源不存在：${sub}/`);
  const walk = (dir) => readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])).sort();
  return walk(base).map((p) => ({
    name: relative(base, p).split('\\').join('/'),
    data: readFileSync(p),
  }));
}

/* index.html 靜態本地引用（src/href）必須存在於 arena/，缺檔即阻擋打包，避免上線破圖。
   只檢查 HTML 標記本身：註解與 <script>/<style> 內文先剔除（保留開頭標籤的 src），
   模板字串／動態組字（如 src="${...}"、src="{{...}}"）不是靜態檔案引用，不誤報缺檔。 */
export function parseRefs(html) {
  const markup = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<(?:script|style)\b[^>]*>)[\s\S]*?(<\/(?:script|style)\s*>)/gi, '$1$2');
  const refs = new Set();
  for (const m of markup.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
    const ref = m[1].split(/[?#]/)[0];
    if (!ref || /^(https?:|data:|mailto:|#|\/\/)/i.test(ref)) continue;
    if (/[\s<>{}$`'"+]/.test(ref)) continue; /* 動態模板／組字，執行期才決定路徑 */
    refs.add(ref.replace(/^\.\//, ''));
  }
  return [...refs].sort();
}

export function preflight(root) {
  const arena = collectFiles(root, 'arena');
  const names = new Set(arena.map((f) => f.name));
  if (!names.has('index.html')) throw new Error('arena/index.html 不存在');
  const index = arena.find((f) => f.name === 'index.html').data.toString('utf8');
  const missing = parseRefs(index).filter((r) => !names.has(r));
  if (missing.length) throw new Error(`arena/index.html 引用缺檔：${missing.join(', ')}`);
  return { arena, refs: parseRefs(index) };
}

const manifestFor = (name, version, files) => ({
  name, version, fileCount: files.length,
  files: files.map((f) => ({ path: f.name, size: f.data.length, sha256: sha256(f.data) })),
});
const withManifest = (name, version, files) => [
  ...files,
  { name: 'manifest.json', data: Buffer.from(JSON.stringify(manifestFor(name, version, files), null, 2)) },
];

export function planTargets(root, targets = TARGETS) {
  const { arena } = preflight(root);
  const plans = [];
  for (const t of targets) {
    if (t === 'itchio') plans.push({ target: t, file: 'omnicard-itchio-html.zip', entries: arena, manifestName: 'omnicard-itchio-html' });
    else if (t === 'offline') plans.push({
      target: t, file: 'omnicard-offline.zip', manifestName: 'omnicard-offline',
      entries: [
        ...arena.map((f) => ({ name: `omnicard-arena/${f.name}`, data: f.data })),
        { name: 'omnicard-arena/README-OFFLINE.txt', data: Buffer.from(
          '萬能卡牌 TCG 競技場（離線包）\n解壓後以瀏覽器開啟 omnicard-arena/index.html 即可遊玩；\n若瀏覽器阻擋本機檔案載入，請在 omnicard-arena/ 目錄啟動任一靜態伺服器後開啟。\n') },
      ],
    });
    else if (t === 'pages') {
      const gallery = existsSync(join(root, 'gallery')) ? collectFiles(root, 'gallery') : [];
      plans.push({
        target: t, file: 'omnicard-pages.zip', dir: 'pages', manifestName: 'omnicard-pages',
        entries: [
          { name: 'index.html', data: Buffer.from('<!doctype html><meta charset="utf-8"><title>萬能卡牌 TCG</title><meta http-equiv="refresh" content="0; url=arena/"><a href="arena/">進入競技場</a>\n') },
          ...arena.map((f) => ({ name: `arena/${f.name}`, data: f.data })),
          ...gallery.map((f) => ({ name: `gallery/${f.name}`, data: f.data })),
        ],
      });
    } else throw new Error(`未知 target：${t}（可用 ${TARGETS.join('|')}）`);
  }
  return plans;
}

/* zip 逐檔 CRC＋必要檔檢查（offline 包 index 在子資料夾，不適用 verifyZip 的根目錄規則）。 */
export function verifyZipEntries(buf, required) {
  const names = []; let i = 0;
  while (i + 30 <= buf.length && buf.readUInt32LE(i) === 0x04034b50) {
    const method = buf.readUInt16LE(i + 8), crc = buf.readUInt32LE(i + 14);
    const compLen = buf.readUInt32LE(i + 18), nameLen = buf.readUInt16LE(i + 26), extraLen = buf.readUInt16LE(i + 28);
    const name = buf.subarray(i + 30, i + 30 + nameLen).toString('utf8');
    const comp = buf.subarray(i + 30 + nameLen + extraLen, i + 30 + nameLen + extraLen + compLen);
    const data = method === 8 ? inflateRawSync(comp) : comp;
    if (crc32(data) !== crc) throw new Error(`CRC 不符：${name}`);
    names.push(name); i += 30 + nameLen + extraLen + compLen;
  }
  for (const r of required) if (!names.includes(r)) throw new Error(`zip 缺必要檔：${r}`);
  return names;
}
const REQUIRED = {
  itchio: ['index.html', 'manifest.json'],
  pages: ['index.html', 'arena/index.html', 'manifest.json'],
  offline: ['omnicard-arena/index.html', 'omnicard-arena/README-OFFLINE.txt', 'manifest.json'],
};

export function buildRelease({ root, out, targets = TARGETS, version = (process.env.GITHUB_SHA || 'local').slice(0, 12), dryRun = false }) {
  const plans = planTargets(root, targets);
  const summary = plans.map((p) => ({ target: p.target, file: p.file, fileCount: p.entries.length + 1 }));
  if (dryRun) return { dryRun: true, version, targets: summary };
  mkdirSync(out, { recursive: true });
  const built = [];
  for (const p of plans) {
    const entries = withManifest(p.manifestName, version, p.entries);
    const zip = buildZip(entries);
    verifyZipEntries(zip, REQUIRED[p.target]);
    if (p.target === 'itchio') verifyZip(zip); /* 與既有 itch.io 打包驗證交叉確認 */
    writeFileSync(join(out, p.file), zip);
    if (p.dir) { /* pages 另產目錄版，供鏡像直接同步 */
      const dirPath = join(out, p.dir);
      rmSync(dirPath, { recursive: true, force: true });
      for (const e of entries) {
        mkdirSync(dirname(join(dirPath, e.name)), { recursive: true });
        writeFileSync(join(dirPath, e.name), e.data);
      }
    }
    built.push({ target: p.target, file: p.file, size: zip.length, sha256: sha256(zip), fileCount: entries.length });
  }
  const release = { name: 'omnicard-release', version, targets: built };
  writeFileSync(join(out, 'release-manifest.json'), JSON.stringify(release, null, 2));
  return release;
}

/* 回讀驗證：release-manifest 逐包 sha256/大小＋zip CRC/index/manifest，任一不符即 throw。 */
export function verifyRelease(out) {
  const release = JSON.parse(readFileSync(join(out, 'release-manifest.json'), 'utf8'));
  for (const t of release.targets) {
    const buf = readFileSync(join(out, t.file));
    if (buf.length !== t.size) throw new Error(`${t.file} 大小不符：${buf.length} ≠ ${t.size}`);
    if (sha256(buf) !== t.sha256) throw new Error(`${t.file} sha256 不符`);
    const names = verifyZipEntries(buf, REQUIRED[t.target] || ['manifest.json']);
    if (names.length !== t.fileCount) throw new Error(`${t.file} 檔數不符：${names.length} ≠ ${t.fileCount}`);
  }
  return release;
}

function main() {
  const args = process.argv.slice(2);
  const root = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
  const opt = (flag, fallback) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : fallback; };
  if (args[0] === '--verify') {
    const release = verifyRelease(resolve(args[1] || join(root, 'dist')));
    console.log(`verify OK：${release.targets.length} 包，version=${release.version}`);
    return;
  }
  const targetArg = opt('--target', 'all');
  const targets = targetArg === 'all' ? TARGETS : targetArg.split(',');
  const out = resolve(opt('--out', join(root, 'dist')));
  const result = buildRelease({ root, out, targets, dryRun: args.includes('--dry-run') });
  if (result.dryRun) {
    for (const t of result.targets) console.log(`[dry-run] ${t.target} → ${t.file}（${t.fileCount} 檔）`);
    return;
  }
  for (const t of result.targets) console.log(`${t.target} → ${join(out, t.file)}：${t.size} B，${t.fileCount} 檔，sha256=${t.sha256}`);
  console.log(`release-manifest.json 已寫入（version=${result.version}）；上傳/發布仍需逐項核准。`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
