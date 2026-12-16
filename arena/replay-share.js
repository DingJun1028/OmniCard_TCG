/* 回放分享深化（同步 src/share/replay-share.mjs；docs/REPLAY-SHARE.md）：v2 定點連結＋逐步機制劇情解說＋亮點；舊連結相容。 */
(function(){'use strict';
// 逐步解說＝機制（差分推導）＋劇情（維度信使郵路）融合，中英雙語；不改規則/數值/存檔。
const REPLAY_MAX_STEPS = 500;
const num = (v) => (Number.isFinite(+v) ? +v : 0);
const str = (v, n) => String(v ?? '').slice(0, n);
const units = (v) => (Array.isArray(v)
  ? v.slice(0, 12).map((u) => ({ name: str(u && u.name, 80), atk: num(u && u.atk), hp: num(u && u.hp) }))
  : []);

function sanitizeReplaySteps(d) {
  if (!Array.isArray(d)) return [];
  return d.slice(-REPLAY_MAX_STEPS).filter((x) => x && typeof x === 'object').map((x) => ({
    turn: num(x.turn), php: num(x.php), ehp: num(x.ehp),
    pshield: num(x.pshield), eshield: num(x.eshield),
    cpu: str(x.cpu, 20), pUnits: units(x.pUnits), eUnits: units(x.eUnits),
    hand: num(x.hand), log: str(x.log, 300), seed: num(x.seed) >>> 0,
  }));
}

const b64urlEncode = (s) => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const b64urlDecode = (s) => {
  const bin = atob(String(s).replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

function encodeReplayPayload(steps, opts = {}) {
  const clean = sanitizeReplaySteps(steps);
  const step = Math.max(0, Math.min(clean.length - 1, Math.floor(Number(opts.step) || 0)));
  const seed = clean.length ? (clean[0].seed >>> 0) : 0;
  return b64urlEncode(JSON.stringify({ v: 2, seed, step: clean.length ? step : 0, steps: clean }));
}

function replayShareUrl(base, steps, opts = {}) {
  const u = new URL(base);
  u.searchParams.set('ref', 'replay');
  u.hash = 'replay=' + encodeReplayPayload(steps, opts);
  return u.toString();
}

// 回傳 {steps, step, seed, version}；壞連結/未來版本回空，不猜、不拋錯。
function decodeReplayHash(hash) {
  const empty = { steps: [], step: 0, seed: 0, version: 0 };
  const m = /^#replay=([A-Za-z0-9_-]+)$/.exec(String(hash || ''));
  if (!m) return empty;
  try {
    const d = JSON.parse(b64urlDecode(m[1]));
    if (Array.isArray(d)) { // 舊版裸陣列
      const steps = sanitizeReplaySteps(d);
      return { steps, step: 0, seed: steps.length ? steps[0].seed : 0, version: 1 };
    }
    if (!d || typeof d !== 'object' || d.v !== 2 || !Array.isArray(d.steps)) return empty;
    const steps = sanitizeReplaySteps(d.steps);
    const step = Math.max(0, Math.min(steps.length - 1, Math.floor(Number(d.step) || 0)));
    return { steps, step: steps.length ? step : 0, seed: num(d.seed) >>> 0, version: 2 };
  } catch { return empty; }
}

const names = (list) => list.map((u) => u.name);
function diffNames(prev, cur) {
  const bag = [...prev];
  const added = [];
  for (const n of cur) { const i = bag.indexOf(n); if (i >= 0) bag.splice(i, 1); else added.push(n); }
  return { added, removed: bag };
}

// 逐步解說：以與前一步的差分分類，機制句＋劇情句融合（正典：主堡 Core Bastion、封緘 Seal、奉獻 Devotion）。
function stepCommentary(steps, idx, lang = 'zh') {
  const clean = sanitizeReplaySteps(steps);
  const i = Math.max(0, Math.min(clean.length - 1, Math.floor(Number(idx) || 0)));
  const cur = clean[i];
  if (!cur) return { kind: 'empty', zh: '', en: '', text: '' };
  const prev = i > 0 ? clean[i - 1] : null;
  const en = lang === 'en';
  const pick = (zh, e) => (en ? e : zh);
  let kind = 'quiet', mechZh = '', mechEn = '', storyZh = '', storyEn = '';
  if (!prev) {
    kind = 'opening';
    mechZh = `開局：主堡 ${cur.php}／${cur.ehp}，手牌 ${cur.hand} 張，種子 ${cur.seed} 鎖定洗牌。`;
    mechEn = `Opening: Core Bastions ${cur.php}/${cur.ehp}, ${cur.hand} cards in hand, seed ${cur.seed} locks the shuffle.`;
    storyZh = '維度郵局開門，信使把第一封信壓上郵路——這一局的命運自種子寫定。';
    storyEn = 'The Dimensional Post Office opens; the courier seals the first letter onto the route — this match is written by its seed.';
  } else {
    const dPhp = cur.php - prev.php, dEhp = cur.ehp - prev.ehp;
    const dPsh = cur.pshield - prev.pshield, dEsh = cur.eshield - prev.eshield;
    const pDiff = diffNames(names(prev.pUnits), names(cur.pUnits));
    const eDiff = diffNames(names(prev.eUnits), names(cur.eUnits));
    const summoned = [...pDiff.added, ...eDiff.added];
    const fallen = [...pDiff.removed, ...eDiff.removed];
    const finale = cur.php <= 0 || cur.ehp <= 0;
    if (finale) {
      kind = 'finale';
      const win = cur.ehp <= 0 && cur.php > 0;
      mechZh = win ? `終局：敵方主堡歸零（${prev.ehp}→${cur.ehp}），斬殺成立。` : `終局：我方主堡歸零（${prev.php}→${cur.php}），防線告破。`;
      mechEn = win ? `Finale: the enemy Core Bastion falls (${prev.ehp}→${cur.ehp}); lethal confirmed.` : `Finale: our Core Bastion falls (${prev.php}→${cur.php}); the line is broken.`;
      storyZh = win ? '最後一封信送達敵堡門前，郵戳落下，維度航道為信使敞開。' : '郵路在主堡前中斷，信使收起未送達的信——下一局再寄。';
      storyEn = win ? 'The final letter reaches the enemy gate; the postmark lands and the dimension route opens.' : 'The route breaks before the Bastion; the courier pockets the undelivered letter — send it next match.';
    } else if (dEhp < 0 || dPhp < 0) {
      kind = 'bastion-hit';
      const partsZh = [], partsEn = [];
      if (dEhp < 0) { partsZh.push(`敵方主堡 ${prev.ehp}→${cur.ehp}`); partsEn.push(`enemy Bastion ${prev.ehp}→${cur.ehp}`); }
      if (dPhp < 0) { partsZh.push(`我方主堡 ${prev.php}→${cur.php}`); partsEn.push(`our Bastion ${prev.php}→${cur.php}`); }
      mechZh = `主堡受擊：${partsZh.join('、')}（護盾先吸收，真傷無視護盾）。`;
      mechEn = `Bastion hit: ${partsEn.join(', ')} (shield absorbs first; true damage ignores shield).`;
      storyZh = '攻擊穿過單位防線直達堡門，郵路的每一格都在計價。';
      storyEn = 'The attack slips past the unit line to the gate; every step of the route has its price.';
    } else if (fallen.length) {
      kind = 'clash';
      mechZh = `單位退場：${fallen.join('、')}（戰鬥交換或效果移除，進墓地）。`;
      mechEn = `Unit removed: ${fallen.join(', ')} (combat trade or effect; to the graveyard).`;
      storyZh = '信使在郵路上倒下，信件由墓地的回聲接力——奉獻不是終點。';
      storyEn = 'A courier falls on the route; the graveyard echo carries the letter on — Devotion is not the end.';
    } else if (summoned.length) {
      kind = 'summon';
      mechZh = `單位進場：${summoned.join('、')}（召喚失調：無速攻者本回合不能攻擊）。`;
      mechEn = `Unit deployed: ${summoned.join(', ')} (summoning sickness: no attack this turn without haste).`;
      storyZh = '新的信使踏上郵路，封緘未解的信件在手中發燙。';
      storyEn = 'A new courier steps onto the route, an unopened Seal burning in hand.';
    } else if (dPsh > 0 || dEsh > 0) {
      kind = 'shield';
      mechZh = `護盾疊加：我方 ${prev.pshield}→${cur.pshield}、敵方 ${prev.eshield}→${cur.eshield}（可疊加、不消退、無上限）。`;
      mechEn = `Shield stacked: ours ${prev.pshield}→${cur.pshield}, enemy ${prev.eshield}→${cur.eshield} (stacks, persists, no cap).`;
      storyZh = '主堡外牆再添一層封緘蠟，郵路暫時安穩。';
      storyEn = 'Another layer of sealing wax on the Bastion wall; the route holds, for now.';
    } else if (cur.turn !== prev.turn) {
      kind = 'turn';
      mechZh = `回合推進：第 ${prev.turn}→${cur.turn} 回合，CPU ${cur.cpu}，手牌 ${cur.hand} 張。`;
      mechEn = `Turn advances: ${prev.turn}→${cur.turn}, CPU ${cur.cpu}, ${cur.hand} cards in hand.`;
      storyZh = '郵戳翻頁，新的回合是信使重新排程的機會。';
      storyEn = 'The postmark turns a page; a new turn is the courier rescheduling the route.';
    } else {
      mechZh = `盤面持平：主堡 ${cur.php}／${cur.ehp}，單位 我 ${cur.pUnits.length}／敵 ${cur.eUnits.length}，等待下一個交換窗口。`;
      mechEn = `Board holds: Bastions ${cur.php}/${cur.ehp}, units ours ${cur.pUnits.length}/enemy ${cur.eUnits.length}; awaiting the next trade window.`;
      storyZh = '郵路上風平浪靜——平靜通常是封緘在醞釀。';
      storyEn = 'Calm on the route — calm usually means a Seal is brewing.';
    }
  }
  const zh = `機制：${mechZh}劇情：${storyZh}`;
  const e = `Mechanic: ${mechEn} Story: ${storyEn}`;
  return { kind, zh, en: e, text: pick(zh, e) };
}

// 亮點：首傷、最大擺盪、終局（去重、依步序）；摘要供分享文字。
function replayHighlights(steps) {
  const clean = sanitizeReplaySteps(steps);
  const out = [];
  let firstBlood = -1, maxSwing = -1, maxSwingVal = 0;
  for (let i = 1; i < clean.length; i++) {
    const swing = Math.abs(clean[i].php - clean[i - 1].php) + Math.abs(clean[i].ehp - clean[i - 1].ehp)
      + Math.abs(clean[i].pUnits.length - clean[i - 1].pUnits.length)
      + Math.abs(clean[i].eUnits.length - clean[i - 1].eUnits.length);
    if (firstBlood < 0 && (clean[i].php < clean[i - 1].php || clean[i].ehp < clean[i - 1].ehp)) firstBlood = i;
    if (swing > maxSwingVal) { maxSwingVal = swing; maxSwing = i; }
  }
  if (firstBlood > 0) out.push({ step: firstBlood, kind: 'first-blood', zh: '首傷', en: 'First blood' });
  const last = clean[clean.length - 1];
  const finaleStep = last && (last.php <= 0 || last.ehp <= 0) ? clean.length - 1 : -1;
  if (maxSwing > 0 && maxSwing !== firstBlood && maxSwing !== finaleStep)
    out.push({ step: maxSwing, kind: 'max-swing', zh: '最大擺盪', en: 'Biggest swing' });
  if (finaleStep > 0 && finaleStep !== firstBlood)
    out.push({ step: finaleStep, kind: 'finale', zh: '終局', en: 'Finale' });
  return out.sort((a, b) => a.step - b.step);
}

function replaySummary(steps) {
  const clean = sanitizeReplaySteps(steps);
  const last = clean[clean.length - 1] || null;
  return {
    steps: clean.length,
    turns: last ? last.turn : 0,
    seed: clean.length ? clean[0].seed : 0,
    result: !last ? 'empty' : last.ehp <= 0 && last.php > 0 ? 'win' : last.php <= 0 ? 'lose' : 'unfinished',
    highlights: replayHighlights(clean),
  };
}

function replayShareText(base, steps, opts = {}) {
  const s = replaySummary(steps);
  const url = replayShareUrl(base, steps, opts);
  const step = Math.max(0, Math.min(s.steps - 1, Math.floor(Number(opts.step) || 0)));
  const resultZh = { win: '勝利', lose: '敗北', unfinished: '未完', empty: '無紀錄' }[s.result];
  const lines = [
    `萬能卡牌 TCG 對戰回放（${s.steps} 步・${s.turns} 回合・${resultZh}）`,
    `定點第 ${s.steps ? step + 1 : 0} 步：${stepCommentary(steps, step, 'zh').zh}`,
    url,
  ];
  return { url, text: lines.join('\n'), summary: s, step };
}
window.OmniReplayShare={REPLAY_MAX_STEPS:REPLAY_MAX_STEPS,sanitizeReplaySteps:sanitizeReplaySteps,encodeReplayPayload:encodeReplayPayload,replayShareUrl:replayShareUrl,decodeReplayHash:decodeReplayHash,stepCommentary:stepCommentary,replayHighlights:replayHighlights,replaySummary:replaySummary,replayShareText:replayShareText};
})();
