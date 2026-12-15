#!/usr/bin/env node
// ShuffleKit 卡牌管理 CLI / API（OmniCard_TCG）
// 規格來源：shufflekit.pdf《維度信使 ShuffleKit Master Template & Card Back Spec》
// 零相依（Node >= 18 內建模組）。卡池正典：sets/dimension-courier-124/cards.json
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

export const FIELDS = [
  'Card_ID', 'Card_Name', 'Card_Type', 'Subtype', 'Faction', 'Mana_Cost',
  'Attack', 'Health', 'Rarity', 'Theme_Style', 'Keywords', 'Rules_Text', 'Flavor_Text',
];
export const OPTIONAL_FIELDS = ['Artwork'];
export const RARITIES = ['C', 'R', 'SR', 'SSR', 'UR', 'SEC'];
export const AWAKENING_TYPES = ['覺醒隨從', '雙神合體', '覺醒首領'];

export const SPEC = {
  canvas: { widthPx: 750, heightPx: 1050, dpi: 300, physicalMm: '63x88', bleedPx: 36, bleedMm: 3,
    safeZonePx: { width: 678, height: 978, marginMm: 4 } },
  sections: [
    { name: '頂部標題欄', heightPct: 12, heightPx: 126, bind: ['Mana_Cost', 'Card_Name', 'Rarity'],
      notes: '費用 44px Bold 八角徽章；卡名 28px Semi-Bold Auto-fit；稀有度金屬徽標' },
    { name: '核心插畫視窗', heightPct: 48, heightPx: 504, bind: ['Artwork'],
      notes: '焦點對齊上方 35%；破框 Frame Break 僅限傳說以上 legendary/mythic/cosmic（2026-12-15 定版）；插畫佔比 48% 已於 2026-12-15 定版（正典 12/48/28/12）' },
    { name: '類型與姿態列', heightPct: 6, heightPx: 63, bind: ['Card_Type', 'Faction', 'Subtype'],
      notes: '20px Medium；右側 [A][B][C] 姿態指示燈 18x18px' },
    { name: '技能與風味框', heightPct: 22, heightPx: 231, bind: ['Keywords', 'Rules_Text', 'Flavor_Text'],
      notes: '關鍵字首行 22px Bold（值為 — 時隱藏）；規則 21px 行高 1.35；風味 17px Italic 置底加分隔線' },
    { name: '底部數值與卡號', heightPct: 12, heightPx: 126, bind: ['Attack', 'Card_ID', 'Health'],
      notes: '攻擊/生命 46px Bold；空值自動隱藏（Attack != "" / Health != ""）' },
  ],
  themes: {
    Platinum_Teal: { frame: '#E8EDF2', accent: '#00A8C6', panel: 'rgba(248,250,252,0.92)', text: '深墨' },
    Silver_Mono:   { frame: '#D1D5DB', accent: '#9CA3AF', panel: 'rgba(24,24,27,0.90)', text: '純白' },
    Auric_Gold:    { frame: '#D4AF37', accent: '#F59E0B', panel: 'rgba(255,251,235,0.94)', text: '深褐金' },
    Urban_Green:   { frame: '#1E3A2F', accent: '#925E3A', panel: 'rgba(244,241,234,0.92)', text: '深墨綠' },
    Aegis_Indigo:  { frame: '#1E3A8A', accent: '#38BDF8', panel: 'rgba(15,23,42,0.90)', text: '白' },
    Solar_Amber:   { frame: '#B45309', accent: '#FBBF24', panel: 'rgba(255,251,235,0.93)', text: '深棕' },
    Styx_Obsidian: { frame: '#3B0764', accent: '#A855F7', panel: 'rgba(17,12,28,0.92)', text: '銀白' },
    Ares_Crimson:  { frame: '#7F1D1D', accent: '#EF4444', panel: 'rgba(24,24,27,0.92)', text: '白' },
    Ocean_Abyssal: { frame: '#0C4A6E', accent: '#22D3EE', panel: 'rgba(12,34,51,0.91)', text: '冰白' },
  },
  emptyStatSuppression: { Attack: 'Attack != ""', Health: 'Health != ""', Keywords: 'Keywords != "—"' },
  cardBacks: {
    main: { name: '主牌庫卡背', bg: '#0F172A', line: '#D4AF37', halo: '#00A8C6' },
    awakening: { name: '覺醒額外區卡背', bg: '#F8FAFC', line: '#F59E0B', halo: '紫金星輝',
      assignWhen: AWAKENING_TYPES.map((t) => `Card_Type == "${t}"`).join(' || ') },
  },
  export: { bleed: 'Include 3mm Bleed', cropMarks: true, csvEncoding: 'UTF-8 with BOM',
    paper: '350gsm black-core', frameBreakRarities: ['legendary', 'mythic', 'cosmic'] },
};

