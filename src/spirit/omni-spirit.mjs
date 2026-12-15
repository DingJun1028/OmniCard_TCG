/* 萬能精靈 Omni Spirit — 嚮導 AI 核心邏輯（純函式，競技場內嵌版同步 arena/spirit.js；規格 docs/OMNI-SPIRIT.md）
   職責：初次教學、出牌提示、關鍵詞提示、隨進度變聰明（智慧階級）、RPG 養成、
   選陣營（信物相隨＋陣營風格）、裝備能力（影響戰局，單人／本地模式）。
   正典用字：主堡／封緘（Seal）／奉獻／JunAiKey。 */

export const SPIRIT_KEY = 'omnicard.spirit.v1';
export const SPIRIT_EQUIP_SLOTS = 2;
/* 強化：Lv.8 起裝備欄 3 件 */
export const spiritEquipSlots = (state) => (spiritLevel(state?.xp || 0).level >= 8 ? 3 : SPIRIT_EQUIP_SLOTS);

/* 陣營：與競技場 FACTIONS（SLG 同盟）同名；信物＝隨身徽記，風格＝配色與語氣，perk＝開局小幅戰局效果 */
export const SPIRIT_FACTIONS = [
  { id: 'olympus', name: '奧林匹斯', token: '⚡', tokenName: '雷霆橄欖枝', color: '#d4af37', color2: '#1e3a8a',
    style: '白金神殿・雷霆與榮光', voice: '莊重而明亮', perk: { kind: 'shield', amount: 1 },
    perkText: '開局主堡護盾 +1' },
  { id: 'asgard', name: '阿斯嘉', token: 'ᚱ', tokenName: '盧恩霜紋', color: '#7dd3fc', color2: '#0f2a43',
    style: '霜藍英靈殿・盧恩與寒鐵', voice: '沉穩而堅定', perk: { kind: 'firstUnitHp', amount: 1 },
    perkText: '本局首個單位生命 +1' },
  { id: 'heliopolis', name: '太陽城', token: '☀', tokenName: '日輪金環', color: '#f59e0b', color2: '#451a03',
    style: '金橙日輪・審判與新生', voice: '溫暖而篤定', perk: { kind: 'heal', amount: 2 },
    perkText: '主堡生命首次降至 15 以下時回復 2（每局一次）' },
  { id: 'takamagahara', name: '高天原', token: '⛩', tokenName: '鳥居櫻紋', color: '#f9a8d4', color2: '#3b1030',
    style: '櫻粉霓虹・鳥居與夜櫻', voice: '輕盈而敏捷', perk: { kind: 'cpu', amount: 1 },
    perkText: '首回合 CPU +1' },
  { id: 'courier', name: '維度信使', token: '✉', tokenName: '信使紋', color: '#2dd4bf', color2: '#042f2e',
    style: '深青信使紋・維度之間', voice: '親切而可靠', perk: { kind: 'draw', amount: 1 },
    perkText: '開局多抽 1 張（手牌 6）' },
];
export const factionById = id => SPIRIT_FACTIONS.find(f => f.id === id) || SPIRIT_FACTIONS[4];

/* 裝備能力：以精靈等級解鎖，最多裝備 2 件（Lv.8 起 3 件）；效果皆為每局有限次數，避免壓過卡牌本身 */
export const SPIRIT_EQUIPMENT = [
  { id: 'truth-lens', name: '真見透鏡', icon: '◎', unlockLevel: 1, kind: 'insight',
    text: '提示升級：額外警示敵方陷阱區與嘲諷阻擋（智慧階級 +1 階判定）；角色技能樹 +1 技能點' },
  { id: 'overclock-core', name: '超頻核心', icon: '⬢', unlockLevel: 2, kind: 'cpu', amount: 1,
    text: '首回合 CPU +1（與高天原陣營效果可疊加）' },
  { id: 'aegis-charm', name: '護盾信符', icon: '⬣', unlockLevel: 3, kind: 'shield', amount: 3,
    text: '開局主堡護盾 +3' },
  { id: 'wing-boots', name: '疾行翼靴', icon: '🪽', unlockLevel: 4, kind: 'firstUnitHaste',
    text: '本局首個單位獲得速攻（可立即攻擊）' },
  { id: 'seal-breaker', name: '破封鑰', icon: '🔑', unlockLevel: 5, kind: 'unseal',
    text: '每局一次：自動解除手牌 1 張封緘（費用回復）' },
  { id: 'bastion-heart', name: '主堡之心', icon: '♥', unlockLevel: 6, kind: 'heal', amount: 4, threshold: 10,
    text: '主堡生命首次降至 10 以下時回復 4（每局一次）' },
];
export const equipmentById = id => SPIRIT_EQUIPMENT.find(e => e.id === id) || null;

