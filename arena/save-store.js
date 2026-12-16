/* OmniSave 存檔信封＋遷移鏈＋備份還原演練（docs/SAVE-MIGRATION.md）
   信封 {schemaVersion:2,savedAt,checksum,data}；遷移鏈 v0 裸 JSON → v1 信封 → v2 信封，
   讀取時逐級遷移寫回；未來版本（>2）只讀保護、拒絕降級覆寫；
   雙槽：主槽 key＋備槽 key+'.bak'，主槽損毀回退備槽，雙槽皆損毀隔離至 key+'.corrupt'；
   匯出包 v2 附 checksum，匯入先全量驗證（dry-run）再原子寫入，失敗全數回滾；
   裸存鍵（讀寫未接 OmniSave 者）匯出不遷移、匯入寫回裸 JSON，避免信封弄壞裸讀取器。 */
(function (root) {
  'use strict';
  var SCHEMA = 2, MAX_IMPORT = 2000000, BUNDLE_VERSION = 2;
  var DATA_KEYS = ['omnicard.collection.v1', 'omnicard.campaign.v1', 'omnicard.rpg.v1',
    'omnicard.replay.v1', 'omnicard.spirit.v1', 'omnicard.elements.v1',
    'omnicard.modes.v1', 'omnicard.analytics.v1', 'omnicard.firstRun.v1', 'omnicard.decks.v1', 'omnicard.daily.v1',
    'omnicard.replaySeed.v1', 'omnicard.a11y.v1'];
  /* 讀寫仍裸存 localStorage 的鍵：匯出只窺視不遷移，匯入寫裸 JSON（備槽留舊值） */
  var BARE_KEYS = ['omnicard.spirit.v1', 'omnicard.elements.v1', 'omnicard.modes.v1',
    'omnicard.analytics.v1', 'omnicard.firstRun.v1', 'omnicard.a11y.v1'];
  var RAW_KEYS = ['omnicard.lang', 'omnicard.bgm'];
  function checksum(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  function canonical(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
    return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canonical(v[k]); }).join(',') + '}';
  }
  function envelope(data) {
    var body = JSON.stringify(data);
    return JSON.stringify({ schemaVersion: SCHEMA, savedAt: new Date().toISOString(), checksum: checksum(body), data: data });
  }
  /* 遷移鏈：每級只做一件事，新增版本往後接，不改舊級語意 */
  var MIGRATIONS = [
    { from: 0, to: 1, apply: function (d) { return d; } },        /* v0 裸 JSON → v1 信封（包信封） */
    { from: 1, to: 2, apply: function (d) { return d; } }         /* v1 → v2：加 checksum/savedAt（包信封時補） */
  ];
  function parseSlot(raw) { /* 回 {data,schemaVersion,legacy,future} 或 null（損毀/校驗失敗） */
    if (!raw) return null;
    var d; try { d = JSON.parse(raw); } catch (e) { return null; }
    if (d && typeof d === 'object' && !Array.isArray(d) && typeof d.schemaVersion === 'number' && 'data' in d) {
      if (d.schemaVersion > SCHEMA) return { data: d.data, schemaVersion: d.schemaVersion, legacy: false, future: true };
      if (d.schemaVersion === SCHEMA)
        return checksum(JSON.stringify(d.data)) === d.checksum ? { data: d.data, schemaVersion: 2, legacy: false, future: false } : null;
      if (d.schemaVersion === 1) return { data: d.data, schemaVersion: 1, legacy: true, future: false };
      return null;
    }
    return { data: d, schemaVersion: 0, legacy: true, future: false }; /* v0 裸存檔 */
  }
  function migrateData(data, fromVersion) { /* 逐級跑遷移鏈，回 {data,steps}；未來版本不遷移 */
    var steps = [], v = fromVersion;
    while (v < SCHEMA) {
      var m = null;
      for (var i = 0; i < MIGRATIONS.length; i++) if (MIGRATIONS[i].from === v) m = MIGRATIONS[i];
      if (!m) break;
      data = m.apply(data); steps.push(m.from + '→' + m.to); v = m.to;
    }
    return { data: data, steps: steps, schemaVersion: v };
  }
  function createStore(storage) {
    function rawGet(k) { try { return storage.getItem(k); } catch (e) { return null; } }
    function rawSet(k, v) { storage.setItem(k, v); }
    function rawDel(k) { if (storage.removeItem) storage.removeItem(k); else storage.setItem(k, ''); }
    function isFuture(key) {
      var p = parseSlot(rawGet(key));
      return !!(p && p.future);
    }
    function quarantine(key) { /* 雙槽皆損毀：原樣隔離保留證據，不靜默丟棄 */
      [key, key + '.bak'].forEach(function (k) {
        var raw = rawGet(k);
        if (raw && !parseSlot(raw) && rawGet(k + '.corrupt') !== raw) {
          try { rawSet(k + '.corrupt', raw); } catch (e) {}
        }
      });
    }
    function load(key) {
      var main = parseSlot(rawGet(key));
      if (main) {
        if (main.future) return main.data; /* 未來版本只讀，不降級寫回 */
        if (main.legacy) save(key, migrateData(main.data, main.schemaVersion).data);
        return main.data;
      }
      var bak = parseSlot(rawGet(key + '.bak'));
      if (bak) { if (!bak.future) save(key, migrateData(bak.data, bak.schemaVersion).data); return bak.data; }
      quarantine(key);
      return null;
    }
    function peek(key) { /* 窺視不遷移、不修復（匯出/診斷用，避免副作用弄壞裸讀取器） */
      var main = parseSlot(rawGet(key));
      if (main) return main;
      return parseSlot(rawGet(key + '.bak'));
    }
    function save(key, data) {
      if (isFuture(key)) return false; /* 保護較新版本存檔，拒絕降級覆寫 */
      try {
        var prev = rawGet(key);
        if (prev && parseSlot(prev)) rawSet(key + '.bak', prev);
        rawSet(key, envelope(data));
        var back = parseSlot(rawGet(key));
        if (!back || back.legacy || back.future) throw new Error('readback');
        return true;
      } catch (e) {
        try { var bak = rawGet(key + '.bak'); if (bak) rawSet(key, bak); } catch (e2) {}
        return false;
      }
    }
    function diagnose(key) {
      var mainRaw = rawGet(key), bakRaw = rawGet(key + '.bak');
      var main = parseSlot(mainRaw), bak = parseSlot(bakRaw);
      var status = !mainRaw && !bakRaw ? 'empty'
        : main && main.future ? 'future'
        : main && main.legacy ? 'legacy-v' + main.schemaVersion
        : main ? 'ok'
        : bak ? 'recovered-from-bak' : 'corrupt';
      return { key: key, status: status, bytes: (mainRaw || '').length, bakBytes: (bakRaw || '').length,
        quarantined: !!rawGet(key + '.corrupt') };
    }
    function diagnoseAll() { return DATA_KEYS.map(diagnose); }
    function exportAll() {
      var entries = {}, raw = {};
      DATA_KEYS.forEach(function (k) { var p = peek(k); if (p && p.data !== undefined) entries[k] = p.data; });
      RAW_KEYS.forEach(function (k) { var v = rawGet(k); if (v !== null) raw[k] = v; });
      var bundle = { format: 'omnicard-save-bundle', version: BUNDLE_VERSION,
        exportedAt: new Date().toISOString(), entries: entries, raw: raw };
      bundle.checksum = checksum(canonical({ entries: entries, raw: raw }));
      return JSON.stringify(bundle, null, 2);
    }
    function validateBundle(text) { /* dry-run：只驗證不寫入，回預覽摘要 */
      if (typeof text !== 'string' || text.length > MAX_IMPORT) throw new Error('存檔過大或格式錯誤');
      if (text.indexOf('"__proto__"') >= 0 || text.indexOf('"constructor"') >= 0) throw new Error('存檔含不允許的鍵');
      var b; try { b = JSON.parse(text); } catch (e) { throw new Error('存檔不是有效 JSON'); }
      if (!b || b.format !== 'omnicard-save-bundle' || (b.version !== 1 && b.version !== BUNDLE_VERSION) ||
          typeof b.entries !== 'object' || !b.entries || Array.isArray(b.entries)) throw new Error('不是 OmniCard 存檔包');
      if (b.version === BUNDLE_VERSION) {
        var expect = checksum(canonical({ entries: b.entries, raw: b.raw || {} }));
        if (b.checksum !== expect) throw new Error('存檔包校驗失敗（checksum 不符），可能已損毀');
      }
      Object.keys(b.entries).forEach(function (k) {
        if (DATA_KEYS.indexOf(k) < 0) throw new Error('不允許的存檔鍵：' + k);
      });
      if (b.raw !== undefined && (typeof b.raw !== 'object' || !b.raw || Array.isArray(b.raw))) throw new Error('存檔包 raw 格式錯誤');
      Object.keys(b.raw || {}).forEach(function (k) {
        if (RAW_KEYS.indexOf(k) < 0 || typeof b.raw[k] !== 'string' || b.raw[k].length > 64) throw new Error('不允許的設定鍵：' + k);
      });
      return { bundle: b, version: b.version, entries: Object.keys(b.entries).length,
        raw: Object.keys(b.raw || {}).length, keys: Object.keys(b.entries) };
    }
    function importAll(text) { /* 先全量驗證，再原子寫入：任一失敗全數回滾至匯入前 */
      var v = validateBundle(text), b = v.bundle;
      var touched = [];
      v.keys.forEach(function (k) { touched.push(k, k + '.bak'); });
      Object.keys(b.raw || {}).forEach(function (k) { touched.push(k); });
      var snapshot = {};
      touched.forEach(function (k) { snapshot[k] = rawGet(k); });
      try {
        var n = 0;
        v.keys.forEach(function (k) {
          if (BARE_KEYS.indexOf(k) >= 0) {
            var prev = rawGet(k);
            if (prev && parseSlot(prev)) rawSet(k + '.bak', prev);
            rawSet(k, JSON.stringify(b.entries[k])); /* 裸鍵寫裸 JSON，裸讀取器可直接讀 */
          } else if (!save(k, b.entries[k])) throw new Error('寫入失敗：' + k);
          n++;
        });
        Object.keys(b.raw || {}).forEach(function (k) { rawSet(k, b.raw[k]); });
        return n;
      } catch (e) {
        touched.forEach(function (k) {
          try { if (snapshot[k] === null) rawDel(k); else rawSet(k, snapshot[k]); } catch (e2) {}
        });
        throw e;
      }
    }
    function drill() { /* 備份還原演練：全在記憶體沙箱，不碰真實存檔 */
      function mem() { var m = new Map(); return {
        getItem: function (k) { return m.has(k) ? m.get(k) : null; },
        setItem: function (k, val) { m.set(k, String(val)); },
        removeItem: function (k) { m.delete(k); }, _m: m }; }
      var results = [];
      function check(name, fn) { try { results.push({ name: name, ok: !!fn() }); } catch (e) { results.push({ name: name, ok: false }); } }
      check('遷移鏈 v0裸JSON→v2', function () {
        var s = mem(), st = createStore(s);
        s.setItem('omnicard.rpg.v1', JSON.stringify({ version: 1, xp: 7 }));
        return st.load('omnicard.rpg.v1').xp === 7 && JSON.parse(s.getItem('omnicard.rpg.v1')).schemaVersion === 2;
      });
      check('遷移鏈 v1信封→v2', function () {
        var s = mem(), st = createStore(s);
        s.setItem('omnicard.rpg.v1', JSON.stringify({ schemaVersion: 1, data: { version: 1, xp: 9 } }));
        return st.load('omnicard.rpg.v1').xp === 9 && JSON.parse(s.getItem('omnicard.rpg.v1')).checksum;
      });
      check('主槽損毀回退備槽', function () {
        var s = mem(), st = createStore(s);
        st.save('omnicard.collection.v1', { version: 1, owned: { a: 1 } });
        st.save('omnicard.collection.v1', { version: 1, owned: { a: 1, b: 1 } });
        s.setItem('omnicard.collection.v1', '{"schemaVersion":2,"checksum":"deadbeef","data":{}}');
        return st.load('omnicard.collection.v1').owned.a === 1 && !st.load('omnicard.collection.v1').owned.b;
      });
      check('雙槽損毀隔離保留', function () {
        var s = mem(), st = createStore(s);
        s.setItem('omnicard.campaign.v1', 'not json{');
        s.setItem('omnicard.campaign.v1.bak', 'also bad{');
        return st.load('omnicard.campaign.v1') === null && s.getItem('omnicard.campaign.v1.corrupt') === 'not json{';
      });
      check('匯出→匯入往返（含裸鍵）', function () {
        var a = mem(), b = mem(), sa = createStore(a), sb = createStore(b);
        sa.save('omnicard.campaign.v1', { version: 1, stars: { x: 3 } });
        a.setItem('omnicard.spirit.v1', JSON.stringify({ version: 1, level: 5 }));
        var before = a.getItem('omnicard.spirit.v1');
        var text = sa.exportAll();
        return a.getItem('omnicard.spirit.v1') === before && sb.importAll(text) === 2 &&
          sb.load('omnicard.campaign.v1').stars.x === 3 &&
          JSON.parse(b.getItem('omnicard.spirit.v1')).level === 5;
      });
      check('竄改匯出包校驗拒絕', function () {
        var a = mem(), sa = createStore(a);
        sa.save('omnicard.campaign.v1', { version: 1, stars: { x: 3 } });
        var text = sa.exportAll().replace('"x": 3', '"x": 99');
        try { createStore(mem()).importAll(text); return false; } catch (e) { return true; }
      });
      check('匯入失敗原子回滾', function () {
        var s = mem(), st = createStore(s);
        st.save('omnicard.campaign.v1', { version: 1, stars: { keep: 1 } });
        var bad = JSON.stringify({ format: 'omnicard-save-bundle', version: 1,
          entries: { 'omnicard.campaign.v1': { version: 1, stars: { keep: 9 } } },
          raw: { 'omnicard.lang': 'x'.repeat(65) } });
        try { st.importAll(bad); return false; } catch (e) {
          return st.load('omnicard.campaign.v1').stars.keep === 1;
        }
      });
      check('未來版本只讀保護', function () {
        var s = mem(), st = createStore(s);
        var future = JSON.stringify({ schemaVersion: 99, checksum: 'x', data: { version: 9 } });
        s.setItem('omnicard.rpg.v1', future);
        return st.load('omnicard.rpg.v1').version === 9 &&
          st.save('omnicard.rpg.v1', { version: 1 }) === false &&
          s.getItem('omnicard.rpg.v1') === future;
      });
      var pass = results.filter(function (r) { return r.ok; }).length;
      return { pass: pass, total: results.length, results: results };
    }
    return { load: load, save: save, peek: peek, diagnose: diagnose, diagnoseAll: diagnoseAll,
      exportAll: exportAll, importAll: importAll, validateBundle: validateBundle, drill: drill,
      DATA_KEYS: DATA_KEYS, BARE_KEYS: BARE_KEYS, RAW_KEYS: RAW_KEYS, SCHEMA: SCHEMA };
  }
  var api = { createStore: createStore, checksum: checksum, canonical: canonical, envelope: envelope,
    parseSlot: parseSlot, migrateData: migrateData, MIGRATIONS: MIGRATIONS,
    DATA_KEYS: DATA_KEYS, BARE_KEYS: BARE_KEYS, RAW_KEYS: RAW_KEYS, SCHEMA: SCHEMA, BUNDLE_VERSION: BUNDLE_VERSION };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && root.localStorage) {
    var store = createStore(root.localStorage);
    store.createStore = createStore;
    root.OmniSave = store;
  }
})(typeof window !== 'undefined' ? window : null);