// ---------- CSV ----------
export function parseCsv(text) {
  const src = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); if (row.some((c) => c !== '')) rows.push(row); }
  if (!rows.length) return [];
  const header = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

export function toCsv(cards, { bom = true, withArtwork = false } = {}) {
  const fields = withArtwork || cards.some((c) => c.Artwork) ? [...FIELDS, 'Artwork'] : FIELDS;
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const lines = [fields.join(','), ...cards.map((c) => fields.map((f) => esc(c[f])).join(','))];
  return (bom ? '\uFEFF' : '') + lines.join('\r\n') + '\r\n';
}

// ---------- Store ----------
export function normalizeCard(raw) {
  const card = {};
  for (const f of [...FIELDS, ...OPTIONAL_FIELDS]) {
    if (raw[f] !== undefined && raw[f] !== null) card[f] = String(raw[f]).trim();
  }
  for (const f of FIELDS) if (card[f] === undefined) card[f] = '';
  return card;
}

export function loadCards(path) {
  const text = readFileSync(path, 'utf8');
  if (path.toLowerCase().endsWith('.csv')) return parseCsv(text).map(normalizeCard);
  const data = JSON.parse(text);
  const arr = Array.isArray(data) ? data : data.cards;
  if (!Array.isArray(arr)) throw new Error(`${path} 不是卡牌陣列或 {cards:[...]}`);
  return arr.map(normalizeCard);
}

export function saveCards(path, cards) {
  if (path.toLowerCase().endsWith('.csv')) writeFileSync(path, toCsv(cards));
  else writeFileSync(path, JSON.stringify(cards, null, 2) + '\n');
}

export function filterCards(cards, q = {}) {
  return cards.filter((c) =>
    (!q.type || c.Card_Type === q.type) &&
    (!q.rarity || c.Rarity === q.rarity) &&
    (!q.theme || c.Theme_Style === q.theme) &&
    (!q.faction || c.Faction === q.faction) &&
    (!q.search || `${c.Card_ID} ${c.Card_Name} ${c.Rules_Text}`.includes(q.search)));
}

// ---------- Validate / Checklist ----------
export function validateCards(cards) {
  const errors = [], warnings = [];
  const seen = new Set();
  for (const c of cards) {
    const id = c.Card_ID || '(缺 Card_ID)';
    if (!c.Card_ID) errors.push(`${id}: 缺 Card_ID`);
    else if (seen.has(c.Card_ID)) errors.push(`${id}: Card_ID 重複`);
    seen.add(c.Card_ID);
    for (const f of ['Card_Name', 'Card_Type', 'Rarity', 'Theme_Style', 'Rules_Text'])
      if (!c[f]) errors.push(`${id}: 缺 ${f}`);
    if (c.Rarity && !RARITIES.includes(c.Rarity)) errors.push(`${id}: 稀有度 ${c.Rarity} 不在 ${RARITIES.join('/')}`);
    if (c.Theme_Style && !SPEC.themes[c.Theme_Style]) errors.push(`${id}: Theme_Style ${c.Theme_Style} 不在 9 主題內`);
    if (!/^\d+$/.test(c.Mana_Cost)) errors.push(`${id}: Mana_Cost 非非負整數「${c.Mana_Cost}」`);
    const atkEmpty = c.Attack === '', hpEmpty = c.Health === '';
    if (atkEmpty !== hpEmpty) warnings.push(`${id}: Attack/Health 僅一邊空值，空值隱藏將不對稱`);
    for (const f of ['Attack', 'Health'])
      if (c[f] !== '' && !/^\+?\d+$/.test(c[f])) errors.push(`${id}: ${f} 非整數或 +N 修正值「${c[f]}」`);
    if (c.Rules_Text.length > 110) warnings.push(`${id}: Rules_Text ${c.Rules_Text.length} 字，21px 可能溢出文字框`);
  }
  const noArt = cards.filter((c) => !c.Artwork).length;
  if (noArt) warnings.push(`${noArt}/${cards.length} 張缺 Artwork 綁定（ShuffleKit {{Artwork}} 將為空）`);
  return { total: cards.length, errors, warnings, ok: errors.length === 0 };
}