/* 智慧階級：隨等級與對局進度變聰明；提示深度逐階開放 */
export const INTEL_TIERS = [
  { tier: 1, name: '初醒', needLevel: 1, needGames: 0, desc: '指出可打出的牌與基本攻擊' },
  { tier: 2, name: '明辨', needLevel: 3, needGames: 3, desc: '斬殺線、嘲諷阻擋、陷阱警示' },
  { tier: 3, name: '謀略', needLevel: 5, needGames: 10, desc: '費用曲線、奧義／覺醒時機、環境取代警告' },
  { tier: 4, name: '全知', needLevel: 8, needGames: 25, desc: '全盤評估分數與替代方案排序' },
];

export function spiritNew() {
  return { version: 1, xp: 0, faction: 'courier', equipped: [], tutorialDone: false,
    hintsUsed: 0, games: 0, wins: 0, bond: 0, battleEffects: true, updatedAt: null };
}
export function spiritLevel(xp) {
  let lv = 1, rest = Math.max(0, xp | 0);
  while (rest >= 80 * lv) { rest -= 80 * lv; lv++; }
  return { level: lv, into: rest, need: 80 * lv };
}
export function intelTier(state) {
  const lv = spiritLevel(state.xp).level;
  const bonus = (state.equipped || []).includes('truth-lens') ? 1 : 0;
  let t = INTEL_TIERS[0];
  for (const x of INTEL_TIERS) if (lv >= x.needLevel && (state.games || 0) >= x.needGames) t = x;
  return INTEL_TIERS[Math.min(INTEL_TIERS.length - 1, INTEL_TIERS.indexOf(t) + bonus)];
}
export function unlockedEquipment(state) {
  const lv = spiritLevel(state.xp).level;
  return SPIRIT_EQUIPMENT.filter(e => lv >= e.unlockLevel);
}
export function toggleEquip(state, id) {
  const eq = equipmentById(id);
  if (!eq) return { ok: false, reason: '未知裝備' };
  if (spiritLevel(state.xp).level < eq.unlockLevel) return { ok: false, reason: '需精靈 Lv.' + eq.unlockLevel };
  const cur = state.equipped || (state.equipped = []);
  const i = cur.indexOf(id);
  if (i >= 0) { cur.splice(i, 1); return { ok: true, equipped: [...cur] }; }
  const slots = spiritEquipSlots(state);
  if (cur.length >= slots) return { ok: false, reason: '裝備欄已滿（' + slots + ' 件），先卸下一件' };
  cur.push(id);
  return { ok: true, equipped: [...cur] };
}
/* 開局戰局效果彙總（競技場於 newGame 後套用；battleEffects 關閉時全為 0） */
export function openingEffects(state) {
  const out = { shield: 0, cpu: 0, draw: 0, firstUnitHp: 0, firstUnitHaste: false,
    unseal: false, heals: [] };
  if (!state || state.battleEffects === false) return out;
  const apply = (kind, amount, threshold) => {
    if (kind === 'shield') out.shield += amount || 0;
    else if (kind === 'cpu') out.cpu += amount || 0;
    else if (kind === 'draw') out.draw += amount || 0;
    else if (kind === 'firstUnitHp') out.firstUnitHp += amount || 0;
    else if (kind === 'firstUnitHaste') out.firstUnitHaste = true;
    else if (kind === 'unseal') out.unseal = true;
    else if (kind === 'heal') out.heals.push({ amount: amount || 0, threshold: threshold ?? 15 });
  };
  const f = factionById(state.faction);
  apply(f.perk.kind, f.perk.amount, f.perk.kind === 'heal' ? 15 : undefined);
  for (const id of state.equipped || []) {
    const e = equipmentById(id);
    if (e && spiritLevel(state.xp).level >= e.unlockLevel) apply(e.kind, e.amount, e.threshold);
  }
  return out;
}
export function spiritGainXp(state, amount) {
  const before = spiritLevel(state.xp).level;
  state.xp = Math.max(0, (state.xp | 0) + (amount | 0));
  const after = spiritLevel(state.xp).level;
  return { level: after, leveledUp: after > before };
}

