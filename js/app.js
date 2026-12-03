/* armtranslit web app — UI only. The engine lives in lib/js/armtranslit.js */
(function () {
  'use strict';

  var AT = window.ArmTranslit;
  var $ = function (id) { return document.getElementById(id); };
  var ABOUT = !document.getElementById('input');   // about.html: info and library only

  // ---------- storage (never trusted to exist) ----------
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem('armtranslit.' + k); return v == null ? d : JSON.parse(v); }
      catch (e) { return d; }
    },
    set: function (k, v) { try { localStorage.setItem('armtranslit.' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  var LETTERS = 'աբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփքօֆ'.split('').concat(['ու', 'և']);

  // ---------- i18n ----------
  var I = window.ARMT_I18N;
  var lang = pickLang();
  function pickLang() {
    var ids = I.langs.map(function (l) { return l.id; });
    if (window.ARMT_SITE_LANG && ids.indexOf(window.ARMT_SITE_LANG) >= 0) return window.ARMT_SITE_LANG;   // acemyan.com: the site's language wins
    var q = new URLSearchParams(location.search).get('lang');
    if (q && ids.indexOf(q) >= 0) return q;
    var saved = store.get('lang', null);
    if (saved && ids.indexOf(saved) >= 0) return saved;
    var nl = (navigator.language || '').toLowerCase();
    return nl.indexOf('hyw') === 0 ? 'hy-wa' : nl.indexOf('hy') === 0 ? 'hy-rf' : 'en';
  }
  function t(key, vars) {
    var chain = lang === 'hy-wa' ? ['hy-wa', 'hy-cl', 'en'] : [lang, 'en'];
    var v;
    for (var i = 0; i < chain.length && v == null; i++) v = I[chain[i]][key];
    if (v == null) v = key;
    if (vars) v = v.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return v;
  }
  var ORTHO_KEYS = { 'Classical Armenian, Eastern & Western (both spellings)': 'o_any', 'Classical / any': 'o_any', 'Any': 'o_any', 'Reformed (Eastern)': 'o_rf',
    'Classical (Eastern pronunciation)': 'o_cl_e', 'Classical (Western pronunciation)': 'o_cl_w',
    'Armeno-Turkish (Turkish in Armenian script)': 'o_armtr' };
  function orthoLabel(o) { return ORTHO_KEYS[o] ? t(ORTHO_KEYS[o]) : (o || ''); }
  function groupLabel(g) { var v = t('g_' + g); return v === 'g_' + g ? g : v; }
  function descFor(d) { return ((I.desc[lang] || {})[d.id]) || d.description || ''; }

  // ---------- samples ----------
  // Real texts (public domain). Second entry of each list: the alphabet, for checking capitals.
  var ALPHA_CL = 'Ա ա Բ բ Գ գ Դ դ Ե ե Զ զ Է է Ը ը Թ թ Ժ ժ Ի ի Լ լ Խ խ Ծ ծ Կ կ Հ հ Ձ ձ Ղ ղ Ճ ճ Մ մ Յ յ Ն ն Շ շ Ո ո Չ չ Պ պ Ջ ջ Ռ ռ Ս ս Վ վ Տ տ Ր ր Ց ց Ւ ւ Փ փ Ք ք Օ օ Ֆ ֆ\nԱՅԲՈՒԲԵՆ Այբուբեն այբուբեն';
  var ALPHA_RF = 'Ա ա Բ բ Գ գ Դ դ Ե ե Զ զ Է է Ը ը Թ թ Ժ ժ Ի ի Լ լ Խ խ Ծ ծ Կ կ Հ հ Ձ ձ Ղ ղ Ճ ճ Մ մ Յ յ Ն ն Շ շ Ո ո Չ չ Պ պ Ջ ջ Ռ ռ Ս ս Վ վ Տ տ Ր ր Ց ց Ու ու Փ փ Ք ք և Օ օ Ֆ ֆ\nԱՅԲՈՒԲԵՆ Այբուբեն այբուբեն';
  // Hovhannes Tumanyan, «Հայոց լեռներում» (1902), stanzas 1–2
  var TUMANYAN_RF = 'Մեր ճամփեն խավար, մեր ճամփեն գիշեր,\nՈւ մենք անհատնում\nԷն անլույս մըթնում\nԵրկա՜ր դարերով գընում ենք դեպ վեր\nՀայոց լեռներում,\nԴըժար լեռներում։\n\nՏանում ենք հընուց մեր գանձերն անգին,\nՄեր գանձերը ծով,\nԻնչ որ դարերով\nԵրկնել է, ծընել մեր խորունկ հոգին\nՀայոց լեռներում,\nԲարձըր լեռներում։';
  var TUMANYAN_CL = TUMANYAN_RF.replace('խավար', 'խաւար').replace('անլույս', 'անլոյս').replace('դեպ', 'դէպ');
  // Daniel Varuzhan, «Մուսային», opening poem of «Հացին երգը» (1921)
  var VARUZHAN = 'Թէ ջըլապինդ մըշակն ի՛նչպէս կը փարի\nԻր կոր մաճին, կը պատռէ լանջն հողերուն։\nԵւ սահանքին տակ արփական շողերուն\nԻ՛նչպէս կ՚ըլլան լերկ ակօսները՝ բերրի։\nԹէ շիկագոյն ցորեանն ի՛նչպէս կալին մէջ\nԿը բըրգանայ, եւ աղորիք կը մռընչեն.\nԻ՛նչպէս կ՚յորդի քաղցած խըմորը տաշտէն,\nԶոր հուսկ կ՚եփեն գեղջուկ փուռին մէջ անշէջ։';
  var EXAMPLES = {
    // Bible, Classical Armenian (1895 Bagratuni edition): Prov 1:2 (the first sentence written in Armenian), Gen 1:1–3, John 1:1, Matt 6:9–13, Luke 2:14
    grabar: ['Ճանաչել զիմաստութիւն եւ զխրատ, իմանալ զբանս հանճարոյ։\n\nԻ սկզբանէ արար Աստուած զերկին եւ զերկիր։\nԵւ երկիր էր աներեւոյթ եւ անպատրաստ, եւ խաւար ի վերայ անդնդոց. եւ Հոգի Աստուծոյ շրջէր ի վերայ ջուրց։\nԵւ ասաց Աստուած. Եղիցի լոյս։ Եւ եղեւ լոյս։\n\nԻ սկզբանէ էր Բանն, եւ Բանն էր առ Աստուած, եւ Աստուած էր Բանն։\n\nՀայր մեր որ յերկինս, սուրբ եղիցի անուն քո։ եկեսցէ արքայութիւն քո. եղիցին կամք քո որպէս յերկինս եւ յերկրի։ զհաց մեր հանապազորդ տուր մեզ այսօր։ եւ թող մեզ զպարտիս մեր, որպէս եւ մեք թողումք մերոց պարտապանաց։ եւ մի՛ տանիր զմեզ ի փորձութիւն, այլ փրկեա զմեզ ի չարէն. զի քո է արքայութիւն եւ զօրութիւն եւ փառք յաւիտեանս. ամէն։\n\nՓառք ի բարձունս Աստուծոյ, եւ յերկիր խաղաղութիւն, ի մարդիկ հաճութիւն։', ALPHA_CL],
    ea_classical: [TUMANYAN_CL, ALPHA_CL],
    wa_classical: [VARUZHAN, ALPHA_CL],
    ea_reformed: [TUMANYAN_RF, ALPHA_RF],
    // constructed example sentence ("This book is a Turkish text written in Armenian letters. Istanbul, Göz, Dağ, güzel")
    armtr: ['Պու քիթափ Էրմէնիճէ հարֆլէրլէ եազըլմըշ Թիւրքչէ պիր մէթինտիր։\nԻսթանպուլ, կէօզ, տաղ, կիւզէլ, չոճուգ, եօլ։', ALPHA_CL]
  };
  function sampleKind(def) {
    if (I.sampleFor[lang]) return I.sampleFor[lang];     // Armenian UI: only that variety
    if (def && EXAMPLES[def.sample]) return def.sample;   // English UI: what the scheme is for
    var o = (def && def.orthography) || '';
    return /western/i.test(o) ? 'wa_classical' : /reformed/i.test(o) ? 'ea_reformed' : 'ea_classical';
  }
  function isSample(x) {
    for (var k in EXAMPLES) if (EXAMPLES[k].indexOf(x) >= 0) return true;
    return false;
  }
  function swapSample() {   // keep an unedited sample in step with scheme/language
    var inp = $('input').value;
    if (!inp || !isSample(inp)) return;
    var list = EXAMPLES[sampleKind(getDef(current))], alpha = inp === ALPHA_CL || inp === ALPHA_RF;
    if (inp !== list[alpha ? 1 : 0]) { $('input').value = list[alpha ? 1 : 0]; autoGrow(); }
  }
  function posOpts() { return [['', t('opt_anywhere')], ['initial', t('opt_initial')], ['final', t('opt_final')], ['medial', t('opt_medial')],
    ['notInitial', t('opt_notInitial')], ['notFinal', t('opt_notFinal')], ['standalone', t('opt_standalone')]]; }
  function ctxOpts() { return [['', t('opt_any')], ['vowel', t('opt_vowel')], ['consonant', t('opt_consonant')]]; }
  function nextOpts() { return ctxOpts().concat([['end', t('opt_end')]]); }

  var BUILTIN_IDS = AT.listSchemes().map(function (s) { return s.id; });
  var customs = store.get('custom', []).filter(function (d) { return safeRegister(d); });
  var current = pickInitialScheme();
  var ed = null;          // scheme being edited
  var edDirty = false;
  var edTouched = false;  // user edited something this session

  // ---------- helpers ----------
  function safeRegister(d) {
    try { AT.registerScheme(d); return true; } catch (e) { console.warn('bad custom scheme', e); return false; }
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function upperFirst(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  // capital form of a romanisation: first letter upper (keeps combining marks)
  function capRoman(v) {
    if (!v) return v;
    var first = String.fromCodePoint(v.codePointAt(0));
    return first.toUpperCase() + v.slice(first.length);
  }
  var tableNoCase = false;   // IPA etc.: no capital forms
  function romanPair(v) {
    if (v === undefined) return '<span class="muted">—</span>';
    if (v === '') return '∅';
    var c = tableNoCase ? v : capRoman(v);
    return c === v ? esc(v) : '<span class="cap">' + esc(c) + '</span> ' + esc(v);
  }
  var toastTimer;
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function debounce(fn, ms) { var h; return function () { clearTimeout(h); h = setTimeout(fn, ms); }; }
  function getDef(id) { try { return AT.getScheme(id); } catch (e) { return null; } }
  function allSchemes() { return AT.listSchemes(); }

  function pickInitialScheme() {
    var q = new URLSearchParams(location.search).get('s');
    if (q && getDef(q)) return getDef(q).id;
    var saved = store.get('scheme', null);
    return saved && getDef(saved) ? saved : 'hmb';
  }

  // ---------- scheme select ----------
  function fillSelect() {
    var sel = $('system'); sel.innerHTML = '';
    var groups = {};
    allSchemes().forEach(function (s) {
      var g = s.group || 'Custom';
      if (BUILTIN_IDS.indexOf(s.id) < 0) g = 'Custom';
      (groups[g] = groups[g] || []).push(s);
    });
    ['Scholarly', 'Standards', 'Phonetic', 'Informal', 'Armeno-Turkish', 'Obsolete', 'Custom'].concat(Object.keys(groups)).forEach(function (g) {
      if (!groups[g]) return;
      var og = el('optgroup', { label: groupLabel(g), 'data-group': g });
      groups[g].forEach(function (s) {
        var o = el('option', { value: s.id });
        var unsaved = g === 'Custom' && !customs.some(function (c) { return c.id === s.id; });
        o.textContent = s.name + (s.short ? ' · ' + s.short : '') + (unsaved ? ' ' + t('ed_unsaved') : '');
        og.appendChild(o);
      });
      sel.appendChild(og);
      delete groups[g];
    });
    if (!getDef(current)) current = 'hmb';
    sel.value = current;
    fillPicker();
  }

  // ---------- scheme picker (compact, searchable; obsolete schemes fold away) ----------
  var showOld = false;
  function fillPicker() {
    var box = $('picker-groups'); box.innerHTML = '';
    Array.prototype.forEach.call($('system').children, function (og) {
      var grp = og.getAttribute('data-group') || 'Custom', old = grp === 'Obsolete';
      var g = el('div', { class: 'pg g-' + grp, role: 'group' }, old
        ? '<button type="button" class="pg-h pg-fold" aria-expanded="false">' + esc(og.label) + ' (' + og.children.length + ') <span aria-hidden="true">▸</span></button>'
        : '<div class="pg-h">' + esc(og.label) + '</div>');
      Array.prototype.forEach.call(og.children, function (o) {
        var d = getDef(o.value) || {};
        var b = el('button', { type: 'button', role: 'option', class: 'po' + (old ? ' po-old' : ''), 'data-id': o.value, 'aria-selected': o.value === current,
          title: orthoLabel(d.orthography), 'data-search': (o.textContent + ' ' + o.value + ' ' + orthoLabel(d.orthography)).toLowerCase() },
          (d.short ? '<span class="chip">' + esc(d.short) + '</span>' : '') +
          '<span class="po-name">' + esc(o.textContent.replace(/ · [^·]*$/, '')) + '</span>');
        g.appendChild(b);
      });
      box.appendChild(g);
    });
    syncPicker();
  }
  // quick row: the five common schemes plus the current one, one click each
  var QUICK = ['hmb', 'iso9985_2026', 'alalc', 'wiki', 'ipa_ea'];
  function fillQuick() {
    var q = $('quick'); if (!q) return;
    var ids = QUICK.filter(function (id) { return getDef(id); });
    if (ids.indexOf(current) < 0) ids.push(current);
    q.innerHTML = ids.map(function (id) { var d = getDef(id) || {};
      return '<button type="button" data-id="' + esc(id) + '" aria-pressed="' + (id === current) + '" title="' + esc(d.name || id) + '">' + esc(d.short || id) + '</button>'; }).join('');
  }
  function syncPicker() {
    fillQuick();
    var d = getDef(current) || {};
    $('picker-name').textContent = d.name || current;
    $('picker-short').textContent = d.short || '';
    document.querySelectorAll('#picker-groups .po').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-id') === current); });
  }
  function visibleOpts() { return Array.prototype.filter.call(document.querySelectorAll('#picker-groups .po'), function (b) { return !b.hidden; }); }
  function openPicker(on) {
    var pp = $('picker-panel');
    pp.hidden = !on;
    $('picker-btn').setAttribute('aria-expanded', on);
    if (on) {
      pp.style.left = '';   // keep the panel inside the window (it is wider than the picker)
      var r = pp.getBoundingClientRect(), over = r.right - (document.documentElement.clientWidth - 16);
      if (over > 0 && getComputedStyle(pp).position === 'absolute') pp.style.left = -Math.min(over, r.left - 16) + 'px';
      $('picker-search').value = ''; filterPicker();
      var cur = document.querySelector('#picker-groups .po[aria-selected="true"]');
      if (matchMedia('(any-pointer: fine)').matches) $('picker-search').focus(); else if (cur) cur.focus();
      if (cur) cur.scrollIntoView({ block: 'nearest' });
    }
  }
  function filterPicker() {
    var q = $('picker-search').value.trim().toLowerCase(), any = false;
    var open = showOld || !!q || (getDef(current) || {}).group === 'Obsolete';
    document.querySelectorAll('#picker-groups .pg').forEach(function (g) {
      var shown = 0, fold = g.querySelector('.pg-fold');
      g.querySelectorAll('.po').forEach(function (b) { var miss = q && b.getAttribute('data-search').indexOf(q) < 0; b.hidden = miss || (!!fold && !open); if (!miss) shown++; });
      if (fold) { fold.setAttribute('aria-expanded', open); fold.lastChild.textContent = open ? '▾' : '▸'; }
      g.hidden = !shown; any = any || shown > 0;
    });
    $('picker-none').hidden = any;
  }
  function initPicker() {
    $('picker-btn').addEventListener('click', function () { openPicker($('picker-panel').hidden); });
    $('picker-search').addEventListener('input', filterPicker);
    if ($('quick')) $('quick').addEventListener('click', function (e) { var b = e.target.closest('[data-id]'); if (b) setScheme(b.getAttribute('data-id')); });
    $('picker-groups').addEventListener('click', function (e) {
      var f = e.target.closest('.pg-fold'); if (f) { showOld = !showOld; filterPicker(); return; }
      var b = e.target.closest('.po'); if (!b) return;
      openPicker(false); setScheme(b.getAttribute('data-id')); $('picker-btn').focus();
    });
    $('picker').addEventListener('keydown', function (e) {
      if ($('picker-panel').hidden) return;
      var opts = visibleOpts(), i = opts.indexOf(document.activeElement);
      if (e.key === 'Escape') { openPicker(false); $('picker-btn').focus(); e.preventDefault(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        var n = e.key === 'ArrowDown' ? (i < 0 ? 0 : Math.min(i + 1, opts.length - 1)) : (i <= 0 ? 0 : i - 1);
        if (opts[n]) opts[n].focus();
      } else if (e.key === 'Enter' && document.activeElement === $('picker-search') && opts.length) {
        e.preventDefault(); opts[0].click();
      }
    });
    document.addEventListener('click', function (e) { if (!$('picker-panel').hidden && !$('picker').contains(e.target)) openPicker(false); });
  }

  function setScheme(id) {
    current = id;
    $('system').value = id;
    syncPicker();
    store.set('scheme', id);
    var url = new URL(location.href); url.searchParams.set('s', id);
    history.replaceState(null, '', url.pathname + url.search + url.hash);
    var d = getDef(id);
    $('scheme-desc').textContent = descFor(d);
    swapSample();
    convert();
    renderTable();
  }

  // ---------- conversion ----------
  var saveText = debounce(function () { store.set('text', $('input').value); }, 400);

  function convert() {
    var txt = $('input').value;
    var out = '';
    try { out = AT.armtranslit(current, txt); } catch (e) { out = '⚠ ' + e.message; }
    $('output').textContent = out;
    var n = txt.length;
    $('count').textContent = n === 1 ? t('char1') : t('chars', { n: n });
    if (!$('compare').hidden) renderCompare();
    saveText();
  }

  function renderCompare() {
    var txt = $('input').value, body = $('compare-body');
    body.innerHTML = '';
    allSchemes().forEach(function (s) {
      var tr = el('tr', { 'data-id': s.id, title: t('use', { name: s.name }) });
      if (s.id === current) tr.className = 'current';
      var r; try { r = AT.armtranslit(s.id, txt); } catch (e) { r = '⚠ ' + e.message; }
      tr.appendChild(el('td', null, esc(s.short || s.id)));
      var td = el('td'); td.textContent = r || '—'; tr.appendChild(td);
      body.appendChild(tr);
    });
  }

  // ---------- scheme table ----------
  function describeWords(list) {
    return list.map(function (w) {
      var a = function (x) { return '<span class="arm">' + esc(x) + '</span>'; };
      if (w.charAt(0) === '*' && w.slice(-1) === '*') return t('w_contains', { x: a(w.slice(1, -1)) });
      if (w.charAt(0) === '*') return t('w_ends', { x: a(w.slice(1)) });
      if (w.slice(-1) === '*') return t('w_starts', { x: a(w.slice(0, -1)) });
      return '<span class="arm">' + esc(w) + '</span>';
    }).join(', ');
  }

  function describeRule(r) {
    var w = r.when || {}, c = [];
    var letters = function (x) { return '<span class="arm">' + esc(x.split('').join(' ')) + '</span>'; };
    if (w.pos) c.push(t('pos_' + w.pos));
    if (w.prev) c.push(t('after_' + w.prev));
    if (w.next) c.push(t('before_' + w.next));
    if (w.nextIn) c.push(t('before_in', { x: letters(w.nextIn) }));
    if (w.nextNot) c.push(t('not_before', { x: letters(w.nextNot) }));
    if (w.words) c.push(t('only_in', { x: describeWords(w.words) }));
    if (w.notWords) c.push(t('except_in', { x: describeWords(w.notWords) }));
    return '<span class="m">' + esc(upperFirst(r.match)) + ' ' + esc(r.match) + '</span> → <span class="v">' + romanPair(r.value) + '</span> ' +
      '<span class="c">' + (c.length ? c.join('; ') : t('always')) + '</span>';
  }

  function renderTable() {
    var d = getDef(current); if (!d) return;
    tableNoCase = !!d.noCase;
    $('table-title').textContent = d.name;
    $('table-meta').innerHTML = '<span>' + esc(orthoLabel(d.orthography)) + '</span>' + (d.group ? '<span class="chip g-' + (isCustom(d.id) ? 'Custom' : d.group) + '">' + esc(groupLabel(isCustom(d.id) ? 'Custom' : d.group)) + '</span>' : '');
    var ctxKeys = {};
    (d.rules || []).forEach(function (r) { ctxKeys[r.match] = true; });
    var keys = LETTERS.slice();
    Object.keys(d.map).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    var grid = $('letter-grid'); grid.innerHTML = '';
    keys.forEach(function (k) {
      var v = d.map[k];
      var cls = 'lt' + (k.length > 1 && k !== 'ու' ? ' seq' : '') + (ctxKeys[k] ? ' ctx' : '');
      var up = k === 'և' ? '' : upperFirst(k);
      var html = '<div class="a">' + esc(up) + (up ? '<small>' + esc(k) + '</small>' : esc(k)) + '</div>' +
        '<div class="l">' + romanPair(v) + '</div>' +
        (ctxKeys[k] ? '<div class="flag">' + esc(t('ctx_flag')) + '</div>' : '');
      var card = el('div', { class: cls, lang: 'hy' }, html);
      grid.appendChild(card);
    });
    var ul = $('rule-list'); ul.innerHTML = '';
    var rs = d.rules || [];
    for (var i = 0; i < rs.length;) {
      var key = JSON.stringify(rs[i].when || {}), j = i + 1;
      while (j < rs.length && JSON.stringify(rs[j].when || {}) === key) j++;
      if (j - i >= 4) {   // many rules, same condition (e.g. IPA schwa): one line
        var pairs = rs.slice(i, j).map(function (r) { return '<span class="m">' + esc(r.match) + '</span> → <span class="v">' + esc(r.value) + '</span>'; }).join(', ');
        var cond = describeRule(rs[i]).replace(/^.*<\/span> /, '');
        ul.appendChild(el('li', null, pairs + ' ' + cond));
      } else for (var x = i; x < j; x++) ul.appendChild(el('li', null, describeRule(rs[x])));
      i = j;
    }
    Object.keys(d.words || {}).forEach(function (w) {
      ul.appendChild(el('li', null, '<span class="m">' + esc(upperFirst(w)) + ' ' + esc(w) + '</span> → <span class="v">' + romanPair(d.words[w]) + '</span> <span class="c">' + esc(t('whole_word')) + '</span>'));
    });
    if (!ul.children.length) ul.appendChild(el('li', { class: 'empty' }, esc(t('no_rules'))));
    var extra = '';
    if (d.prime) extra += '<p class="small">' + t('separator_html', { c: esc(d.prime.char), d: d.prime.digraphs.map(esc).join(', ') }) + '</p>';
    if (d.schwa) extra += '<p class="small">' + t('schwa_html') + '</p>';
    if (d.url) extra += '<p class="small"><a href="' + esc(d.url) + '" target="_blank" rel="noopener">' + esc(t('reference')) + '</a></p>';
    $('extra-info').innerHTML = extra;
  }

  // ---------- tabs ----------
  function initTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
    function show(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        $(t.getAttribute('aria-controls')).hidden = !on;
      });
      store.set('tab', tab.id);
      if (tab.id === 'tab-custom' && !ed) openEditorFor(current);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
        if (j === null) return;
        var n = tabs[(j + tabs.length) % tabs.length]; n.focus(); show(n);
      });
    });
    var saved = $(store.get('tab', 'tab-table'));
    if (saved && location.hash.indexOf('#scheme=') !== 0) show(saved);
    return show;
  }

  // ---------- custom editor ----------
  // custom scheme ids: c-1, c-2, … (first free number)
  function newId() {
    var used = {};
    allSchemes().concat(customs).forEach(function (d) { var m = /^c-(\d+)$/.exec(d.id || ''); if (m) used[m[1]] = 1; });
    var n = 1; while (used[n]) n++;
    return 'c-' + n;
  }

  function isCustom(id) { return BUILTIN_IDS.indexOf(id) < 0; }

  function openEditorFor(id) {
    var d = getDef(id) || getDef('hmb');
    if (isCustom(d.id)) { ed = clone(d); }
    else {
      ed = clone(d);
      ed.id = newId();
      ed.name = d.name + ' ' + t('ed_custom_suffix');
      ed.short = ed.id.toUpperCase();
      ed.group = 'Custom';
      ed.description = t('ed_based', { x: d.name });
      delete ed.url;
    }
    edDirty = !isCustom(d.id);
    renderEditor();
  }

  function fillEdPick() {
    var p = $('ed-pick'); p.innerHTML = '';
    var g1 = el('optgroup', { label: t('ed_mine') });
    customs.forEach(function (c) { var o = el('option', { value: c.id }); o.textContent = c.name; g1.appendChild(o); });
    if (ed && !customs.some(function (c) { return c.id === ed.id; })) {
      var o = el('option', { value: ed.id }); o.textContent = (ed.name || t('ed_untitled')) + ' ' + t('ed_unsaved'); g1.appendChild(o);
    }
    p.appendChild(g1);
    var g2 = el('optgroup', { label: t('ed_builtin') });
    BUILTIN_IDS.forEach(function (id) { var o = el('option', { value: 'base:' + id }); o.textContent = getDef(id).name; g2.appendChild(o); });
    p.appendChild(g2);
    if (ed) p.value = ed.id;
  }

  function renderEditor() {
    fillEdPick();
    $('ed-name').value = ed.name || '';
    // letters
    var map = $('ed-map'); map.innerHTML = '';
    var keys = LETTERS.slice();
    Object.keys(ed.map).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    keys.forEach(function (k) {
      var cell = el('div', { class: 'ed-cell' });
      cell.appendChild(el('span', { lang: 'hy' }, esc(k)));
      var inp = el('input', { type: 'text', 'data-key': k, 'aria-label': t('ed_output_for', { x: k }), placeholder: t('ed_kept') });
      inp.value = ed.map[k] == null ? '' : ed.map[k];
      cell.appendChild(inp);
      if (LETTERS.indexOf(k) < 0) cell.appendChild(el('button', { type: 'button', class: 'x', 'data-del': k, 'aria-label': t('ed_remove') + ' ' + k, title: t('ed_remove') }, '×'));
      map.appendChild(cell);
    });
    renderRules();
    $('ed-words').value = Object.keys(ed.words || {}).map(function (w) { return w + ' = ' + ed.words[w]; }).join('\n');
    $('ed-prime-on').checked = !!ed.prime;
    $('ed-prime-char').value = ed.prime ? ed.prime.char : 'ʹ';
    $('ed-prime-dg').value = ed.prime ? ed.prime.digraphs.join(' ') : 'zh kh ts dz gh ch sh';
    status();
  }

  function opts(list, val) {
    return list.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === (val || '') ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('');
  }

  function renderRules() {
    var tb = $('ed-rules'); tb.innerHTML = '';
    (ed.rules || []).forEach(function (r, i) {
      var w = r.when || {};
      var tr = el('tr', { 'data-i': i });
      tr.innerHTML =
        '<td><input data-f="match" lang="hy" aria-label="' + esc(t('ed_match')) + '" value="' + esc(r.match) + '"></td>' +
        '<td><input data-f="value" aria-label="' + esc(t('ed_output')) + '" value="' + esc(r.value) + '"></td>' +
        '<td><select data-f="pos" aria-label="' + esc(t('ed_pos')) + '">' + opts(posOpts(), w.pos) + '</select></td>' +
        '<td><select data-f="prev" aria-label="' + esc(t('ed_after')) + '">' + opts(ctxOpts(), w.prev) + '</select></td>' +
        '<td><select data-f="next" aria-label="' + esc(t('ed_before')) + '">' + opts(nextOpts(), w.next) + '</select></td>' +
        '<td><input data-f="notWords" lang="hy" aria-label="' + esc(t('ed_except')) + '" placeholder="' + esc(t('ed_except_ph')) + '" value="' + esc((w.notWords || []).join(', ')) + '"></td>' +
        '<td style="white-space:nowrap"><button type="button" class="btn ghost" data-act="up" title="' + esc(t('ed_up')) + '" aria-label="' + esc(t('ed_up')) + '">↑</button>' +
        '<button type="button" class="btn ghost" data-act="del" title="' + esc(t('ed_del_rule')) + '" aria-label="' + esc(t('ed_del_rule')) + '">×</button></td>';
      tb.appendChild(tr);
    });
  }

  function readRuleRow(tr) {
    var g = function (f) { return tr.querySelector('[data-f="' + f + '"]').value; };
    var old = (ed.rules || [])[+tr.getAttribute('data-i')] || {};
    var r = { match: g('match').trim(), value: g('value'), when: {} };
    var keep = old.when || {};
    for (var k in keep) if (['pos', 'prev', 'next', 'notWords'].indexOf(k) < 0) r.when[k] = keep[k];
    ['pos', 'prev', 'next'].forEach(function (f) { if (g(f)) r.when[f] = g(f); });
    var nw = g('notWords').split(/[\s,]+/).filter(Boolean);
    if (nw.length) r.when.notWords = nw;
    if (!Object.keys(r.when).length) delete r.when;
    return r;
  }

  function status(msg) {
    var saved = customs.some(function (c) { return c.id === ed.id; });
    $('ed-status').textContent = msg || (edDirty || !saved ? t('ed_st_unsaved') : t('ed_st_saved'));
  }

  // apply editor state live to the converter
  function edChanged() {
    edDirty = true; edTouched = true;
    if (!ed.name) ed.name = t('ed_untitled');
    if (safeRegister(ed)) {
      if (current !== ed.id || !$('system').querySelector('option[value="' + ed.id + '"]')) { current = ed.id; fillSelect(); }
      setScheme(ed.id);
    }
    status();
  }

  function saveEd() {
    var i = customs.findIndex(function (c) { return c.id === ed.id; });
    var copy = clone(ed);
    if (i >= 0) customs[i] = copy; else customs.push(copy);
    store.set('custom', customs);
    edDirty = false; edTouched = false;
    safeRegister(ed);
    fillSelect(); fillEdPick(); setScheme(ed.id);
    status(); toast(t('ed_saved_toast'));
  }

  function b64urlEncode(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(s) {
    var bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function exportable(d) {
    var o = { id: d.id, name: d.name, short: d.short, group: 'Custom', orthography: d.orthography, description: d.description, map: d.map };
    if (d.rules && d.rules.length) o.rules = d.rules;
    if (d.words && Object.keys(d.words).length) o.words = d.words;
    if (d.punctuation) o.punctuation = d.punctuation;
    if (d.prime) o.prime = d.prime;
    return o;
  }
  function adopt(obj, how) {
    if (!obj || typeof obj !== 'object' || !obj.map) throw new Error(t('ed_not_scheme'));
    obj = clone(obj);
    if (!obj.id || !isCustom(obj.id) || getDef(obj.id)) { obj.id = newId(); obj.short = obj.id.toUpperCase(); }
    obj.group = 'Custom';
    obj.name = obj.name || t('ed_imported_name');
    AT.compile(obj);           // validate
    ed = obj; edDirty = true;
    renderEditor(); edChanged();
    status(t('ed_press_save', { x: how }));
  }

  function initEditor(showTab) {
    $('ed-pick').addEventListener('change', function () {
      var v = this.value;
      if (edDirty && edTouched && !confirmLeave()) { this.value = ed.id; return; }
      edTouched = false;
      if (v.indexOf('base:') === 0) openEditorFor(v.slice(5));
      else openEditorFor(v);
      if (!edDirty) setScheme(ed.id); else edChanged();
    });
    $('ed-name').addEventListener('input', function () { ed.name = this.value; fillEdPick(); edChanged(); fillSelect(); });
    $('ed-map').addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-key'); if (!k) return;
      if (e.target.value === '') delete ed.map[k]; else ed.map[k] = e.target.value;
      edChanged();
    });
    $('ed-map').addEventListener('click', function (e) {
      var k = e.target.getAttribute('data-del'); if (!k) return;
      delete ed.map[k]; renderEditor(); edChanged();
    });
    $('ed-add-btn').addEventListener('click', function () {
      var k = $('ed-add-key').value.trim().toLowerCase();
      if (!k || !/^[Ա-ֈ]+$/.test(k)) { toast(t('ed_need_arm')); return; }
      if (ed.map[k] == null) ed.map[k] = '';
      $('ed-add-key').value = '';
      renderEditor();
      var inp = document.querySelector('#ed-map input[data-key="' + k + '"]'); if (inp) inp.focus();
    });
    $('ed-rules').addEventListener('input', function (e) {
      var tr = e.target.closest('tr'); if (!tr) return;
      ed.rules[+tr.getAttribute('data-i')] = readRuleRow(tr);
      edChanged();
    });
    $('ed-rules').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var i = +b.closest('tr').getAttribute('data-i');
      if (b.dataset.act === 'del') ed.rules.splice(i, 1);
      if (b.dataset.act === 'up' && i > 0) ed.rules.splice(i - 1, 0, ed.rules.splice(i, 1)[0]);
      renderRules(); edChanged();
    });
    $('ed-rule-add').addEventListener('click', function () {
      ed.rules = ed.rules || [];
      ed.rules.push({ match: '', value: '' });
      renderRules();
      var rows = $('ed-rules').querySelectorAll('tr');
      rows[rows.length - 1].querySelector('input').focus();
    });
    $('ed-words').addEventListener('input', function () {
      var w = {};
      this.value.split('\n').forEach(function (line) {
        var m = line.split('='); if (m.length < 2) return;
        var k = m[0].trim().toLowerCase(), v = m.slice(1).join('=').trim();
        if (k) w[k] = v;
      });
      ed.words = w; edChanged();
    });
    function primeChanged() {
      if ($('ed-prime-on').checked) ed.prime = { char: $('ed-prime-char').value || 'ʹ', digraphs: $('ed-prime-dg').value.split(/[\s,]+/).filter(Boolean) };
      else delete ed.prime;
      edChanged();
    }
    ['ed-prime-on', 'ed-prime-char', 'ed-prime-dg'].forEach(function (id) { $(id).addEventListener('input', primeChanged); });

    $('ed-save').addEventListener('click', saveEd);
    $('ed-new').addEventListener('click', function () {
      if (edTouched && !customs.some(function (c) { return c.id === ed.id; }) && !confirmLeave()) return;
      if (isCustom(current)) {
        ed = clone(getDef(current)); ed.id = newId(); ed.short = ed.id.toUpperCase(); ed.name = (ed.name || t('ed_untitled')) + ' ' + t('ed_copy_suffix');
        renderEditor();
      } else openEditorFor(current);
      edChanged();
    });
    $('ed-delete').addEventListener('click', function () {
      if (!window.confirm(t('ed_confirm_del', { x: ed.name }))) return;
      customs = customs.filter(function (c) { return c.id !== ed.id; });
      store.set('custom', customs);
      edDirty = edTouched = false;
      location.replace(location.pathname + '?s=hmb');   // simplest way to drop it from the registry
    });
    $('ed-export').addEventListener('click', function () {
      download(JSON.stringify(exportable(ed), null, 2), (ed.name || 'scheme').replace(/[^\w-]+/g, '_') + '.json', 'application/json');
    });
    $('ed-import').addEventListener('change', function () {
      var f = this.files[0]; if (!f) return;
      f.text().then(function (txt) { adopt(JSON.parse(txt), t('ed_imported')); }).catch(function (e) { status(t('ed_import_fail', { x: e.message })); });
      this.value = '';
    });
    $('ed-share').addEventListener('click', function () {
      var url = location.origin + location.pathname + '#scheme=' + b64urlEncode(JSON.stringify(exportable(ed)));
      copyText(url, t('link_copied'));
    });

    // shared scheme in URL
    if (location.hash.indexOf('#scheme=') === 0) {
      try {
        showTab($('tab-custom'));
        adopt(JSON.parse(b64urlDecode(location.hash.slice(8))), t('ed_shared'));
      } catch (e) { toast(t('ed_bad_share')); }
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  function confirmLeave() { return window.confirm(t('ed_confirm_leave', { x: ed.name || t('ed_untitled') })); }

  // ---------- copy / download ----------
  function copyText(txt, msg) {
    function fallback() {
      var ta = el('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(msg); } catch (e) { toast(t('copy_fail')); }
      ta.remove();
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { toast(msg); }, fallback);
    else fallback();
  }
  function download(content, name, type) {
    var a = el('a', { href: URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' })), download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  // ---------- info ----------
  function renderInfo() {
    var tb = $('info-schemes'); if (!tb) return; tb.innerHTML = '';
    allSchemes().filter(function (s) { return !isCustom(s.id); }).forEach(function (s) {
      var name = s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>' : esc(s.name);
      tb.appendChild(el('tr', null, '<td>' + name + '</td><td><code>' + esc(s.id) + '</code></td><td>' + esc(groupLabel(s.group || '')) +
        '</td><td>' + esc(orthoLabel(s.orthography)) + '</td><td class="small">' + esc(descFor(s)) + '</td>'));
    });
    renderPunct(); renderOrthoTable();
    $('info-font').innerHTML = t('info_font_html', { v: esc(AT.version) });
    if ($('lib-ids')) $('lib-ids').innerHTML = t('lib_ids_html', { x: BUILTIN_IDS.map(function (i) { return '<code>' + i + '</code>'; }).join(', ') });
  }

  // ---------- classical vs reformed examples (language-neutral) ----------
  var ORTHO_EX = [['Յովհաննէս', 'Հովհաննես', 'յ- → հ-, է → ե'], ['Թումանեան', 'Թումանյան', 'եա → յա'], ['գիւղ', 'գյուղ', 'իւ → յու'],
    ['լոյս', 'լույս', 'ոյ → ույ'], ['առաւօտ', 'առավոտ', 'աւ → ավ, օ → ո'], ['Աստուած', 'Աստված', 'ուա → վա'],
    ['ծառայ', 'ծառա', '-այ → -ա'], ['եւ', 'և', 'եւ → և']];
  function renderOrthoTable() {
    var tb = $('ortho-body'); if (!tb) return;
    tb.innerHTML = ORTHO_EX.map(function (r) {
      return '<tr><td class="arm">' + esc(r[0]) + '</td><td class="arm">' + esc(r[1]) + '</td><td class="arm muted">' + esc(r[2]) + '</td></tr>';
    }).join('');
  }

  // ---------- punctuation box ----------
  function renderPunct() {
    var tb = $('punct-body'); if (!tb) return;
    var k = lang === 'en' ? 'en' : lang;
    tb.innerHTML = '';
    I.punct.forEach(function (p) {
      var to = p.to === null ? t('p_removed') : p.to === '' ? t('p_kept') : '<code>' + esc(p.to) + '</code>';
      var name = (p.name[k] || p.name['hy-cl'] || p.name.en);
      tb.appendChild(el('tr', null, '<td class="arm big">' + esc(p.c) + '</td><td>' + esc(name) +
        (k === 'en' ? '' : '') + '</td><td class="small">' + esc(p.use[k] || p.use['hy-cl'] || p.use.en) + '</td><td>' + to + '</td>'));
    });
  }

  // ---------- theme ----------
  function initTheme() {
    if (!$('theme-btn')) return;   // acemyan.com: the site header owns the theme
    $('theme-btn').addEventListener('click', function () {
      var root = document.documentElement;
      var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      root.dataset.theme = dark ? 'light' : 'dark';
      store.set('theme', root.dataset.theme);
      try { localStorage.setItem('armtranslit.theme', root.dataset.theme); } catch (e) { /* ignore */ }
    });
  }

  // ---------- input box grows with its text (no inner scrollbar) ----------
  function autoGrow() {
    var t = $('input');
    t.style.height = 'auto';
    t.style.height = Math.max(t.scrollHeight, 150) + 'px';
  }

  // ---------- on-screen keyboard ----------
  // Physical layouts map key positions (KeyboardEvent.code) to letters. Approximate.
  var CODES = [
    ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'],
    ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash'],
    ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote'],
    ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash']
  ];
  // Checked against Microsoft "Armenian Eastern (Legacy)", "Armenian Western (Legacy)" and
  // "Armenian Phonetic" (kbdlayout.info). Letters: Shift gives the capital; other keys use shift{}.
  // The legacy layouts put ASCII ":" on key 1; we type the Armenian full stop ։ instead.
  var NUM_ROW = ['՝', '։', 'ձ', 'յ', '՛', ',', '-', '.', '«', '»', 'օ', 'ռ', 'ժ'];
  var LEGACY_SHIFT = { Backquote: '՜', Digit1: '1', Digit4: '3', Digit5: '4', Digit6: '9', Digit7: 'և', Digit8: '(', Digit9: ')', Backslash: '՞' };
  var LAYOUTS = {
    alpha: { key: 'kb_alpha', rows: ['աբգդեզէըթժ', 'իլխծկհձղճմ', 'յնշոչպջռսվ', 'տրցւփքօֆև'].map(function (r) { return r.split(''); }) },
    east: { key: 'kb_east', physical: true, shift: LEGACY_SHIFT, rows: [NUM_ROW,
      ['խ', 'ւ', 'է', 'ր', 'տ', 'ե', 'ը', 'ի', 'ո', 'պ', 'չ', 'ջ', "'"],
      ['ա', 'ս', 'դ', 'ֆ', 'ք', 'հ', 'ճ', 'կ', 'լ', 'թ', 'փ'],
      ['զ', 'ց', 'գ', 'վ', 'բ', 'ն', 'մ', 'շ', 'ղ', 'ծ']] },
    west: { key: 'kb_west', physical: true, shift: LEGACY_SHIFT, rows: [NUM_ROW,
      ['խ', 'վ', 'է', 'ր', 'դ', 'ե', 'ը', 'ի', 'ո', 'բ', 'չ', 'ջ', "'"],
      ['ա', 'ս', 'տ', 'ֆ', 'կ', 'հ', 'ճ', 'ք', 'լ', 'թ', 'փ'],
      ['զ', 'ց', 'գ', 'ւ', 'պ', 'ն', 'մ', 'շ', 'ղ', 'ծ']] },
    phon: { key: 'kb_phon', physical: true,
      shift: { Backquote: '՜', Minus: '—', Semicolon: '։', Quote: '"', Comma: '<', Period: '>', Slash: '՞' },
      rows: [
      ['՝', 'է', 'թ', 'փ', 'ձ', 'ջ', 'ւ', 'և', 'ր', 'չ', 'ճ', '-', 'ժ'],
      ['ք', 'ո', 'ե', 'ռ', 'տ', 'ը', 'ւ', 'ի', 'օ', 'պ', 'խ', 'ծ', 'շ'],
      ['ա', 'ս', 'դ', 'ֆ', 'գ', 'հ', 'յ', 'կ', 'լ', ';', '՛'],
      ['զ', 'ղ', 'ց', 'վ', 'բ', 'ն', 'մ', ',', '․', '/']] }
  };
  // typing through a real keyboard only makes sense with one (not on touch-only devices)
  var CAN_PHYS = !!(window.matchMedia && matchMedia('(any-hover: hover) and (any-pointer: fine)').matches);
  var kbdShift = false;
  var kbdLayout = LAYOUTS[store.get('kbdLayout', 'alpha')] ? store.get('kbdLayout', 'alpha') : 'alpha';
  var kbdPhys = !!store.get('kbdPhys', false);
  var physMap = {}, physShift = {};
  function buildPhysMap() {
    physMap = {};
    var L = LAYOUTS[kbdLayout];
    if (!L.physical) return;
    L.rows.forEach(function (row, r) { row.forEach(function (ch, c) { if (CODES[r][c]) physMap[CODES[r][c]] = ch; }); });
    physShift = L.shift || {};
  }
  function shiftOf(c, code, sh) { return sh && sh[code] ? sh[code] : c === 'և' ? c : c.toUpperCase(); }
  function shiftCh(c, code) { return kbdShift ? shiftOf(c, code, LAYOUTS[kbdLayout].shift) : c; }
  function insertText(txt) {
    var ta = $('input'), a = ta.selectionStart, b = ta.selectionEnd;
    ta.setRangeText(txt, a, b, 'end');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function keyBtn(ch, code) {
    var c = shiftCh(ch, code);
    return '<button type="button" data-ch="' + esc(c) + '" lang="hy">' + esc(c) + '</button>';
  }
  function renderKbd() {
    var L = LAYOUTS[kbdLayout], html = '';
    L.rows.forEach(function (row, ri) {
      html += '<div class="kbd-row' + (L.physical ? ' phys r' + ri : '') + '">' + row.map(function (ch, c) { return keyBtn(ch, L.physical ? CODES[ri][c] : null); }).join('');
      if (!L.physical && ri === 3) html += keyBtn('ու');
      html += '</div>';
    });
    if (!L.physical) {
      html += '<div class="kbd-row">' + ['։', '՝', '՛', '՞', '՜', '«', '»', '֊', '՚', ','].map(function (ch) { return keyBtn(ch); }).join('') + '</div>';
    }
    html += '<div class="kbd-row fnrow">' +
      '<button type="button" class="fn w2" data-fn="shift" aria-pressed="' + kbdShift + '">⇧ ' + esc(t('kb_shift')) + '</button>' +
      (L.physical ? keyBtn('ու') : '') +
      '<button type="button" class="fn w4" data-ch=" ">' + esc(t('kb_space')) + '</button>' +
      '<button type="button" class="fn w2" data-fn="back" aria-label="' + esc(t('kb_back')) + '">⌫</button>' +
      '<button type="button" class="fn w2" data-ch="\n">↵ ' + esc(t('kb_enter')) + '</button>' +
      '<button type="button" class="fn w2" data-fn="hide">' + esc(t('kb_hide')) + '</button></div>';
    $('kbd').innerHTML = html;
    $('kbd-phys-wrap').hidden = !L.physical || !CAN_PHYS;
  }
  function fillKbdLayouts() {
    var sel = $('kbd-layout'); sel.innerHTML = '';
    Object.keys(LAYOUTS).forEach(function (k) {
      var o = el('option', { value: k }); o.textContent = t(LAYOUTS[k].key); sel.appendChild(o);
    });
    sel.value = kbdLayout;
  }
  function setKbd(on) {
    $('kbd-wrap').hidden = !on;
    $('kbd-btn').setAttribute('aria-pressed', on);
    store.set('kbd', on);
    if (on) renderKbd();
  }
  function initKbd() {
    fillKbdLayouts(); buildPhysMap();
    $('kbd-phys').checked = kbdPhys;
    $('kbd-btn').addEventListener('click', function () { setKbd($('kbd-wrap').hidden); });
    $('kbd-layout').addEventListener('change', function () {
      kbdLayout = this.value; store.set('kbdLayout', kbdLayout); buildPhysMap(); renderKbd();
    });
    $('kbd-phys').addEventListener('change', function () { kbdPhys = this.checked; store.set('kbdPhys', kbdPhys); $('input').focus(); });
    // keep the caret in the textarea while clicking keys
    $('kbd').addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
    $('kbd').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var fn = b.getAttribute('data-fn'), ta = $('input');
      if (fn === 'shift') { kbdShift = !kbdShift; renderKbd(); return; }
      if (fn === 'hide') { setKbd(false); return; }
      if (fn === 'back') {
        var a = ta.selectionStart, z = ta.selectionEnd;
        if (a === z && a > 0) a -= (a > 1 && /[\uDC00-\uDFFF]/.test(ta.value[a - 1])) ? 2 : 1;
        ta.setRangeText('', a, z, 'end');
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
      insertText(b.getAttribute('data-ch'));
      if (kbdShift) { kbdShift = false; renderKbd(); }
    });
    // typing on the real keyboard in the chosen layout
    $('input').addEventListener('keydown', function (e) {
      if (!kbdPhys || !CAN_PHYS || !LAYOUTS[kbdLayout].physical || $('kbd-wrap').hidden || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      var ch = physMap[e.code]; if (!ch) return;
      e.preventDefault();
      insertText(e.shiftKey ? shiftOf(ch, e.code, physShift) : ch);
    });
    if (store.get('kbd', false)) setKbd(true);
  }

  // ---------- language ----------
  function applyI18n() {
    var L = I.langs.filter(function (l) { return l.id === lang; })[0];
    document.documentElement.lang = L.html;
    document.title = t('doc_title');
    document.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = t(n.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-html]').forEach(function (n) { n.innerHTML = t(n.getAttribute('data-i18n-html')); });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (n) { n.placeholder = t(n.getAttribute('data-i18n-ph')); });
    document.querySelectorAll('[data-i18n-title]').forEach(function (n) { n.title = t(n.getAttribute('data-i18n-title')); });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (n) { n.setAttribute('aria-label', t(n.getAttribute('data-i18n-aria'))); });
    if ($('output')) $('output').setAttribute('data-empty', t('out_empty'));
    if ($('lib-version')) $('lib-version').textContent = AT.version;
  }
  function setLang(id) {
    lang = id; store.set('lang', id);
    document.querySelectorAll('#lang-buttons button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === id); });
    applyI18n();
    if (ABOUT) { renderInfo(); return; }
    fillSelect(); fillKbdLayouts();
    if (!$('kbd-wrap').hidden) renderKbd();
    renderInfo();
    if (ed) renderEditor();
    setScheme(current);
  }
  var SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
  var LANG_ICONS = {   // sunrise/sunset: Feather icons (MIT)
    latin: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><text x="12" y="18.5" text-anchor="middle" font-family="Georgia, Times New Roman, serif" font-size="19" font-weight="700" letter-spacing="-1" fill="currentColor">Aa</text></svg>',
    globe: SVG + '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    sunrise: SVG + '<path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="2" x2="12" y2="9"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/><line x1="23" y1="22" x2="1" y2="22"/><polyline points="8 6 12 2 16 6"/></svg>',
    sunset: SVG + '<path d="M17 18a5 5 0 0 0-10 0"/><line x1="12" y1="9" x2="12" y2="2"/><line x1="4.22" y1="10.22" x2="5.64" y2="11.64"/><line x1="1" y1="18" x2="3" y2="18"/><line x1="21" y1="18" x2="23" y2="18"/><line x1="18.36" y1="11.64" x2="19.78" y2="10.22"/><line x1="23" y1="22" x2="1" y2="22"/><polyline points="16 5 12 9 8 5"/></svg>'
  };
  function initLang() {
    var box = $('lang-buttons');
    if (!box) { applyI18n(); return; }   // acemyan.com: the site header owns the language
    I.langs.forEach(function (l) {
      var b = el('button', { type: 'button', 'data-lang': l.id, lang: l.html, 'aria-pressed': l.id === lang, title: l.hint },
        '<span class="lb-badge" aria-hidden="true"><img src="img/lang-' + l.icon + '.svg" alt="" width="28" height="28"></span><span class="lb-text"><span class="lb-main">' + esc(l.label) + '</span>' +
        (l.sub ? '<span class="lb-sub">' + esc(l.sub) + '</span>' : '') + '</span>');
      box.appendChild(b);
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (b && b.getAttribute('data-lang') !== lang) setLang(b.getAttribute('data-lang'));
    });
    applyI18n();
  }

  // ---------- boot ----------
  function boot() {
    if (ABOUT) { initLang(); initTheme(); renderInfo(); return; }
    initLang();
    initPicker();
    fillSelect();
    $('input').value = store.get('text', '');
    $('system').addEventListener('change', function () { setScheme(this.value); });
    $('input').addEventListener('input', function () { convert(); autoGrow(); });
    window.addEventListener('resize', debounce(autoGrow, 100));
    initKbd();
    $('clear-btn').addEventListener('click', function () { $('input').value = ''; convert(); autoGrow(); $('input').focus(); });
    $('example-btn').addEventListener('click', function () {
      var kind = sampleKind(getDef(current)), list = EXAMPLES[kind];
      var i = (list.indexOf($('input').value) + 1) % list.length;
      $('input').value = list[i]; convert(); autoGrow();
      toast(t('sample', { x: i ? t('s_alpha') : t('s_' + kind) }));
    });
    $('copy-btn').addEventListener('click', function () { copyText($('output').textContent, t('copied')); });
    $('download-btn').addEventListener('click', function () {
      download($('output').textContent, 'transliteration-' + current + '.txt', 'text/plain');
    });
    $('compare-toggle').addEventListener('change', function () {
      $('compare').hidden = !this.checked; store.set('compare', this.checked);
      if (this.checked) renderCompare();
    });
    $('compare-body').addEventListener('click', function (e) {
      var tr = e.target.closest('tr'); if (tr) setScheme(tr.getAttribute('data-id'));
    });
    if (store.get('compare', false)) { $('compare-toggle').checked = true; $('compare').hidden = false; }
    initTheme();
    renderInfo();
    var showTab = initTabs();
    initEditor(showTab);
    if (!ed) setScheme(current);
    autoGrow();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(autoGrow);
    window.addEventListener('beforeunload', function (e) { if (ed && edDirty && edTouched) { e.preventDefault(); e.returnValue = ''; } });
  }

  boot();
  window.ArmTranslitApp = { setLang: function (id) { if (id !== lang) setLang(id); } };
})();
