import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { ELEMENTS, elementById, chainDraws, reversePostage, sealEchoShield,
  heartbeatHeals, footprintBonus, alphaOmegaReady, applyActive,
  SKILL_BRANCHES, STARTER_NODES, skillPoints, spentPoints, canUnlock, unlockNode,
  resonanceCost, resonanceShield, FACTION_TREES, ALL_FACTION_NODES, factionNodeById,
  factionPoints, factionSpent, canUnlockFaction, unlockFactionNode, highestPassives,
  applyFactionActive, passiveConditionMet } from '../src/elements/omni-elements.mjs';

/* 恰好 20 種、id 唯一、9 自動＋11 主動、中英齊全 */
assert.equal(ELEMENTS.length, 20);
assert.equal(new Set(ELEMENTS.map((e) => e.id)).size, 20);
assert.equal(ELEMENTS.filter((e) => e.kind === 'auto').length, 9);
assert.equal(ELEMENTS.filter((e) => e.kind === 'active').length, 11);
for (const e of ELEMENTS) { assert.ok(e.name && e.en && e.text && e.textEn && e.icon, e.id); }
assert.ok(elementById('alpha-omega'));

/* 自動判定 */
assert.equal(chainDraws(3, false), true); assert.equal(chainDraws(3, true), false);
assert.equal(chainDraws(2, false), false);
assert.equal(reversePostage(0), true); assert.equal(reversePostage(1), false);
assert.equal(sealEchoShield(5), 3); assert.equal(sealEchoShield(2), 2); assert.equal(sealEchoShield(0), 0);
assert.equal(heartbeatHeals(10), true); assert.equal(heartbeatHeals(11), false); assert.equal(heartbeatHeals(0), false);
assert.equal(footprintBonus(3), 1); assert.equal(footprintBonus(2), 0);
assert.equal(alphaOmegaReady(15), true); assert.equal(alphaOmegaReady(16), false);

/* 主動結算 */
const mk = () => ({
  p: { cpu: 10, hp: 12, shield: 0, hand: [{ id: 'A', name: '甲', cost: 5 }, { id: 'B', name: '乙', cost: 1 }],
       deck: [{ id: 'C', name: '丙', cost: 2 }, { id: 'D', name: '丁', cost: 3 }],
       units: [{ id: 'U', name: '單位', atk: 2, hp: 3, curHp: 3, sick: true }], grave: [{ id: 'E', name: '戊', cost: 4 }], traps: [] },
  e: { cpu: 5, hp: 20, shield: 0, hand: [{ id: 'F', name: '己', cost: 6 }], deck: [],
       units: [{ id: 'V', name: '敵', atk: 2, hp: 2, curHp: 2 }], grave: [], traps: [{ id: 'T', name: '陷阱', cost: 1 }] },
});
let s = mk(); let r = applyActive(s, 'devotion-spark');
assert.ok(r.ok && s.p.hand.length === 3 && s.p.grave.some((c) => c.id === 'A'));
s = mk(); r = applyActive(s, 'keyhole');
assert.ok(r.ok && s.e.hand[0].sealed && s.p.cpu === 8);
s = mk(); r = applyActive(s, 'time-mailbox', { rng: () => 0 });
assert.ok(r.ok && s.p.hand.length === 2 && s.p.deck.some((c) => c.id === 'A'));
s = mk(); r = applyActive(s, 'twin-envelope');
assert.ok(r.ok && s.p.hand.filter((c) => c.id === 'B').length === 2 && s.p.cpu === 7);
s = mk(); r = applyActive(s, 'reverse-postmark');
assert.ok(r.ok && s.foeCpuPenalty === 1);
s = mk(); r = applyActive(s, 'shield-stamp');
assert.ok(r.ok && s.p.shield === 3 && s.p.cpu === 9);
s = mk(); r = applyActive(s, 'tailwind-route');
assert.ok(r.ok && s.p.units[0].sick === false);
s = mk(); s.p.units[0].sick = false; r = applyActive(s, 'tailwind-route');
assert.equal(r.ok, false); assert.equal(s.p.cpu, 10, '失敗不扣費');
s = mk(); r = applyActive(s, 'silent-postmark');
assert.ok(r.ok && s.e.traps.length === 0 && s.e.grave.length === 1);
s = mk(); r = applyActive(s, 'return-address');
assert.ok(r.ok && s.p.hand.some((c) => c.id === 'E'));
s = mk(); r = applyActive(s, 'rift-mailbox', { rng: () => 0 });
assert.ok(r.ok && s.e.units.length === 0, '2 傷擊殺 2 血敵單位');
s = mk(); r = applyActive(s, 'alpha-omega');
assert.ok(r.ok && s.p.shield === 5 && s.p.hand.length === 4 && s.p.units[0].tempAtk === 1 && s.p.cpu === 5);
s = mk(); s.p.hp = 20; r = applyActive(s, 'alpha-omega');
assert.equal(r.ok, false); assert.equal(s.p.cpu, 10);
s = mk(); s.p.cpu = 1; r = applyActive(s, 'twin-envelope');
assert.equal(r.reason, 'cpu');
assert.equal(applyActive(mk(), 'postmark-chain').ok, false, '自動元素不可主動施放');

