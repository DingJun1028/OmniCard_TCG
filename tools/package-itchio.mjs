#!/usr/bin/env node
/* itch.io 打包自動化：arena/ 內容置於 zip 根目錄（index.html 在根），
   附 manifest.json（版本＋逐檔 sha256/大小），固定時間戳使產物可重現。
   用法：node tools/package-itchio.mjs [--out dist/omnicard-itchio-html.zip]
         node tools/package-itchio.mjs --verify <zip> */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ARENA = join(ROOT, 'arena');
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
export function crc32(buf) { let c = 0xffffffff; for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]).sort();
}
export function buildZip(entries) { /* entries: [{name, data:Buffer}]，deflate＋固定 DOS 時間 2026-01-01 */
  const chunks = [], central = []; let offset = 0;
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8'), crc = crc32(data), comp = deflateRawSync(data, { level: 9 });
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x800, 6);
    local.writeUInt16LE(8, 8); local.writeUInt16LE(0, 10); local.writeUInt16LE(0x5c21, 12);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    chunks.push(local, nameBuf, comp);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x800, 8); cen.writeUInt16LE(8, 10); cen.writeUInt16LE(0x5c21, 14);
    cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(comp.length, 20); cen.writeUInt32LE(data.length, 24);
    cen.writeUInt16LE(nameBuf.length, 28); cen.writeUInt32LE(offset, 42);
    central.push(cen, nameBuf);
    offset += local.length + nameBuf.length + comp.length;
  }
  const cenBuf = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cenBuf.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...chunks, cenBuf, end]);
}
export function verifyZip(buf) {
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
  if (!names.includes('index.html')) throw new Error('index.html 不在 zip 根目錄');
  if (!names.includes('manifest.json')) throw new Error('缺 manifest.json');
  return names;
}
function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--verify') { const names = verifyZip(readFileSync(args[1])); console.log(`verify OK：${names.length} 檔，index.html 在根目錄`); return; }
  const outIdx = args.indexOf('--out');
  const out = outIdx >= 0 ? args[outIdx + 1] : join(ROOT, 'dist', 'omnicard-itchio-html.zip');
  const files = walk(ARENA).map((p) => ({ name: relative(ARENA, p).split('\\').join('/'), data: readFileSync(p) }));
  if (!files.some((f) => f.name === 'index.html')) throw new Error('arena/index.html 不存在');
  const manifest = {
    name: 'omnicard-itchio-html', version: (process.env.GITHUB_SHA || 'local').slice(0, 12),
    builtFrom: 'arena/', fileCount: files.length,
    files: files.map((f) => ({ path: f.name, size: f.data.length, sha256: sha256(f.data) })),
  };
  const zip = buildZip([...files, { name: 'manifest.json', data: Buffer.from(JSON.stringify(manifest, null, 2)) }]);
  verifyZip(zip);
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, zip);
  console.log(`${out}：${zip.length} B，${files.length + 1} 檔（含 manifest），sha256=${sha256(zip)}，version=${manifest.version}`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