export function renderChecklist(cards) {
  const v = validateCards(cards);
  const emptyStat = cards.filter((c) => c.Attack === '' && c.Health === '').length;
  const awakening = cards.filter((c) => AWAKENING_TYPES.includes(c.Card_Type)).length;
  const longText = [...cards].sort((a, b) => b.Rules_Text.length - a.Rules_Text.length).slice(0, 5)
    .map((c) => `${c.Card_ID}(${c.Rules_Text.length}字)`);
  const themeUse = Object.keys(SPEC.themes).map((t) => `${t}:${cards.filter((c) => c.Theme_Style === t).length}`);
  return [
    `畫布 750×1050px @300DPI（63×88mm），出血四周 36px/3mm，安全區 678×978px（距邊 ≥4mm）`,
    `匯出勾選 Include 3mm Bleed + Crop Marks；背景與外框延伸至出血外緣；紙材 350gsm 黑芯（定版）`,
    `CSV 維持 UTF-8 with BOM（export 預設已加 BOM）`,
    `欄位綁定：${SPEC.sections.map((s) => `${s.name} ${s.heightPct}% {{${s.bind.join('}} {{')}}}`).join('；')}`,
    `9 Theme_Style 條件邊框：${themeUse.join('、')}`,
    `空值隱藏：${emptyStat} 張 Attack/Health 皆空（法術/陷阱/環境等）須套用 Attack != "" / Health != ""；Keywords 為 — 時隱藏關鍵字列`,
    `卡背雙版本：主牌庫 ${cards.length - awakening} 張深靛藍黑 #0F172A；覺醒額外區 ${awakening} 張珍珠月白 #F8FAFC（${SPEC.cardBacks.awakening.assignWhen}）`,
    `長文字抽檢（21px 不溢出）：${longText.join('、')}`,
    `資料驗證：${v.total} 張，錯誤 ${v.errors.length}，警告 ${v.warnings.length}${v.warnings.length ? '（' + v.warnings.slice(0, 3).join('；') + '）' : ''}`,
  ];
}

