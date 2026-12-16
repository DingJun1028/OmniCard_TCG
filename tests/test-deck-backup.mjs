// 牌組 ID 匯入匯出：8 套備份／匯入預覽計畫／分享落地預覽（docs/DECK-ID.md）
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { deckId, normalizeSlots, exportSlotsBackup, parseSlotsBackup, importSlotsPlan,
  encodeDeckCode, decodeDeckCode, shareLandingPreview } from '../src/decks/deck-id.mjs';
let n = 0; const t = (fn) => { fn(); n++; };
const A = { 'courier:DC01-001': 30 }, B = { 'dc01:DC01-001': 30 };
const slots = normalizeSlots([{ name: '甲', counts: A }, null,
  { name: '乙', counts: B, format: 'legacy' }]);
const backup = exportSlotsBackup(slots, '2026-12-17T00:00:00Z');
t(() => assert.equal(backup.kind, 'omnicard-deckslots'));
t(() => assert.equal(backup.slots.length, 8));
t(() => assert.equal(backup.slots[0].id, deckId(A)));
t(() => assert.ok(backup.checksum));
t(() => { const p = parseSlotsBackup(JSON.stringify(backup));
  assert.ok(p.ok); assert.equal(p.filled, 2); assert.equal(p.slots[2].format, 'legacy'); });
t(() => assert.equal(parseSlotsBackup('not json').ok, false));
t(() => assert.equal(parseSlotsBackup({ kind: 'x', v: 1, slots: [] }).ok, false));
t(() => assert.equal(parseSlotsBackup({ ...backup, v: 2 }).ok, false)); // 未來版本拒絕
t(() => { const bad = JSON.parse(JSON.stringify(backup)); bad.slots[0].counts['courier:DC01-001'] = 29;
  assert.equal(parseSlotsBackup(bad).ok, false); }); // checksum/ID 不符
t(() => { const bad = { kind: 'omnicard-deckslots', v: 1,
    slots: [{ name: 'x', format: 'standard', id: 'OMNI-DK-XXXXXXXX', counts: A }] };
  assert.equal(parseSlotsBackup(bad).ok, false); }); // ID 與內容不符
// 匯入計畫：fill 不覆寫、replace 覆寫＋清空、same 不動
const cur = normalizeSlots([{ name: '舊', counts: B }, { name: '甲', counts: A }]);
t(() => { const plan = importSlotsPlan(cur, backup.slots, 'fill');
  assert.equal(plan.summary.skipped >= 1, true);
  assert.equal(plan.next[0].name, '舊'); // 衝突不覆寫
  assert.equal(plan.next[2].name, '乙'); }); // 空槽填入
t(() => { const plan = importSlotsPlan(cur, backup.slots, 'replace');
  assert.equal(plan.next[0].name, '甲'); assert.equal(plan.summary.overwrite, 1);
  assert.equal(plan.summary.clear, 1); assert.equal(plan.summary.fill, 1); });
t(() => { const plan = importSlotsPlan(cur, [null, null], 'replace');
  assert.equal(plan.summary.clear, 2); assert.equal(plan.next[0], null); });
// 分享碼 v2：format+ID 往返；v1 舊碼相容標示
const code = encodeDeckCode({ name: '乙', counts: B, format: 'legacy' });
t(() => { const d = decodeDeckCode(code);
  assert.ok(d.ok && d.complete && d.format === 'legacy' && d.id === deckId(B, 'legacy')); });
t(() => { const v1 = 'OMNI-DECK-1.' + Buffer.from(JSON.stringify({ v: 1, name: '舊', main: A })).toString('base64url');
  const d = decodeDeckCode(v1); assert.ok(d.ok && d.legacyCode && d.format === 'standard'); });
t(() => assert.equal(decodeDeckCode('OMNI-DECK-1.%%%').ok, false));
t(() => { const d = JSON.parse(Buffer.from(code.slice(12), 'base64url').toString());
  d.id = 'OMNI-DK-XXXXXXXX';
  const bad = 'OMNI-DECK-1.' + Buffer.from(JSON.stringify(d)).toString('base64url');
  assert.equal(decodeDeckCode(bad).ok, false); });
// 落地預覽：ref=deck 才預覽，挑戰連結不攔截
t(() => { const p = shareLandingPreview('?ref=deck&deck=' + code);
  assert.ok(p.ok && p.name === '乙' && p.code === code); });
t(() => assert.equal(shareLandingPreview('?ref=share&challenge=1&deck=' + code), null));
t(() => assert.equal(shareLandingPreview('?ref=deck&deck=bad').ok, false));
// arena 接線
const lazy = readFileSync(new URL('../arena/deck-id.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
for (const s of ['匯出 8 套備份', 'data-dk-import', '填空匯入（不覆寫）', '覆蓋全部匯入',
  '分享牌組預覽', '存入空槽', 'omnicard-deckslots', 'landingPreview'])
  t(() => assert.ok(lazy.includes(s), s));
t(() => assert.ok(!lazy.includes('fetch(') && !lazy.includes('sendBeacon')));
for (const s of ['d.v>2', "format:bformat()"]) t(() => assert.ok(html.includes(s), s));
console.log(`test-deck-backup ${n} assertions PASS`);
