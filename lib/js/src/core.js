/* armtranslit core — Armenian → Latin transliteration engine.
 * Build wraps this file into UMD (armtranslit.js) and ESM (armtranslit.mjs).
 * __DATA__ is replaced by the resolved contents of lib/schemes.json. */
'use strict';

const DATA = __DATA__;

// Armenian letters (incl. և, ligatures handled before matching)
const WORD_RE_SRC = '[Ա-Ֆՠ-ֈ]+';
const LIGATURES = { 'ﬓ': 'մն', 'ﬔ': 'մե', 'ﬕ': 'մի', 'ﬖ': 'վն', 'ﬗ': 'մխ' };
const LIG_RE = /[ﬓ-ﬗ]/g;

const VOWELS = new Set(DATA.vowels);
const isArm = (c) => { const k = c ? c.charCodeAt(0) : 0; return (k >= 0x531 && k <= 0x556) || (k >= 0x560 && k <= 0x588); };

const registry = new Map();   // id -> compiled scheme

function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

/** Turn a plain scheme object into a fast, ready-to-run form. */
function compile(def) {
  if (!def || typeof def !== 'object') throw new TypeError('scheme must be an object');
  if (!def.map) throw new TypeError('scheme.map is required');

  const map = Object.create(null);
  let maxLen = 1;
  for (const [k, v] of Object.entries(def.map)) {
    const key = k.toLowerCase();
    map[key] = v;
    if (key.length > maxLen) maxLen = key.length;
  }

  const rules = Object.create(null);  // match string -> [rule]
  for (const r of def.rules || []) {
    const key = r.match.toLowerCase();
    (rules[key] || (rules[key] = [])).push(compileRule(r));
    if (key.length > maxLen) maxLen = key.length;
  }

  const words = Object.create(null);
  for (const [k, v] of Object.entries(def.words || {})) words[k.toLowerCase()] = v;

  const punct = Object.assign(Object.create(null), DATA.punctuation, def.punctuation || {});
  for (const c of DATA.strip) if (!(c in punct)) punct[c] = '';
  // in-word marks (՛ ՜ ՞) are removed before word matching so words stay whole
  const strip = new Set(DATA.strip.concat(def.strip || []));
  const stripRe = new RegExp('[' + [...strip].map(escapeRe).join('') + ']', 'g');
  const punctKeys = Object.keys(punct).filter((k) => !strip.has(k)).sort((a, b) => b.length - a.length).map(escapeRe);
  const re = new RegExp(WORD_RE_SRC + (punctKeys.length ? '|' + punctKeys.join('|') : ''), 'g');

  const prime = def.prime ? { char: def.prime.char, set: new Set(def.prime.digraphs) } : null;

    // upper: letters with a language-specific capital (Turkish i → İ); caseFix: cased output → replacement
  const upper = def.upper ? Object.assign(Object.create(null), def.upper) : null;
  const caseFix = def.caseFix ? Object.entries(def.caseFix) : null;

  return { id: def.id, def, map, rules, words, punct, re, stripRe, prime, maxLen, noCase: !!def.noCase, schwa: def.schwa || false, upper, caseFix };
}

function compileRule(r) {
  const w = r.when || {};
  const out = { value: r.value, len: r.match.length, pos: w.pos, prev: w.prev, next: w.next, nextNot: w.nextNot || '', nextIn: w.nextIn || '', prevIn: w.prevIn || '' };
  if (w.notWords) out.not = wordMatcher(w.notWords);
  if (w.words) out.only = wordMatcher(w.words);
  return out;
}

// "*հայ" = ends with, "հայ*" = starts with, "*հայ*" = contains, else exact
function wordMatcher(list) {
  const exact = new Set(), tests = [];
  for (const raw of list) {
    const p = raw.toLowerCase(), s = p.startsWith('*'), e = p.endsWith('*');
    const core = p.slice(s ? 1 : 0, e ? -1 : undefined);
    if (s && e) tests.push((w) => w.includes(core));
    else if (s) tests.push((w) => w.endsWith(core));
    else if (e) tests.push((w) => w.startsWith(core));
    else exact.add(p);
  }
  return (w) => exact.has(w) || tests.some((t) => t(w));
}

function prevIsVowel(w, i) {
  if (i === 0) return false;
  const c = w[i - 1];
  return VOWELS.has(c) || (c === 'ւ' && w[i - 2] === 'ո');
}