/* 關鍵詞詞彙：提示者逐詞解釋（中英） */
export const KEYWORD_GLOSSARY = {
  '速攻': ['打出當回合即可攻擊。', 'Can attack the turn it is played.'],
  '先攻': ['攻擊時先造成傷害；若擊殺對方，不受反擊。', 'Deals damage first; no counter if it kills.'],
  '貫穿': ['多餘傷害穿透至主堡。', 'Excess damage carries through to the Core Bastion.'],
  '帷幕': ['不可被指定為攻擊／效果目標（依卡面）。', 'Cannot be targeted (per card text).'],
  '嘲諷': ['敵方單位必須先攻擊嘲諷單位。', 'Enemy units must attack Taunt first.'],
  '飛行': ['只能被飛行或遠程單位阻擋／攻擊（依卡面）。', 'Only blocked by Flying/ranged (per card text).'],
  '滯空': ['停留空中，規則同飛行系（依卡面）。', 'Airborne; flying-family rules (per card text).'],
  '敏捷': ['可額外行動／攻擊（依卡面）。', 'Extra action/attack (per card text).'],
  '封緘': ['Seal：被封緘的牌費用 +2（或依卡面延遲）。', 'Seal: sealed card costs +2 (or delayed per text).'],
  '覺醒': ['本體在場＋付費姿態切換，保留已受傷害。', 'Base in play + pay to stance-shift; damage taken is kept.'],
  '奧義': ['六式奧義獨立牌組，每副 1 張，施放後移出對局。', 'Secret Art: separate deck, 1 per deck, removed after casting.'],
  '護盾': ['主堡護盾先吸收普通傷害；真實傷害無視護盾。', 'Bastion Shield absorbs normal damage first; true damage ignores it.'],
  '真實傷害': ['無視護盾直接扣主堡生命。', 'Ignores Shield, hits Bastion Health directly.'],
  '奉獻': ['Devotion：奉獻換取效果（母牌 [-X] 奉獻換取神器）。', 'Devotion: devote to gain an effect.'],
  'JunAiKey': ['不可被攻擊指定；以忠誠值施放能力。', 'Cannot be attacked; abilities use Loyalty.'],
  '主堡': ['Core Bastion：生命歸零即敗；空抽亦敗。', 'Core Bastion: at 0 Health you lose; empty draw also loses.'],
  'CPU': ['每回合運算點，上限隨回合成長至 10；出牌付費。', 'Per-turn compute, grows to 10; pay to play cards.'],
  '陷阱': ['蓋放於陷阱區，條件達成時自動觸發。', 'Set face-down; triggers automatically when its condition is met.'],
  '環境': ['全場共用 1 張，新環境取代舊環境進墓地。', 'Shared by both sides; a new one replaces the old.'],
};
export function keywordsIn(cards) {
  const found = [];
  for (const c of cards || []) {
    const hay = ((c.kw || '') + ' ' + (c.text || '') + ' ' + (c.type || ''));
    for (const k of Object.keys(KEYWORD_GLOSSARY)) if (hay.includes(k) && !found.includes(k)) found.push(k);
  }
  return found;
}