/* 競技場內嵌版與核心同步：20 id 全在、掛鉤存在、index 已載入 */
const arena = readFileSync(new URL('../arena/elements.js', import.meta.url), 'utf8');
for (const e of ELEMENTS) assert.ok(arena.includes(`'${e.id}'`), `arena 缺 ${e.id}`);
for (const hook of ['newGame', 'play', 'endTurn', 'render', 'OmniElements', 'omnicard.elements.v1'])
  assert.ok(arena.includes(hook), `arena 缺掛鉤 ${hook}`);
assert.ok(!/alert\(/.test(arena), '不得使用彈窗 alert');
const index = readFileSync(new URL('../arena/index.html', import.meta.url), 'utf8');
assert.ok(index.includes('<script src="elements.js"></script>'), 'index 未載入 elements.js');
assert.ok(index.indexOf('elements.js') > index.indexOf('spirit.js'), 'elements 應在 spirit 之後載入');

/* 精靈陣營技能樹：5 分支 × 4 階、前置鏈、技能點 */
assert.equal(SKILL_BRANCHES.length, 5);
assert.deepEqual(SKILL_BRANCHES.map((x) => x.id),
  ['olympus', 'asgard', 'heliopolis', 'takamagahara', 'courier']);
const treeIds = SKILL_BRANCHES.flatMap((x) => x.nodes);
assert.equal(treeIds.length, 20); assert.equal(new Set(treeIds).size, 20);
for (const br of SKILL_BRANCHES) br.nodes.forEach((id, i) => {
  const e = elementById(id);
  assert.equal(e.branch, br.id); assert.equal(e.tier, i + 1);
  assert.equal(e.prereq, i ? br.nodes[i - 1] : null);
  assert.equal(e.pointCost, i < 2 ? 1 : 2);
});
assert.equal(skillPoints(1, 0), 3, 'Lv.1 起步 3 點');
assert.equal(skillPoints(8, 10, 1), 13, 'Lv.8＋羈絆10＋真見透鏡');
assert.equal(spentPoints(STARTER_NODES), 0, '初始技能免費');
let unlocked = [...STARTER_NODES];
assert.equal(canUnlock(unlocked, 'time-mailbox', 3).reason, 'prereq', '階3 需前置');
assert.ok(unlockNode(unlocked, 'reverse-postage', 3).ok);
assert.equal(spentPoints(unlocked), 1);
assert.equal(canUnlock(unlocked, 'twin-envelope', 3).reason, 'prereq');
assert.ok(unlockNode(unlocked, 'time-mailbox', 3).ok);
assert.equal(spentPoints(unlocked), 3);
assert.equal(canUnlock(unlocked, 'twin-envelope', 3).reason, 'points', '點數不足');
assert.equal(canUnlock(unlocked, 'reverse-postage', 99).reason, 'learned');
/* 奧義共鳴＋陣營共鳴 */
assert.equal(resonanceCost(3, true), 2); assert.equal(resonanceCost(0, true), 0);
assert.equal(resonanceCost(3, false), 3);
assert.equal(resonanceShield(['postmark-chain', 'reverse-postage', 'seal-echo']), 2);
s = mk(); r = applyActive(s, 'shield-stamp', { resonance: true, factionMatch: true });
assert.ok(r.ok && r.cost === 0 && s.p.cpu === 10 && s.p.shield === 4, '共鳴免費＋陣營護盾');
/* 競技場：技能樹 UI 取代 ✦ 浮動面板，施放在奧義面板 */
assert.ok(!arena.includes('elBtn') && !arena.includes('elPanel'), '✦ 浮動面板已移除');
for (const hook of ['skillTreeZone', 'skillCastZone', 'panel-rpg', 'panel-arts',
  'playSecretArt', 'resonance', 'unlock', 'respec', '精靈陣營技能樹'])
  assert.ok(arena.includes(hook), `arena 缺技能樹 ${hook}`);

/* 每陣營 30 節點：5 陣營 × 3 路線 × 10 階，合計 150＋通用 20＝170 */
assert.equal(FACTION_TREES.length, 5);
for (const t of FACTION_TREES) {
  assert.equal(t.routes.length, 3);
  assert.equal(t.routes.reduce((n, r) => n + r.nodes.length, 0), 30, t.id + ' 應 30 節點');
  for (const r of t.routes) {
    assert.equal(r.nodes.length, 10);
    r.nodes.forEach((nd, i) => {
      assert.equal(nd.tier, i + 1); assert.equal(nd.faction, t.id); assert.equal(nd.route, r.id);
      assert.equal(nd.prereq, i ? r.nodes[i-1].id : null);
      assert.equal(nd.kind, [3,6,9,10].includes(nd.tier) ? 'active' : 'passive');
      assert.ok(nd.name && nd.en && nd.text && nd.textEn);
    });
  }
}
assert.equal(ALL_FACTION_NODES.length, 150);
assert.equal(new Set(ALL_FACTION_NODES.map((x) => x.id)).size, 150);
assert.equal(ELEMENTS.length + ALL_FACTION_NODES.length, 170);
assert.equal(factionPoints(1, 0, 0), 5);
assert.equal(factionPoints(8, 10, 25), 27);
let fu = {};
assert.equal(canUnlockFaction(fu, 'courier-offense-2', 5).reason, 'prereq');
assert.ok(unlockFactionNode(fu, 'courier-offense-1', 5).ok);
assert.ok(unlockFactionNode(fu, 'courier-offense-2', 5).ok);
assert.equal(factionSpent(fu), 2);
assert.equal(highestPassives(['courier-offense-1', 'courier-offense-2']).length, 1, '同路線僅最高階');
assert.equal(highestPassives(['courier-offense-1', 'courier-guard-1']).length, 2);
s = mk(); r = applyFactionActive(s, 'olympus-offense-10', { resonance: true });
assert.ok(r.ok && r.cost === 4 && s.e.units.length === 0, '陣營奧義全體傷害＋共鳴減費');
s = mk(); r = applyFactionActive(s, 'asgard-guard-10');
assert.ok(r.ok && s.p.shield === 6 && s.p.hp === 16 && s.p.cpu === 5);
s = mk(); r = applyFactionActive(s, 'courier-arcane-10');
assert.ok(r.ok && s.p.hand.length === 5, '維度奧義：複製最低費＋抽 2（牌組僅 2）');
assert.equal(applyFactionActive(mk(), 'courier-offense-1').ok, false, '被動不可施放');
/* 陣營相應／互補：每陣營有核心與互補路線、定位齊全、同路線同階效果分化 */
for (const t of FACTION_TREES) {
  assert.ok(t.identity && t.weakness, t.id + ' 需相應核心與互補短板定位');
  const aligns = t.routes.map((x) => x.alignment);
  assert.ok(aligns.includes('core') && aligns.includes('complement'), t.id + ' 需相應＋互補');
  for (const rt of t.routes) {
    assert.ok(rt.role && rt.roleEn, t.id + rt.id + ' 需路線定位');
    for (const nd of rt.nodes) assert.equal(nd.alignment, rt.alignment);
  }
}
for (const br of SKILL_BRANCHES) assert.ok(br.fit && br.fitEn, br.id + ' 通用分支需相應定位');
for (const route of ['offense','guard','arcane']) for (let tier = 1; tier <= 10; tier++) {
  const sigs = FACTION_TREES.map((t) => { const n = t.routes.find((x)=>x.id===route).nodes[tier-1];
    return [n.effect,n.condition||'',n.target||'',n.value,n.cost||0,n.extra||0].join('|'); });
  assert.ok(new Set(sigs).size >= 4, `${route} 階${tier} 五陣營效果應分化：${sigs.join(' / ')}`);
}
/* 分化結算：點殺最高攻、處決最低血、封緘、審判拆陷阱、英靈回歸、郵路傷＋抽、疾風 */
s = mk(); s.e.units.push({ id:'W', name:'強敵', atk:5, hp:9, curHp:9 });
r = applyFactionActive(s, 'olympus-offense-3', { rng: () => 0 });
assert.ok(r.ok && s.e.units.find((u)=>u.id==='W').curHp === 7, '雷霆點殺最高攻');
s = mk(); s.e.units.push({ id:'W', name:'強敵', atk:5, hp:9, curHp:9 });
r = applyFactionActive(s, 'heliopolis-offense-3', { rng: () => 0.99 });
assert.ok(r.ok && s.e.units.length === 1 && s.e.units[0].id === 'W', '日輪處決最低血');
s = mk(); r = applyFactionActive(s, 'olympus-arcane-3');
assert.ok(r.ok && s.e.hand[0].sealed, '神殿封緘控費');
s = mk(); r = applyFactionActive(s, 'heliopolis-guard-3');
assert.ok(r.ok && s.e.traps.length === 0, '審判拆陷阱');
s = mk(); s.e.traps = []; r = applyFactionActive(s, 'heliopolis-guard-3');
assert.ok(r.ok && s.p.shield === 3, '審判無陷阱轉護盾');
s = mk(); r = applyFactionActive(s, 'asgard-arcane-3');
assert.ok(r.ok && s.p.hand.some((c)=>c.id==='E'), '英靈墓地回歸');
s = mk(); r = applyFactionActive(s, 'courier-offense-3', { rng: () => 0 });
assert.ok(r.ok && s.e.units[0].curHp === 1 && s.p.hand.length === 3, '郵路直傷＋抽牌');
s = mk(); r = applyFactionActive(s, 'takamagahara-offense-6');
assert.ok(r.ok && s.p.units[0].sick === false && s.p.units[0].tempAtk === 1, '夜櫻疾風＋攻擊');
s = mk(); r = applyFactionActive(s, 'takamagahara-arcane-3');
assert.ok(r.ok && s.foeCpuPenalty === 1, '霓虹逆轉 CPU');
/* 被動條件 */
s = mk();
assert.equal(passiveConditionMet(factionNodeById('olympus-offense-1'), s), false, '協同需 2 單位');
s.p.units.push({ id:'U2', name:'二', atk:1, hp:1, curHp:1 });
assert.equal(passiveConditionMet(factionNodeById('olympus-offense-1'), s), true);
assert.equal(passiveConditionMet(factionNodeById('heliopolis-guard-1'), s), true, '審判感應陷阱');
assert.equal(passiveConditionMet(factionNodeById('courier-arcane-2'), s), true, '手牌 ≤4 抽濾');
for (const hook of ['FTREES', 'unlockF', 'activateF', '每陣營 30', 'data-ftab', '相應核心', '互補短板', 'condMet'])
  assert.ok(arena.includes(hook), `arena 缺陣營樹 ${hook}`);

/* 170 節點圖示皆不同 */
const allIcons=[...ELEMENTS.map((e)=>e.icon),...ALL_FACTION_NODES.map((n)=>n.icon)];
assert.equal(allIcons.length,170);
assert.equal(new Set(allIcons).size,170,'170 節點圖示須全數不同');
for (const n of ALL_FACTION_NODES) assert.ok(n.icon.startsWith('<svg'), n.id+' 應為 SVG 圖示');
assert.ok(arena.includes('factionNodeIcon'),'arena 缺圖示產生器');
assert.ok(!arena.includes('每局 1 次。'),'主動文案不得重複每局 1 次孤行');
assert.ok(arena.includes('padding-right:64px'),'技能樹須避讓精靈浮動鈕');

console.log('test-omni-elements: spirit faction skill tree 170 nodes (20 generic + 30x5) OK');