// ---------- HTTP API ----------
export function createApiServer(storePath) {
  let cards = existsSync(storePath) ? loadCards(storePath) : [];
  const persist = () => saveCards(storePath, cards);
  const send = (res, code, body, type = 'application/json; charset=utf-8') => {
    res.writeHead(code, { 'Content-Type': type });
    res.end(type.startsWith('application/json') ? JSON.stringify(body, null, 2) : body);
  };
  const readBody = (req) => new Promise((resolve, reject) => {
    let buf = '';
    req.on('data', (d) => { buf += d; if (buf.length > 5_000_000) reject(new Error('body too large')); });
    req.on('end', () => resolve(buf));
    req.on('error', reject);
  });
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
      const q = Object.fromEntries(url.searchParams);
      if (req.method === 'GET' && url.pathname === '/health') return send(res, 200, { ok: true, total: cards.length });
      if (req.method === 'GET' && url.pathname === '/spec') return send(res, 200, SPEC);
      if (req.method === 'GET' && url.pathname === '/validate') return send(res, 200, validateCards(cards));
      if (req.method === 'GET' && url.pathname === '/checklist') return send(res, 200, { checklist: renderChecklist(cards) });
      if (req.method === 'GET' && url.pathname === '/export.csv')
        return send(res, 200, toCsv(filterCards(cards, q), { withArtwork: q.artwork === '1' }), 'text/csv; charset=utf-8');
      if (req.method === 'GET' && parts[0] === 'cards' && parts.length === 1)
        return send(res, 200, filterCards(cards, q));
      if (req.method === 'GET' && parts[0] === 'cards' && parts.length === 2) {
        const card = cards.find((c) => c.Card_ID === parts[1]);
        return card ? send(res, 200, card) : send(res, 404, { error: `找不到 ${parts[1]}` });
      }
      if (req.method === 'POST' && url.pathname === '/cards') {
        const card = normalizeCard(JSON.parse(await readBody(req) || '{}'));
        if (!card.Card_ID) return send(res, 400, { error: '缺 Card_ID' });
        if (cards.some((c) => c.Card_ID === card.Card_ID)) return send(res, 409, { error: `${card.Card_ID} 已存在` });
        cards.push(card); persist();
        return send(res, 201, card);
      }
      if (req.method === 'POST' && url.pathname === '/import') {
        const body = await readBody(req);
        const incoming = (req.headers['content-type']?.includes('csv') ? parseCsv(body) : JSON.parse(body || '[]'))
          .map(normalizeCard);
        if (q.mode === 'replace') cards = incoming;
        else for (const c of incoming) {
          const i = cards.findIndex((x) => x.Card_ID === c.Card_ID);
          if (i >= 0) cards[i] = c; else cards.push(c);
        }
        persist();
        return send(res, 200, { imported: incoming.length, total: cards.length });
      }
      if ((req.method === 'PUT' || req.method === 'PATCH') && parts[0] === 'cards' && parts.length === 2) {
        const i = cards.findIndex((c) => c.Card_ID === parts[1]);
        if (i < 0) return send(res, 404, { error: `找不到 ${parts[1]}` });
        const patch = JSON.parse(await readBody(req) || '{}');
        cards[i] = normalizeCard({ ...cards[i], ...patch, Card_ID: parts[1] });
        persist();
        return send(res, 200, cards[i]);
      }
      if (req.method === 'DELETE' && parts[0] === 'cards' && parts.length === 2) {
        const before = cards.length;
        cards = cards.filter((c) => c.Card_ID !== parts[1]);
        if (cards.length === before) return send(res, 404, { error: `找不到 ${parts[1]}` });
        persist();
        return send(res, 200, { deleted: parts[1], total: cards.length });
      }
      return send(res, 404, { error: '未知路徑', routes: ['GET /health|/spec|/validate|/checklist|/export.csv|/cards|/cards/:id',
        'POST /cards|/import?mode=upsert|replace', 'PUT|PATCH|DELETE /cards/:id'] });
    } catch (e) {
      return send(res, 400, { error: String(e.message || e) });
    }
  });
}

// ---------- CLI ----------
const DEFAULT_STORE = 'sets/dimension-courier-124/cards.json';
function parseArgs(argv) {
  const opts = {}, pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      if (['yes', 'replace', 'bom', 'no-bom', 'with-artwork'].includes(key)) opts[key] = true;
      else if (key === 'json' && (argv[i + 1] === undefined || argv[i + 1].startsWith('--'))) opts.json = true;
      else if (key === 'set') (opts.set ??= []).push(argv[++i]);
      else opts[key] = argv[++i];
    } else pos.push(a);
  }
  return { opts, pos };
}
const die = (msg) => { console.error(`錯誤：${msg}`); process.exit(1); };

