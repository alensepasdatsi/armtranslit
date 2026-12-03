/* Custom-scheme editor: a bar of diacritics and special letters (added for acemyan.com).
 * Click into any output field of the editor, then click a mark: combining marks go onto the letter
 * before the cursor (and are merged into one character where Unicode has one, e.g. e + ̄ = ē). */
(function (I) {
  'use strict';
  I.en.ed_dia = 'Diacritics & special letters';
  I.en.ed_dia_note = 'Click into an output field, then click a mark. Accents go onto the letter before the cursor.';
  I.de.ed_dia = 'Diakritika & Sonderzeichen';
  I.de.ed_dia_note = 'In ein Ausgabefeld klicken, dann ein Zeichen wählen. Akzente kommen auf den Buchstaben vor dem Cursor.';
  I['hy-rf'].ed_dia = 'Տարբերիչ նշաններ և հատուկ տառեր';
  I['hy-rf'].ed_dia_note = 'Սեղմեք ելքի դաշտում, ապա ընտրեք նշանը։ Շեշտանշանները դրվում են կուրսորից առաջ գտնվող տառի վրա։';
  I['hy-cl'].ed_dia = 'Տարբերիչ նշաններ եւ յատուկ տառեր';
  I['hy-cl'].ed_dia_note = 'Սեղմէք ելքի դաշտում, ապա ընտրէք նշանը։ Շեշտանշանները դրւում են կուրսորից առաջ գտնուող տառի վրայ։';

  // combining marks (shown on a dotted circle) and ready-made letters
  var MARKS = [['̄', 'macron'], ['́', 'acute'], ['̀', 'grave'], ['̂', 'circumflex'], ['̌', 'caron'],
    ['̆', 'breve'], ['̃', 'tilde'], ['̈', 'diaeresis'], ['̇', 'dot above'], ['̣', 'dot below'],
    ['̱', 'macron below'], ['̔', 'reversed comma above'], ['̓', 'comma above'], ['̧', 'cedilla']];
  var CHARS = 'ʿ ʼ ʻ ʹ ’ ə ɛ ɔ ɑ ɾ ʃ ʒ χ ɣ ʁ ł ǰ ṙ ṛ ž š č ǧ ʰ ʷ ·'.split(' ');

  var panel = document.getElementById('panel-custom');
  if (!panel) return;
  var bar = document.createElement('div');
  bar.className = 'dia';
  bar.innerHTML = '<div class="dia-head"><span class="dia-t" data-i18n="ed_dia"></span><span class="muted small" data-i18n="ed_dia_note"></span></div>' +
    '<div class="dia-keys">' +
    MARKS.map(function (m) { return '<button type="button" class="dia-k mark" data-ch="' + m[0] + '" title="' + m[1] + '">◌' + m[0] + '</button>'; }).join('') +
    '<span class="dia-sep" aria-hidden="true"></span>' +
    CHARS.map(function (c) { return '<button type="button" class="dia-k" data-ch="' + c + '">' + c + '</button>'; }).join('') +
    '</div>';
  panel.querySelector('.panel-head').after(bar);

  var last = null;
  panel.addEventListener('focusin', function (e) {
    var t = e.target;
    if (t.matches('input[type="text"], textarea') && !t.closest('.dia')) last = t;
  });
  // keep focus in the field while clicking a key
  bar.addEventListener('mousedown', function (e) { if (e.target.closest('.dia-k')) e.preventDefault(); });
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('.dia-k'); if (!b) return;
    if (!last || !document.body.contains(last)) { last = panel.querySelector('#ed-map input'); if (!last) return; }
    var ch = b.getAttribute('data-ch'), v = last.value;
    var s = last.selectionStart == null ? v.length : last.selectionStart, end = last.selectionEnd == null ? s : last.selectionEnd;
    var before = v.slice(0, s) + ch, after = v.slice(end);
    var merged = before.normalize('NFC');
    last.value = merged + after;
    last.focus();
    last.setSelectionRange(merged.length, merged.length);
    last.dispatchEvent(new Event('input', { bubbles: true }));
  });
})(window.ARMT_I18N);
