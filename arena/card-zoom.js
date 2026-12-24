/* 戰場長壓放大（懶載，經 deck-id.js 載入，不進首屏 eager）：
   長壓手牌／我方單位／敵方單位／環境卡 450ms，開啟放大檢視＋完整說明；
   移動超過 10px 取消（不干擾拖曳攻擊／手牌捲動），長壓後抑制隨後的 click，
   避免誤打出／誤攻擊／誤切換起手調度。敵方暗置陷阱不揭露。
   無損原則：卡圖原圖為 240×336，放大圖寬度上限即原圖寬 240px，
   等比例 contain、不放大拉伸；說明文字為原生排版，不受圖片解析度限制。 */
(function () {
  'use strict';
  var HOLD_MS = 450, MOVE_PX = 10;
  var style = document.createElement('style');
  style.textContent =
    '#hand .card,#punits .card,#eunits .card,#env .zonechip.env{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}' +
    '#carddetail img.zoomimg{width:min(240px,100%);margin:0 auto;aspect-ratio:5/7;object-fit:contain}' +
    '#carddetail .zoommeta{color:#c7d2fe;font-size:14px;line-height:1.7}' +
    '#carddetail .zoomtext{font-size:16px;line-height:1.8;white-space:pre-wrap}' +
    '#carddetail .zoomnote{color:#94a3b8;font-size:12px;text-align:center}';
  document.head.appendChild(style);

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }
  function t(zh, en) { return typeof tr === 'function' ? tr(zh, en) : zh; }

  function cardAt(el) {
    if (typeof G === 'undefined' || !G || !el || !el.closest) return null;
    var zones = [
      ['#hand .card', function () { return G.p.hand; }, t('我方手牌', 'Your hand')],
      ['#punits .card', function () { return G.p.units; }, t('我方單位區', 'Your unit zone')],
      ['#eunits .card', function () { return G.e.units; }, t('敵方單位區', 'Enemy unit zone')]
    ];
    for (var z = 0; z < zones.length; z++) {
      var card = el.closest(zones[z][0]);
      if (card) {
        var list = zones[z][1]();
        var i = Array.prototype.indexOf.call(
          document.querySelectorAll(zones[z][0]), card);
        return i >= 0 && list[i] ? { c: list[i], zone: zones[z][2] } : null;
      }
    }
    if (el.closest('#env .zonechip.env') && G.env)
      return { c: G.env, zone: t('環境（全場共用）', 'Environment (shared)') };
    return null;
  }

  var current = null, refreshTimer = null;
  function detailHtml(c, zone) {
    var d = disp(c), en = typeof LANG !== 'undefined' && LANG === 'en';
    var rows = [];
    rows.push(esc(c.id) + ' · ' + esc(d.type) + ' · ' + esc(c.rarity) + ' · ' + esc(zone));
    var cost = effCost(c);
    rows.push(t('費用', 'Cost') + ' ' + cost +
      (cost !== c.cost ? t('（原費 ' + c.cost + (c.sealed ? '，封緘 +2' : '') + '）',
        ' (base ' + c.cost + (c.sealed ? ', Seal +2' : '') + ')') : ''));
    if (kind(c) === 'equipment') {
      var m = equipMods(c);
      rows.push(t('裝備加成', 'Equipment bonus') + ' +' + m.atk + '/+' + m.hp);
    } else if (kind(c) === 'junaikey') {
      rows.push(t('忠誠', 'Loyalty') + ' ' + (c.curHp != null ? c.curHp : c.hp) + '/' + c.hp);
    } else if (c.atk != null || c.hp != null) {
      rows.push(t('攻擊／生命', 'Attack/Health') + ' ' + effAtk(c) + '/' +
        (c.curHp != null ? c.curHp : c.hp) +
        (effMaxHp(c) !== c.hp ? t('（上限 ' + effMaxHp(c) + '）', ' (max ' + effMaxHp(c) + ')') : '') +
        (effAtk(c) !== c.atk ? t('（原攻 ' + c.atk + '）', ' (base ATK ' + c.atk + ')') : ''));
    }
    if (c.armor) rows.push(t('護甲', 'Armor') + ' ' + c.armor);
    var st = [];
    if (c.sick) st.push(t('疲勞', 'Exhausted'));
    if (c.atkd) st.push(t('本回合已攻擊', 'Attacked this turn'));
    if (c.awakened) st.push(t('已覺醒', 'Awakened'));
    if (c.submerged) st.push(t('淹沒', 'Submerged'));
    if (c.sealed) st.push(t('封緘', 'Sealed'));
    if (st.length) rows.push(t('狀態', 'Status') + '：' + st.join(en ? ', ' : '、'));
    var eq = c.equipment ? equipList(c) : [];
    var eqHtml = eq.length
      ? '<h3>' + t('已裝備', 'Equipped') + '</h3>' + eq.map(function (x) {
          var xd = disp(x);
          return '<p class="zoomtext"><b>' + esc(xd.name) + '</b>（' + esc(x.id) + '）<br>' +
            esc(xd.text) + '</p>';
        }).join('')
      : '';
    var nar = (window.Omni68Narrative || {})[c.id + '|' + c.name];
    var narHtml = nar && !en
      ? '<section class="omni68narrative"><h3>史詩敘事 · ' + esc(nar.arc) + '</h3><p>' +
        esc(nar.epic) + '</p><p><b>機制融合：</b>' + esc(nar.fusion) + '</p><p>信物：' +
        esc(nar.token) + ' · ' + esc(nar.source) + '</p></section>'
      : '';
    var thumb = typeof cardThumb === 'function' ? cardThumb(c) : '';
    if (!thumb && typeof ensureCardThumb === 'function') ensureCardThumb(c.id);
    return '<img class="zoomimg" src="' + esc(thumb || (typeof THUMB_WAIT !== 'undefined' ? THUMB_WAIT : '')) +
      '" alt="' + esc(d.name) + '" width="240" height="336" decoding="async">' +
      '<h2>' + esc(d.name) + '</h2>' +
      '<p class="zoommeta">' + rows.join('<br>') + '</p>' +
      (d.kw ? '<p class="zoomtext"><b>' + t('關鍵字', 'Keywords') + '：</b>' + esc(d.kw) + '</p>' : '') +
      '<p class="zoomtext">' + esc(d.text) + '</p>' + eqHtml + narHtml +
      '<p class="zoomnote">' + t('卡圖以原圖 240×336 原生解析度顯示，未放大拉伸',
        'Card art shown at native 240×336, never upscaled') + '</p>';
  }

  function showZoom(hit) {
    current = hit;
    var body = document.getElementById('carddetailbody');
    var box = document.getElementById('carddetail');
    var close = document.getElementById('carddetailclose');
    if (!body || !box) return;
    body.innerHTML = detailHtml(hit.c, hit.zone);
    if (close) close.textContent = t('關閉', 'Close');
    box.style.display = 'flex';
    /* 縮圖分片尚未載入時，載入後只換圖，不重繪戰場、不關閉檢視 */
    clearInterval(refreshTimer);
    var tries = 0;
    refreshTimer = setInterval(function () {
      tries++;
      var img = body.querySelector('img.zoomimg');
      if (!img || box.style.display !== 'flex' || tries > 20) { clearInterval(refreshTimer); return; }
      var thumb = typeof cardThumb === 'function' ? cardThumb(hit.c) : '';
      if (thumb && img.getAttribute('src') !== thumb) { img.src = thumb; clearInterval(refreshTimer); }
    }, 300);
  }

  var timer = null, startX = 0, startY = 0, suppressClick = false, tapEl = null, bypassTap = false;
  function tapMode() { return !!(window.OmniA11y && OmniA11y.prefs && OmniA11y.prefs.tapZoom); }
  function cancel() { if (timer) { clearTimeout(timer); timer = null; } }
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    var hit = cardAt(e.target);
    if (!hit || tapMode()) return;
    cancel();
    startX = e.clientX; startY = e.clientY;
    timer = setTimeout(function () {
      timer = null;
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 600);
      if (navigator.vibrate) navigator.vibrate(15);
      showZoom(hit);
    }, HOLD_MS);
  }, { passive: true });
  document.addEventListener('pointermove', function (e) {
    if (timer && Math.hypot(e.clientX - startX, e.clientY - startY) > MOVE_PX) cancel();
  }, { passive: true });
  document.addEventListener('pointerup', cancel, { passive: true });
  document.addEventListener('pointercancel', cancel, { passive: true });
  document.addEventListener('contextmenu', function (e) {
    if (cardAt(e.target)) e.preventDefault();
  });
  document.addEventListener('click', function (e) {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); return; }
    if (e.target && e.target.id === 'zoomAction' && tapEl) {
      var box = document.getElementById('carddetail');
      if (box) box.style.display = 'none';
      bypassTap = true; tapEl.click(); bypassTap = false; tapEl = null; return;
    }
    if (!tapMode() || bypassTap) return;
    var hit = cardAt(e.target);
    if (!hit) return;
    e.preventDefault(); e.stopPropagation();
    tapEl = e.target.closest('#hand .card,#punits .card,#eunits .card,#env .zonechip.env');
    showZoom(hit);
    var body = document.getElementById('carddetailbody');
    if (body && !document.getElementById('zoomAction')) {
      var b = document.createElement('button');
      b.id = 'zoomAction'; b.type = 'button';
      b.textContent = t('執行原動作（出牌／攻擊／選取）', 'Do original action');
      body.appendChild(b);
    }
  }, true);

  window.OmniCardZoom = { show: function (c, zone) { showZoom({ c: c, zone: zone || '' }); },
    HOLD_MS: HOLD_MS };
})();
