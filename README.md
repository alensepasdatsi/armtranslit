# armtranslit

Converts Armenian text to Latin script, with 22 transliteration schemes (ISO 9985, ALA-LC, Hübschmann-Meillet, BGN/PCGN, IPA and others). It is a web app plus a small JavaScript and Python library that share one engine and one scheme file.

**Try it:** https://alensepasdatsi.github.io/armtranslit/

![Screenshot of the web app](docs/screenshot.png)

## Features

- 22 schemes, including current and withdrawn versions of ISO 9985 and ALA-LC, Eastern and Western variants, and both classical and reformed spelling.
- Compare mode: the same text in every scheme at once.
- On-screen Armenian keyboard and a scheme table for each scheme.
- Custom-scheme editor: build your own scheme in the browser and export it as JSON.
- Interface in German, English, Eastern Armenian (classical and reformed spelling) and Western Armenian; light and dark mode.
- Plain HTML/CSS/JS, no build step for the app. Works offline, also from `file://`.
- Same results in JavaScript and Python, checked by a shared set of 569 test cases.

## Run it

Open `index.html` in a browser. No server or install needed.

## Schemes

| id | short | name | spelling |
|---|---|---|---|
| `hmb` | HMB | Hübschmann-Meillet-Benveniste | Classical Armenian, EA & WA (both spellings) |
| `hmb_dot` | HMB-D | Hübschmann-Meillet, dot above (obsolete) | Classical Armenian, EA & WA (both spellings) |
| `hmb_comma` | HMB-C | Hübschmann-Meillet, comma above (obsolete) | Classical Armenian, EA & WA (both spellings) |
| `iso9985_2026` | ISO | ISO 9985:2026 | Classical Armenian, EA & WA (both spellings) |
| `iso9985` | ISO96 | ISO 9985:1996 (withdrawn 2026) | Classical Armenian, EA & WA (both spellings) |
| `bgn` | BGN | BGN/PCGN (1981) — obsolete | reformed |
| `alalc` | LC-E | ALA-LC 2022 Eastern | reformed |
| `alalc_ca` | LC-EC | ALA-LC 2022 Eastern, classical | classical |
| `alalc_wa` | LC-W | ALA-LC 2022 Western | classical |
| `alalc_2011` | LC-E-11 | ALA-LC 1997/2011 Eastern (obsolete) | reformed |
| `alalc_ca_2011` | LC-EC-11 | ALA-LC 1997/2011 Eastern, classical (obsolete) | classical |
| `alalc_wa_2011` | LC-W-11 | ALA-LC 1997/2011 Western (obsolete) | classical |
| `wiki` | WIKI | Wikipedia (Eastern), normal transcription | reformed |
| `it_rf` | WIKI-S | Wikipedia, simplified (Eastern) | reformed |
| `it_ca_ea` | S-EC | Simplified (Eastern, classical spelling) | classical |
| `it_wa` | S-W | Simplified (Western) | classical |
| `ipa_ea` | IPA-E | IPA, Eastern (approximate) | reformed |
| `ipa_wa` | IPA-W | IPA, Western (approximate) | classical |
| `ascii` | ASCII-E | ASCII input, Eastern (Wikipedia, non-standard) | reformed |
| `ascii_wa` | ASCII-W | ASCII input, Western (Wikipedia, non-standard) | classical |
| `chat` | Chat | Chat / Armenglish (informal) | reformed |
| `armtr` | ArmTR | Armeno-Turkish → Turkish alphabet (draft) | Turkish in Armenian script |

## Library

```js
// browser: <script src="lib/js/armtranslit.js"></script> → window.ArmTranslit
const { armtranslit } = require('./lib/js/armtranslit.js');   // or import from armtranslit.mjs
armtranslit('alalc', 'Երևան');      // "Erevan"
```

```python
from armtranslit import armtranslit      # pip install ./lib/python
armtranslit("alalc", "Չարենց")           # "Chʻarentsʻ"
```

CLI: `python -m armtranslit -s alalc "Երևան"`, `python -m armtranslit --list`.

The scheme argument is an id, a short name (case-insensitive) or a scheme object.
Other functions: `registerScheme(def)` / `register_scheme`, `listSchemes()`, `getScheme(id)`, `compile(def)`.
JS only: `explain(scheme, text)` returns one `{ src, out, kind }` per piece of the input, where `kind` says why it came out that way (`map`, `rule`, `word`, `schwa`, `prime`, `raw`, `other`).

## Scheme format

```json
{
  "id": "my", "name": "My scheme",
  "map":   { "ա": "a", "ու": "u" },
  "rules": [ { "match": "ե", "value": "ye", "when": { "pos": "initial", "notWords": ["եմ", "*հայ"] } } ],
  "words": { "խոյ": "khoy" },
  "prime": { "char": "ʹ", "digraphs": ["zh", "kh", "ts"] }
}
```

- Longest match wins. At equal length rules beat `map`, earlier rules beat later ones.
- `when.pos`: `initial`, `final`, `medial`, `notInitial`, `notFinal`, `standalone`.
- `when.prev`: `vowel` / `consonant`. `when.next`: `vowel` / `consonant` / `end`.
- `when.nextIn` / `when.nextNot`: string of letters the next letter must / must not be.
- `when.prevIn`: string of letters the previous letter must be (e.g. `"ր"`).
- `noCase: true` on a scheme: keep output lower case (IPA).
- `schwa: true` on a scheme: add the unwritten ə in word-initial clusters and before a final ր/ռ/ղ after a consonant (Dum-Tragut 2009, §1.2).
- `notWords` / `words`: `*x` = ends with, `x*` = starts with, `*x*` = contains.
- `words`: whole-word overrides. `prime`: separator between false digraphs (ALA-LC).
- `upper`: letters with a language-specific capital, e.g. `{"i": "İ"}` for Turkish. `caseFix`: replacements applied to capitalised output, e.g. `{"Eʹv": "Ev"}` (ALA-LC 2022).
- Case is kept (Title, ALL CAPS). `։`→`.` `՝`→`,`; `՛ ՜ ՞` removed.

## Develop

- Edit data in `lib/schemes.json`, engine in `lib/js/src/core.js` (and `lib/python/armtranslit/__init__.py`).
- Build: `python tools/build.py` (writes `lib/js/armtranslit.js`, `.mjs`, and Python `schemes.json`).
- Test: `node tests/test.js` and `python tests/test.py` (same cases, both must pass).

## Sources

- Romanization tables: Wikipedia “Romanization of Armenian”, ALA-LC table, ISO 9985, UNGEGN WGRS report.
- ISO 9985:2026 and ALA-LC 2022 changes: ISO catalogue (iso.org/standard/87132, /17893); LoC table `armenian-2022.pdf`; summarised in scattercode/tetrak-translit PRs #8 and #9.
- Armeno-Turkish: Hülya Çelik & Ani Sargsyan (2022), “Ermeni Harfli Türkçe Edebiyat Çalışmaları için Transkripsiyon Standartları Önerisi”, *Nesir* 3, 109–122, doi:10.5281/zenodo.7242241.
- Eastern Armenian pronunciation (IPA-E schwa and devoicing lists): Jasmine Dum-Tragut (2009), *Armenian: Modern Eastern Armenian*, John Benjamins, §1.2.
- Keyboard layouts: Microsoft Armenian Eastern/Western (Legacy) and Phonetic, via kbdlayout.info.

## License

MIT, see [LICENSE](LICENSE).
