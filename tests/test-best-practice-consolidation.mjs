/* 最佳實踐集合整併守衛 2026-12-17：六面向登記表 vs arena 實際不變量。 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { CANON, BATTLEFIELD, MODES, OPS, auditConsolidation } from '../src/canon/best-practice.mjs';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const arena = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');

ok(CANON.standard.main === 30 && CANON.standard.legalPool === 192, 'standard 30/192');
ok(CANON.starlight.cost === 3 && CANON.starlight.draw === 1 && CANON.starlight.shield === 2, 'starlight 3=draw1+shield2');
ok(CANON.caduceusHeal === 2 && CANON.illustrationPct === 48, 'caduceus/illustration canon');
ok(BATTLEFIELD.zones.length === 8 && BATTLEFIELD.zones[3] === 'environment', 'battlefield zone order');
ok(MODES.includes('standard') && MODES.includes('legacy-dc01') && MODES.length === 11, 'modes registry');
ok(OPS.ciGate === 'gate' && OPS.eagerBudgetBytes === 780000, 'ops gate/budget');
const audit = auditConsolidation(arena);
ok(audit.ok, 'arena consolidation audit: ' + audit.failed.join(','));
ok(auditConsolidation('<html></html>').ok === false, 'audit fail-closed on empty');
ok(arena.includes("e.key==='e'||e.key==='E'"), 'E key end turn');
ok(arena.includes("closest('input,textarea,select')"), 'typing guard');
console.log(`test-best-practice-consolidation ok: ${n} assertions`);