export function main(argv) {
  const [cmd, ...rest] = argv;
  const { opts, pos } = parseArgs(rest);
  const store = opts.file || DEFAULT_STORE;
  const filters = { type: opts.type, rarity: opts.rarity, theme: opts.theme, faction: opts.faction, search: opts.search };
  switch (cmd) {
    case 'spec':
      console.log(JSON.stringify(SPEC, null, 2)); break;
    case 'list': {
      const cards = filterCards(loadCards(store), filters);
      if (opts.json) console.log(JSON.stringify(cards, null, 2));
      else { for (const c of cards) console.log(`${c.Card_ID}\t${c.Mana_Cost}費\t${c.Rarity}\t${c.Card_Type}\t${c.Card_Name}`); console.log(`共 ${cards.length} 張`); }
      break;
    }
    case 'get': {
      const card = loadCards(store).find((c) => c.Card_ID === pos[0]);
      if (!card) die(`找不到 ${pos[0]}`);
      console.log(JSON.stringify(card, null, 2)); break;
    }
    case 'add': {
      const raw = opts.json && typeof opts.json === 'string' ? JSON.parse(opts.json)
        : opts.from ? JSON.parse(readFileSync(opts.from, 'utf8')) : die('需 --json 或 --from');
      const cards = existsSync(store) ? loadCards(store) : [];
      const card = normalizeCard(raw);
      if (!card.Card_ID) die('缺 Card_ID');
      if (cards.some((c) => c.Card_ID === card.Card_ID)) die(`${card.Card_ID} 已存在（用 update）`);
      cards.push(card); saveCards(store, cards);
      console.log(`已新增 ${card.Card_ID}，共 ${cards.length} 張`); break;
    }
    case 'update': {
      const cards = loadCards(store);
      const i = cards.findIndex((c) => c.Card_ID === pos[0]);
      if (i < 0) die(`找不到 ${pos[0]}`);
      const patch = opts.json && typeof opts.json === 'string' ? JSON.parse(opts.json) : {};
      for (const kv of opts.set ?? []) { const j = kv.indexOf('='); patch[kv.slice(0, j)] = kv.slice(j + 1); }
      cards[i] = normalizeCard({ ...cards[i], ...patch, Card_ID: pos[0] });
      saveCards(store, cards);
      console.log(JSON.stringify(cards[i], null, 2)); break;
    }
    case 'remove': {
      if (!opts.yes) die('刪除需加 --yes 確認');
      const cards = loadCards(store).filter((c) => c.Card_ID !== pos[0]);
      saveCards(store, cards);
      console.log(`已刪除 ${pos[0]}，剩 ${cards.length} 張`); break;
    }
    case 'import': {
      if (!pos[0]) die('用法：import <input.csv|json> [--file store] [--replace]');
      const incoming = loadCards(pos[0]);
      let cards = opts.replace || !existsSync(store) ? [] : loadCards(store);
      for (const c of incoming) {
        const i = cards.findIndex((x) => x.Card_ID === c.Card_ID);
        if (i >= 0) cards[i] = c; else cards.push(c);
      }
      saveCards(store, cards);
      console.log(`匯入 ${incoming.length} 張（${opts.replace ? 'replace' : 'upsert'}），共 ${cards.length} 張 → ${store}`); break;
    }
    case 'export': {
      const cards = filterCards(loadCards(store), filters);
      const format = opts.format || 'csv';
      const out = format === 'json' ? JSON.stringify(cards, null, 2) + '\n'
        : toCsv(cards, { bom: !opts['no-bom'], withArtwork: !!opts['with-artwork'] });
      if (opts.out) { writeFileSync(opts.out, out); console.log(`匯出 ${cards.length} 張 → ${opts.out}`); }
      else process.stdout.write(out);
      break;
    }
    case 'validate': {
      const v = validateCards(loadCards(store));
      console.log(`${v.total} 張，錯誤 ${v.errors.length}，警告 ${v.warnings.length}`);
      v.errors.forEach((e) => console.log(`  ✗ ${e}`));
      v.warnings.forEach((w) => console.log(`  ⚠ ${w}`));
      if (!v.ok) process.exit(1);
      break;
    }
    case 'checklist':
      renderChecklist(loadCards(store)).forEach((l, i) => console.log(`${i + 1}. ${l}`)); break;
    case 'serve': {
      const port = Number(opts.port || 8787);
      createApiServer(store).listen(port, '127.0.0.1', () =>
        console.log(`ShuffleKit API http://127.0.0.1:${port}（store=${store}）`));
      break;
    }
    default:
      console.log(`ShuffleKit 卡牌管理（預設 store=${DEFAULT_STORE}）
用法：node tools/shufflekit/shufflekit.mjs <指令> [--file store.json|csv]
  list [--type/--rarity/--theme/--faction/--search 值] [--json]
  get <Card_ID> | add --json '{...}' | update <Card_ID> --set 欄位=值 | remove <Card_ID> --yes
  import <input.csv|json> [--replace]   預設 upsert
  export [--format csv|json] [--out 檔] [--with-artwork] [--no-bom]
  validate | checklist | spec
  serve [--port 8787]                   HTTP API（127.0.0.1）`);
      if (cmd && cmd !== 'help') process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