function ruleOk(r, w, i) {
  const end = i + r.len, n = w.length;
  switch (r.pos) {
    case undefined: break;
    case 'initial': if (i !== 0) return false; break;
    case 'final': if (end !== n) return false; break;
    case 'medial': if (i === 0 || end === n) return false; break;
    case 'notInitial': if (i === 0) return false; break;
    case 'notFinal': if (end === n) return false; break;
    case 'standalone': if (i !== 0 || end !== n) return false; break;
    default: return false;
  }
  if (r.next) {
    const c = w[end];
    if (r.next === 'vowel' ? !VOWELS.has(c)
      : r.next === 'consonant' ? !(c && isArm(c) && !VOWELS.has(c))
      : r.next === 'end' ? end !== n : true) return false;
  }
  if (r.nextNot && w[end] && r.nextNot.indexOf(w[end]) >= 0) return false;
  if (r.nextIn && !(w[end] && r.nextIn.indexOf(w[end]) >= 0)) return false;
  if (r.prevIn && !(i > 0 && r.prevIn.indexOf(w[i - 1]) >= 0)) return false;
  if (r.prev) {
    const v = prevIsVowel(w, i);
    if (r.prev === 'vowel' ? !v : r.prev === 'consonant' ? (i === 0 || v) : r.prev === 'start' ? i !== 0 : false) return false;
  }
  if (r.not && r.not(w)) return false;
  if (r.only && !r.only(w)) return false;
  return true;
}

function translitWord(s, w, trace) {
  const hit = s.words[w];
  if (hit !== undefined) { if (trace) trace.push({ src: w, out: hit, kind: 'word' }); return hit; }
  const units = [];   // { src, out }
  let i = 0;
  const n = w.length;
  while (i < n) {
    let piece = null, step = 1, kind = 'map';
    for (let len = Math.min(s.maxLen, n - i); len >= 1 && piece === null; len--) {
      const key = len === 1 ? w[i] : w.substr(i, len);
      const rs = s.rules[key];
      if (rs) for (const r of rs) if (ruleOk(r, w, i)) { piece = r.value; step = len; kind = 'rule'; break; }
      if (piece === null && s.map[key] !== undefined) { piece = s.map[key]; step = len; }
    }
    if (piece === null) { piece = w[i]; step = 1; kind = 'raw'; }
    units.push({ src: w.substr(i, step), out: piece, after: '', kind });
    i += step;
  }
  if (s.schwa) insertSchwa(units, s.schwa);
  let out = '';
  for (const u of units) {
    let pre = '';
    if (s.prime && out && u.out && s.prime.set.has(out[out.length - 1] + u.out[0])) pre = s.prime.char;
    out += pre + u.out + u.after;
    if (trace) trace.push({ src: u.src, out: pre + u.out + u.after, kind: u.after ? 'schwa' : pre ? 'prime' : u.kind });
  }
  return out;
}

// Unwritten schwa (approximate), after Dum-Tragut 2009, Armenian: Modern Eastern Armenian §1.2.
// Initial clusters: the consonants before the first vowel are split from the right, the last one
//   being the vowel's onset; the rest pair up as CəC, a lone one gets Cə
//   (գրել ɡəɾɛl, դպրոց dəpɾɔt͡sʰ, Մկրտիչ məkəɾtit͡ʃʰ).
// No ə before a glide (գյուղ), after ֆ (loans), or in initial ս/շ/զ + stop (normative əs-,
//   colloquially none; we write none).
// Medial clusters: none (երկնել, մարտկոց). Final: ə before a last ր/ռ/ղ that follows a
//   consonant (վագր vɑɡəɾ, աստղ ɑstəʁ), not after յ (հայր).
const STOPS = new Set('բգդպտկփթքծձցճջչ');
function isVowelUnit(u) { return VOWELS.has(u.src[0]) || u.src[0] === 'և'; }
function insertSchwa(units, opt) {
  const sch = typeof opt === 'string' ? opt : 'ə';
  const n = units.length;
  if (!n) return;
  const mark = (k) => { if (units[k].src !== 'ֆ') units[k].after = sch; };
  let first = 0;
  while (first < n && !isVowelUnit(units[first])) first++;
  if (first === n) return;                                   // no vowel: leave as is
  // initial run 0..first-1
  if (first >= 2) {
    let onset = first - 1;
    if ('յւ'.includes(units[onset].src)) onset--;            // C + glide onset
    let lo = 0, hi = onset - 1;
    while (hi - lo + 1 >= 2) { mark(hi - 1); hi -= 2; }
    if (hi === lo) {
      const skip = 'սշզ'.includes(units[0].src) && units[1] && STOPS.has(units[1].src);
      if (!skip) mark(0);
    }
  }
  // final consonant + ր/ռ/ղ
  const last = units[n - 1], prev = units[n - 2];
  if (n >= 3 && 'րռղ'.includes(last.src) && prev && !isVowelUnit(prev) && prev.src !== 'յ' && prev.src !== last.src) mark(n - 2);
}