/* 初次教學步驟（嚮導逐步帶玩家認識介面；可跳過、可重播） */
export const TUTORIAL_STEPS = [
  { id: 'welcome', zh: '我是萬能精靈，你的嚮導。點我隨時取得出牌提示；我會隨你的進度變聰明，也能養成、選陣營、裝備能力。',
    en: 'I am the Omni Spirit, your guide. Tap me anytime for play hints; I grow smarter as you progress.' },
  { id: 'bastion', zh: '上方是對手主堡，下方是我方主堡。主堡生命歸零即分勝負；護盾會先吸收普通傷害。',
    en: 'Enemy Bastion on top, yours below. At 0 Health the game ends; Shield absorbs normal damage first.' },
  { id: 'cpu', zh: 'CPU 是每回合的費用，上限逐回合成長。點手牌即可打出（費用不足會有非彈窗提示）。',
    en: 'CPU is your per-turn cost, growing each turn. Tap a hand card to play it.' },
  { id: 'attack', zh: '選我方單位，再點敵方單位或「攻擊主堡」。速攻可立即攻擊；嘲諷必須先打。',
    en: 'Select your unit, then tap an enemy unit or Attack Bastion. Haste attacks at once; Taunt must be attacked first.' },
  { id: 'zones', zh: '陷阱蓋放後自動觸發；環境全場共用 1 張；奧義與覺醒在下方「奧義・覺醒」面板。',
    en: 'Traps trigger automatically; Environment is shared; Secret Arts and Awakening live in their panel.' },
  { id: 'finish', zh: '沒事可做時按「結束回合」。到「信使」面板可選我的陣營、裝備能力並養成我。祝首勝！',
    en: 'End your turn when done. In the Courier panel, choose my faction, equip abilities, and raise me. Good luck!' },
];

/* 出牌提示引擎：輸入盤面快照，依智慧階級回傳排序建議（純函式，可測）
   snap: {cpu, hand:[{name,cost,atk,hp,kw,type,sealed}], myUnits:[{name,atk,curHp,sick,atkd,kw}],
          foeUnits:[{name,atk,curHp,kw}], foeHp, foeShield, foeTraps, myHp, secretReady, awakeningReady} */
