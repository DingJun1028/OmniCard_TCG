/* OmniSave 存檔信封（docs/CI-SAVE-PACK.md）
   信封 {schemaVersion:2,savedAt,checksum,data}；舊版裸 JSON 讀取時自動遷移；
   雙槽：主槽 key＋備槽 key+'.bak'，主槽損毀/校驗失敗回退備槽；
   匯出/匯入 JSON 跨 origin（Pages↔itch.io）搬移，白名單鍵＋大小上限。 */
(function (root) {
  'use strict';
  var SCHEMA = 2, MAX_IMPORT = 2000000;
  var DATA_KEYS = ['omnicard.collection.v1', 'omnicard.campaign.v1', 'omnicard.rpg.v1',
    'omnicard.replay.v1', 'omnicard.spirit.v1', 'omnicard.elements.v1',
    'omnicard.modes.v1', 'omnicard.analytics.v1', 'omnicard.firstRun.v1', 'omnicard.decks.v1', 'omnicard.daily.v1',
    'omnicard.replaySeed.v1'];
  var RAW_KEYS = ['omnicard.lang', 'omnicard.bgm'];
  function checksum(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
  function envelope(data) {
    var body = JSON.stringify(data);
    return JSON.stringify({ schemaVersion: SCHEMA, savedAt: new Date().toISOString(), checksum: checksum(body), data: data });
  }
  function parseSlot(raw) { /* 回 {data,legacy} 或 null */
    if (!raw) return null;
    var d; try { d = JSON.parse(raw); } catch (e) { return null; }
    if (d && typeof d === 'object' && !Array.isArray(d) && d.schemaVersion === SCHEMA && 'data' in d) {
      return checksum(JSON.stringify(d.data)) === d.checksum ? { data: d.data, legacy: false } : null;
    }
    return { data: d, legacy: true }; /* v1 裸存檔 */
  }
  function createStore(storage) {
    function load(key) {
      var main = null, bak = null;
      try { main = parseSlot(storage.getItem(key)); } catch (e) {}
      if (main) { if (main.legacy) save(key, main.data); return main.data; }
      try { bak = parseSlot(storage.getItem(key + '.bak')); } catch (e) {}
      if (bak) { save(key, bak.data); return bak.data; }
      return null;
    }
    function save(key, data) {
      try {
        var prev = storage.getItem(key);
        if (prev && parseSlot(prev)) storage.setItem(key + '.bak', prev);
        storage.setItem(key, envelope(data));
        var back = parseSlot(storage.getItem(key));
        if (!back || back.legacy) throw new Error('readback');
        return true;
      } catch (e) {
        try { var bak = storage.getItem(key + '.bak'); if (bak) storage.setItem(key, bak); } catch (e2) {}
        return false;
      }
    }
    function exportAll() {
      var entries = {}, raw = {};
      DATA_KEYS.forEach(function (k) { var d = load(k); if (d !== null) entries[k] = d; });
      RAW_KEYS.forEach(function (k) { var v = null; try { v = storage.getItem(k); } catch (e) {} if (v !== null) raw[k] = v; });
      return JSON.stringify({ format: 'omnicard-save-bundle', version: 1, exportedAt: new Date().toISOString(), entries: entries, raw: raw }, null, 2);
    }
    function importAll(text) {
      if (typeof text !== 'string' || text.length > MAX_IMPORT) throw new Error('存檔過大或格式錯誤');
      if (text.indexOf('"__proto__"') >= 0 || text.indexOf('"constructor"') >= 0) throw new Error('存檔含不允許的鍵');
      var b; try { b = JSON.parse(text); } catch (e) { throw new Error('存檔不是有效 JSON'); }
      if (!b || b.format !== 'omnicard-save-bundle' || b.version !== 1 || typeof b.entries !== 'object' || !b.entries) throw new Error('不是 OmniCard 存檔包');
      var n = 0;
      Object.keys(b.entries).forEach(function (k) {
        if (DATA_KEYS.indexOf(k) < 0) throw new Error('不允許的存檔鍵：' + k);
        if (!save(k, b.entries[k])) throw new Error('寫入失敗：' + k);
        n++;
      });
      if (b.raw && typeof b.raw === 'object') Object.keys(b.raw).forEach(function (k) {
        if (RAW_KEYS.indexOf(k) < 0 || typeof b.raw[k] !== 'string' || b.raw[k].length > 64) throw new Error('不允許的設定鍵：' + k);
        storage.setItem(k, b.raw[k]);
      });
      return n;
    }
    return { load: load, save: save, exportAll: exportAll, importAll: importAll, DATA_KEYS: DATA_KEYS, RAW_KEYS: RAW_KEYS, SCHEMA: SCHEMA };
  }
  var api = { createStore: createStore, checksum: checksum, envelope: envelope, parseSlot: parseSlot, DATA_KEYS: DATA_KEYS, RAW_KEYS: RAW_KEYS, SCHEMA: SCHEMA };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && root.localStorage) {
    var store = createStore(root.localStorage);
    store.createStore = createStore;
    root.OmniSave = store;
  }
})(typeof window !== 'undefined' ? window : null);
