/* "Guide" tab: a step-by-step explainer for the tool (added for acemyan.com).
 * Runs before app.js so the tab is picked up by initTabs(). Armenian UI falls back to English. */
(function (I) {
  'use strict';
  I.en.tab_guide = 'Guide';
  I.de.tab_guide = 'Anleitung';
  I['hy-rf'].tab_guide = 'Ուղեցույց';
  I['hy-cl'].tab_guide = 'Ուղեցոյց';

  I.en.guide_html = [
    '<h2>How to use ArmTranslit</h2>',
    '<p>ArmTranslit turns Armenian script into Latin letters. Pick a scheme, type or paste your text and copy the result. Everything runs in your browser, offline too, and no text is sent anywhere.</p>',
    '<h3>1. Convert a text</h3><ol>',
    '<li>Choose a <strong>scheme</strong> in the menu at the top. You can search by name or by short code, for example <code>LC-E</code> or <code>IPA</code>.</li>',
    '<li>Type or paste Armenian into the left field. No Armenian keyboard? Open <strong>⌨ Keyboard</strong> and click the letters, or tick <em>Type with my keyboard</em> to type on your normal keyboard with the layout you pick (for example <em>Phonetic (QWERTY)</em>).</li>',
    '<li>The Latin text appears on the right as you type. Use <strong>Copy</strong> or <strong>Download</strong>.</li>',
    '<li><strong>Example</strong> loads a sample text that fits the chosen scheme.</li></ol>',
    '<h3>2. Which scheme?</h3><ul>',
    '<li><strong>Library catalogues, bibliographies:</strong> ALA-LC. Take the version that fits your text: Eastern reformed (<code>LC-E</code>), Eastern classical (<code>LC-EC</code>) or Western (<code>LC-W</code>). These follow the 2022 table; for older catalogue records, the 1997/2011 versions are under <em>Obsolete</em>.</li>',
    '<li><strong>Linguistics, Classical Armenian:</strong> Hübschmann-Meillet-Benveniste (<code>HMB</code>), the scholarly standard. <code>ISO</code> 9985:2026 if you need the international standard; the withdrawn 1996 edition is <code>ISO96</code>.</li>',
    '<li><strong>Pronunciation:</strong> IPA, Eastern (<code>IPA-E</code>) or Western (<code>IPA-W</code>).</li>',
    '<li><strong>Names, everyday use, the web:</strong> Wikipedia (<code>WIKI</code>) or one of the simplified schemes; <em>Chat / Armenglish</em> for very informal text.</li>',
    '<li><strong>Older maps and documents:</strong> BGN/PCGN (<code>BGN</code>).</li>',
    '<li><strong>Turkish written in Armenian letters:</strong> Armeno-Turkish (<code>ArmTR</code>), see below.</li>',
    '<li>Not sure? Tick <strong>Compare all schemes</strong> under the result to see every scheme side by side.</li></ul>',
    '<h3>3. Eastern or Western, classical or reformed?</h3>',
    '<p>Check where your text comes from. Texts from Armenia are written in <strong>reformed spelling</strong> and read with Eastern pronunciation. Western Armenian texts and texts from Iran use <strong>classical spelling</strong>. Each scheme shows the spelling it expects under its name; the <em>Info</em> tab explains the differences.</p>',
    '<h3>Armeno-Turkish</h3>',
    '<p>From the 18th to the early 20th century, many Armenians in the Ottoman Empire spoke Turkish as their everyday language and wrote it in the Armenian alphabet. Novels, newspapers, Bible translations, song books and letters appeared in this <strong>Armeno-Turkish</strong>; Hovsep Vartanian’s <em>Akabi Hikâyesi</em> (1851) is often called the first novel in Turkish. Turkish-speaking Orthodox Christians did the same with Greek letters (Karamanlidika).</p>',
    '<p>The scheme <code>ArmTR</code> reads the letters with their Western Armenian values and writes the result in today’s Turkish alphabet: <span class="arm">պ</span> b, <span class="arm">բ</span> p, <span class="arm">տ</span> d, <span class="arm">թ</span> t, <span class="arm">կ</span> g, <span class="arm">ք</span> k, <span class="arm">ճ</span> c, <span class="arm">չ</span> ç, <span class="arm">ղ</span> ğ, <span class="arm">ը</span> ı, <span class="arm">իւ</span> ü, <span class="arm">էօ</span> ö, <span class="arm">ու</span> u, and <span class="arm">ե</span> before a vowel y (<span class="arm">եա</span> ya). A capital <span class="arm">Ի</span> becomes İ. Example: <span class="arm">Իսթանպուլ</span> → İstanbul.</p>',
    '<p>This is a first draft. Spelling varied between printers and decades, Ottoman long vowels in Arabic and Persian words are not marked, and some texts used <span class="arm">կ</span> and <span class="arm">ղ</span> differently. For editions, compare with the transcription standard of Hülya Çelik and Ani Sargsyan (<em>Nesir</em> 3, 2022).</p>',
    '<h3>4. Read the scheme table</h3>',
    '<p>The <button type="button" class="linkish" data-goto="tab-table">Scheme table</button> lists every letter with its Latin form, then the <strong>context rules</strong> (for example <span class="arm">ե</span> at the start of a word → <em>ye</em>) and <strong>whole-word exceptions</strong>. Rules and exceptions come before the table: the longest matching rule wins.</p>',
    '<h3>5. Make your own scheme</h3><ol>',
    '<li>Open <button type="button" class="linkish" data-goto="tab-custom">Custom scheme</button>. Pick a built-in scheme as a starting point and press <strong>New from current</strong>.</li>',
    '<li>Under <strong>Letters</strong>, change the output of any letter. With <strong>+ Add sequence</strong> you can give letter groups such as <span class="arm">ու</span> their own output.</li>',
    '<li>Use the <strong>diacritics bar</strong> to add marks: click into an output field, then click a mark. Accents go onto the letter before the cursor.</li>',
    '<li>Add <strong>context rules</strong> for letters that change with their position (word start, word end, after a vowel …), and <strong>whole-word exceptions</strong> as <code>word = output</code>, one per line.</li>',
    '<li>The result above updates live. Press <strong>Save</strong> to keep the scheme in this browser, <strong>Export JSON</strong> to keep a file, or <strong>Copy share link</strong> to send it to someone.</li></ol>',
    '<h3>6. Good to know</h3><ul>',
    '<li>Capitals are kept, and Armenian punctuation is converted (<span class="arm">։</span> → . and <span class="arm">՝</span> → ,).</li>',
    '<li>Your text, scheme and language are remembered in this browser. Add <code>?s=bgn</code> to the address to open with a scheme.</li>',
    '<li>Once opened, the tool also works offline, and you can install it as an app.</li>',
    '<li>Want to use it in your own code? See the <button type="button" class="linkish" data-goto="tab-lib">Library</button> tab.</li></ul>'
  ].join('');

  I.de.guide_html = [
    '<h2>So funktioniert ArmTranslit</h2>',
    '<p>ArmTranslit überträgt armenische Schrift in lateinische Buchstaben. System wählen, Text eingeben oder einfügen, Ergebnis kopieren. Alles läuft im Browser, auch offline, und kein Text wird irgendwohin geschickt.</p>',
    '<h3>1. Einen Text umschreiben</h3><ol>',
    '<li>Oben ein <strong>Umschriftsystem</strong> wählen. Du kannst nach dem Namen oder dem Kürzel suchen, etwa <code>LC-E</code> oder <code>IPA</code>.</li>',
    '<li>Armenischen Text ins linke Feld tippen oder einfügen. Keine armenische Tastatur? <strong>⌨ Tastatur</strong> öffnen und die Buchstaben anklicken, oder <em>Mit meiner Tastatur tippen</em> anhaken und mit der normalen Tastatur im gewählten Layout schreiben (etwa <em>Phonetisch (QWERTY)</em>).</li>',
    '<li>Rechts erscheint die Umschrift beim Tippen. Mit <strong>Kopieren</strong> oder <strong>Herunterladen</strong> übernehmen.</li>',
    '<li><strong>Beispiel</strong> lädt einen Beispieltext, der zum gewählten System passt.</li></ol>',
    '<h3>2. Welches System?</h3><ul>',
    '<li><strong>Bibliothekskataloge, Literaturangaben:</strong> ALA-LC, in der passenden Fassung: ostarmenisch reformiert (<code>LC-E</code>), ostarmenisch klassisch (<code>LC-EC</code>) oder westarmenisch (<code>LC-W</code>). Sie folgen der Tabelle von 2022; für ältere Katalogeinträge stehen die Fassungen 1997/2011 unter <em>Veraltet</em>.</li>',
    '<li><strong>Sprachwissenschaft, Altarmenisch:</strong> Hübschmann-Meillet-Benveniste (<code>HMB</code>), der wissenschaftliche Standard. <code>ISO</code> 9985:2026, wenn es die internationale Norm sein soll; die zurückgezogene Ausgabe von 1996 heißt <code>ISO96</code>.</li>',
    '<li><strong>Aussprache:</strong> IPA, ostarmenisch (<code>IPA-E</code>) oder westarmenisch (<code>IPA-W</code>).</li>',
    '<li><strong>Namen, Alltag, Internet:</strong> Wikipedia (<code>WIKI</code>) oder eines der vereinfachten Systeme; <em>Chat / Armenglish</em> für ganz informelle Texte.</li>',
    '<li><strong>Ältere Karten und Dokumente:</strong> BGN/PCGN (<code>BGN</code>).</li>',
    '<li><strong>Türkisch in armenischer Schrift:</strong> Armeno-Türkisch (<code>ArmTR</code>), siehe unten.</li>',
    '<li>Unsicher? <strong>Alle Systeme vergleichen</strong> unter dem Ergebnis anhaken, dann stehen alle nebeneinander.</li></ul>',
    '<h3>3. Ost oder West, klassisch oder reformiert?</h3>',
    '<p>Schau, woher dein Text kommt. Texte aus Armenien stehen in <strong>reformierter Rechtschreibung</strong> und werden ostarmenisch gelesen. Westarmenische Texte und Texte aus dem Iran verwenden die <strong>klassische Rechtschreibung</strong>. Jedes System zeigt unter seinem Namen, welche Schreibung es erwartet; der Reiter <em>Info</em> erklärt die Unterschiede.</p>',
    '<h3>Armeno-Türkisch</h3>',
    '<p>Vom 18. bis ins frühe 20. Jahrhundert sprachen viele Armenier im Osmanischen Reich im Alltag Türkisch und schrieben es mit armenischen Buchstaben. In diesem <strong>Armeno-Türkisch</strong> erschienen Romane, Zeitungen, Bibelübersetzungen, Liederbücher und Briefe; Hovsep Vartanians <em>Akabi Hikâyesi</em> (1851) gilt oft als erster Roman in türkischer Sprache. Türkischsprachige orthodoxe Christen taten dasselbe mit griechischen Buchstaben (Karamanlidika).</p>',
    '<p>Das System <code>ArmTR</code> liest die Buchstaben mit ihren westarmenischen Lautwerten und schreibt das Ergebnis im heutigen türkischen Alphabet: <span class="arm">պ</span> b, <span class="arm">բ</span> p, <span class="arm">տ</span> d, <span class="arm">թ</span> t, <span class="arm">կ</span> g, <span class="arm">ք</span> k, <span class="arm">ճ</span> c, <span class="arm">չ</span> ç, <span class="arm">ղ</span> ğ, <span class="arm">ը</span> ı, <span class="arm">իւ</span> ü, <span class="arm">էօ</span> ö, <span class="arm">ու</span> u, und <span class="arm">ե</span> vor Vokal y (<span class="arm">եա</span> ya). Großes <span class="arm">Ի</span> wird İ. Beispiel: <span class="arm">Իսթանպուլ</span> → İstanbul.</p>',
    '<p>Das ist ein erster Entwurf. Die Schreibung schwankte zwischen Druckereien und Jahrzehnten, osmanische Langvokale in arabischen und persischen Wörtern werden nicht markiert, und manche Texte verwenden <span class="arm">կ</span> und <span class="arm">ղ</span> anders. Für Editionen lohnt der Vergleich mit dem Transkriptionsstandard von Hülya Çelik und Ani Sargsyan (<em>Nesir</em> 3, 2022).</p>',
    '<h3>4. Die Tabelle lesen</h3>',
    '<p>Die <button type="button" class="linkish" data-goto="tab-table">Tabelle</button> zeigt jeden Buchstaben mit seiner lateinischen Form, darunter die <strong>Kontextregeln</strong> (etwa <span class="arm">ե</span> am Wortanfang → <em>ye</em>) und die <strong>Ausnahmen für ganze Wörter</strong>. Regeln und Ausnahmen gehen vor; die längste passende Regel gewinnt.</p>',
    '<h3>5. Ein eigenes System bauen</h3><ol>',
    '<li><button type="button" class="linkish" data-goto="tab-custom">Eigenes System</button> öffnen, ein vorhandenes System als Ausgangspunkt wählen und <strong>Neu aus aktuellem</strong> drücken.</li>',
    '<li>Unter <strong>Buchstaben</strong> die Ausgabe jedes Buchstabens ändern. Mit <strong>+ Folge hinzufügen</strong> bekommen Buchstabengruppen wie <span class="arm">ու</span> eine eigene Ausgabe.</li>',
    '<li>Über die <strong>Leiste mit Diakritika</strong> Zeichen einfügen: in ein Ausgabefeld klicken, dann das Zeichen wählen. Akzente kommen auf den Buchstaben vor dem Cursor.</li>',
    '<li><strong>Kontextregeln</strong> für Buchstaben anlegen, die sich je nach Stellung ändern (Wortanfang, Wortende, nach Vokal …), und <strong>Ausnahmen</strong> als <code>Wort = Ausgabe</code>, eine pro Zeile.</li>',
    '<li>Oben siehst du das Ergebnis sofort. <strong>Speichern</strong> behält das System in diesem Browser, <strong>JSON exportieren</strong> sichert es als Datei, <strong>Link zum Teilen kopieren</strong> teilt es.</li></ol>',
    '<h3>6. Gut zu wissen</h3><ul>',
    '<li>Großbuchstaben bleiben erhalten, armenische Satzzeichen werden umgewandelt (<span class="arm">։</span> → . und <span class="arm">՝</span> → ,).</li>',
    '<li>Text, System und Sprache merkt sich der Browser. Mit <code>?s=bgn</code> in der Adresse öffnet das Tool gleich mit einem System.</li>',
    '<li>Einmal geöffnet, funktioniert das Tool auch offline und lässt sich als App installieren.</li>',
    '<li>Im eigenen Code verwenden? Siehe den Reiter <button type="button" class="linkish" data-goto="tab-lib">Bibliothek</button>.</li></ul>'
  ].join('');

  var info = document.getElementById('tab-info');
  if (!info) return;
  var tab = document.createElement('button');
  tab.setAttribute('role', 'tab'); tab.id = 'tab-guide';
  tab.setAttribute('aria-controls', 'panel-guide'); tab.setAttribute('aria-selected', 'false'); tab.tabIndex = -1;
  tab.setAttribute('data-i18n', 'tab_guide'); tab.textContent = 'Guide';
  info.before(tab);
  var panel = document.createElement('section');
  panel.id = 'panel-guide'; panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', 'tab-guide');
  panel.className = 'card prose guide'; panel.hidden = true;
  panel.setAttribute('data-i18n-html', 'guide_html');
  document.getElementById('panel-info').before(panel);
  // links inside the guide switch tabs
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('[data-goto]'); if (!b) return;
    var t = document.getElementById(b.getAttribute('data-goto'));
    if (t) { t.click(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
})(window.ARMT_I18N);