function toUpper(x, s) {
  if (s && s.upper) x = x.replace(/./gu, (c) => s.upper[c] || c);
  return x.toUpperCase();
}

function applyCase(orig, lower, res, s) {
  if (orig === lower || !res) return res;
  let out = res;
  if (orig.length > 1 && orig === orig.toUpperCase()) out = toUpper(res, s);
  else if (orig[0] !== lower[0]) {
    const first = String.fromCodePoint(res.codePointAt(0));
    out = toUpper(first, s) + res.slice(first.length);
  }
  if (s && s.caseFix) for (const [k, v] of s.caseFix) out = out.split(k).join(v);
  return out;
}

function resolve(scheme) {
  if (typeof scheme === 'string') {
    const s = registry.get(scheme) || registry.get(scheme.toLowerCase());
    if (!s) throw new Error('Unknown scheme "' + scheme + '". Known: ' + [...registry.keys()].join(', '));
    return s;
  }
  if (scheme && scheme.re && scheme.map) return scheme;   // already compiled
  return compile(scheme);
}

/**
 * Transliterate Armenian text.
 * @param {string|object} scheme  scheme id/shorthand (e.g. "bgn") or a scheme object
 * @param {string} text           Armenian text
 * @returns {string}
 */
function armtranslit(scheme, text) {
  const s = resolve(scheme);
  if (text == null) return '';
  text = String(text).replace(LIG_RE, (c) => LIGATURES[c]).replace(s.stripRe, (c) => s.punct[c]);
  return text.replace(s.re, (m) => {
    if (!isArm(m[0])) return s.punct[m];
    const lower = m.toLowerCase();
    const res = translitWord(s, lower);
    return s.noCase ? res : applyCase(m, lower, res, s);
  });
}

/**
 * Explain how a text is transliterated: one entry per piece of the input.
 * kind: 'map' (letter table), 'rule' (context rule), 'word' (whole-word exception),
 *       'schwa' (unwritten ə added), 'prime' (separator added), 'raw' (copied), 'other' (not Armenian).
 * @returns {{src:string,out:string,kind:string}[]}
 */
function explain(scheme, text) {
  const s = resolve(scheme), res = [];
  if (text == null) return res;
  text = String(text).replace(LIG_RE, (c) => LIGATURES[c]).replace(s.stripRe, (c) => s.punct[c]);
  let last = 0;
  text.replace(s.re, (m, ...a) => {
    const at = a[a.length - 2];
    if (at > last) res.push({ src: text.slice(last, at), out: text.slice(last, at), kind: 'other' });
    last = at + m.length;
    if (!isArm(m[0])) { res.push({ src: m, out: s.punct[m], kind: 'other' }); return m; }
    const tr = [], lower = m.toLowerCase();
    translitWord(s, lower, tr);
    let k = 0;   // restore capitals piece by piece
    for (const t of tr) { const o = m.substr(k, t.src.length); k += t.src.length; if (!s.noCase && o !== t.src) t.out = applyCase(o, t.src, t.out, s); t.src = o; res.push(t); }
    return m;
  });
  if (last < text.length) res.push({ src: text.slice(last), out: text.slice(last), kind: 'other' });
  return res;
}

/** Add or replace a scheme. Returns the compiled scheme. */
function registerScheme(def) {
  if (!def.id) throw new TypeError('scheme.id is required');
  const c = compile(def);
  registry.set(def.id, c);
  if (def.short) registry.set(def.short.toLowerCase(), c);
  return c;
}

function getScheme(id) { return resolve(id).def; }
function listSchemes() {
  const seen = new Set(), out = [];
  for (const c of registry.values()) if (!seen.has(c)) { seen.add(c); out.push(c.def); }
  return out;
}

for (const def of DATA.schemes) registerScheme(def);

const API = {
  armtranslit, transliterate: armtranslit, explain, compile, registerScheme, getScheme, listSchemes,
  VOWELS: DATA.vowels, version: '__VERSION__'
};