const KW_SCORE = { '速攻': 1.2, '先攻': 1, '貫穿': 0.8, '帷幕': 0.8, '嘲諷': 0.8, '飛行': 0.6, '滯空': 0.6, '敏捷': 0.8 };
export function cardScore(c) {
  let s = (c.atk || 0) + (c.hp || 0) * 0.9 - (c.cost || 0) * 0.4;
  for (const [k, v] of Object.entries(KW_SCORE)) if ((c.kw || '').includes(k)) s += v;
  if ((c.type || '').includes('陷阱')) s += 1.5;
  if ((c.type || '').includes('環境')) s += 1;
  return Math.round(s * 10) / 10;
}
export function spiritHints(snap, tier) {
  const t = typeof tier === 'number' ? tier : (tier && tier.tier) || 1;
  const hints = [];
  const ready = (snap.myUnits || []).filter(u => !u.sick && !u.atkd && (u.atk || 0) > 0);
  const readyAtk = ready.reduce((a, u) => a + (u.atk || 0), 0);
  const foeTotal = (snap.foeHp || 0) + (snap.foeShield || 0);
  const taunts = (snap.foeUnits || []).filter(u => (u.kw || '').includes('嘲諷'));
  if (t >= 2 && readyAtk > 0 && readyAtk >= foeTotal && !taunts.length)
    hints.push({ kind: 'lethal', score: 100, zh: '斬殺線！可攻擊單位總攻 ' + readyAtk + ' ≥ 對手主堡＋護盾 ' + foeTotal + '，全軍攻擊主堡。',
      en: 'Lethal! Ready attack ' + readyAtk + ' ≥ enemy Bastion+Shield ' + foeTotal + '. Attack the Bastion.' });
  const playable = (snap.hand || []).map((c, i) => ({ c, i, eff: c.cost + (c.sealed ? 2 : 0) }))
    .filter(x => x.eff <= (snap.cpu || 0)).sort((a, b) => cardScore(b.c) - cardScore(a.c));
  if (playable.length) {
    const top = playable[0];
    hints.push({ kind: 'play', score: 60 + cardScore(top.c), handIndex: top.i,
      zh: '建議打出「' + top.c.name + '」（費 ' + top.eff + (top.c.atk || top.c.hp ? '，' + (top.c.atk || 0) + '/' + (top.c.hp || 0) : '') + '）' +
        (t >= 3 && playable[1] ? '；替代：「' + playable[1].c.name + '」' : '') + '。',
      en: 'Play "' + top.c.name + '" (cost ' + top.eff + ').' });
    if (t >= 3) {
      const spend = playable.reduce((a, x) => a + x.eff, 0);
      if (spend < (snap.cpu || 0)) hints.push({ kind: 'curve', score: 30,
        zh: '費用曲線：可打出的牌共費 ' + spend + '，CPU 將剩 ' + ((snap.cpu || 0) - spend) + '，可考慮保留奧義／覺醒費用。',
        en: 'Curve: playable cards cost ' + spend + ' total; CPU left over.' });
    }
  } else if ((snap.hand || []).length) {
    const cheapest = Math.min(...snap.hand.map(c => c.cost + (c.sealed ? 2 : 0)));
    hints.push({ kind: 'wait', score: 20, zh: '手牌最便宜需 ' + cheapest + ' 費，目前 CPU ' + (snap.cpu || 0) + '，先攻擊或結束回合累積 CPU。',
      en: 'Cheapest card needs ' + cheapest + '; you have ' + (snap.cpu || 0) + ' CPU. Attack or end turn.' });
  }
  if (ready.length && !hints.some(h => h.kind === 'lethal'))
    hints.push({ kind: 'attack', score: 50, zh: '有 ' + ready.length + ' 個單位可攻擊（總攻 ' + readyAtk + '）' +
      (taunts.length ? '，但須先處理嘲諷「' + taunts[0].name + '」。' : '，可攻擊主堡或交換敵方單位。'),
      en: ready.length + ' unit(s) can attack (total ' + readyAtk + ')' + (taunts.length ? '; Taunt blocks first.' : '.') });
  if (t >= 2 && (snap.foeTraps || 0) > 0)
    hints.push({ kind: 'trap', score: 45, zh: '警示：對手陷阱區有 ' + snap.foeTraps + ' 張，攻擊／出牌可能觸發，先用低價值單位探路。',
      en: 'Warning: enemy has ' + snap.foeTraps + ' set Trap(s); probe with a low-value unit first.' });
  if (t >= 3 && snap.secretReady)
    hints.push({ kind: 'secret', score: 55, zh: '六式奧義已可打出，到「奧義・覺醒」面板確認時機。',
      en: 'Your Secret Art is ready; check the Arts panel.' });
  if (t >= 3 && snap.awakeningReady)
    hints.push({ kind: 'awakening', score: 55, zh: '覺醒條件已達成（本體在場），可姿態切換並保留已受傷害。',
      en: 'Awakening is available; stance-shift keeps damage taken.' });
  if (t >= 4) {
    const board = (snap.myUnits || []).reduce((a, u) => a + (u.atk || 0) + (u.curHp || 0), 0)
      - (snap.foeUnits || []).reduce((a, u) => a + (u.atk || 0) + (u.curHp || 0), 0);
    hints.push({ kind: 'eval', score: 10, zh: '全盤評估：場面差 ' + (board >= 0 ? '+' : '') + board +
      '（我方單位攻血總和－敵方），主堡 ' + (snap.myHp || 0) + ' vs ' + (snap.foeHp || 0) + '。',
      en: 'Evaluation: board diff ' + board + ', Bastions ' + (snap.myHp || 0) + ' vs ' + (snap.foeHp || 0) + '.' });
  }
  if (!hints.length)
    hints.push({ kind: 'end', score: 5, zh: '目前沒有明顯好棋，結束回合讓 CPU 成長。', en: 'No clear play; end the turn to grow CPU.' });
  return hints.sort((a, b) => b.score - a.score);
}
