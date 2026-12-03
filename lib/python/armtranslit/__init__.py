"""armtranslit — Armenian → Latin transliteration.

    >>> from armtranslit import armtranslit
    >>> armtranslit("alalc", "Երևան")
    'Erevan'

Same engine and scheme data as the JavaScript library (lib/js/armtranslit.js).
"""
from __future__ import annotations

import json
import re
from importlib import resources
from typing import Callable, Dict, Iterable, List, Optional, Union

__version__ = "1.1.0"
__all__ = ["armtranslit", "transliterate", "compile_scheme", "register_scheme",
           "get_scheme", "list_schemes"]

_DATA = json.loads(resources.files(__package__).joinpath("schemes.json").read_text(encoding="utf-8"))
VOWELS = frozenset(_DATA["vowels"])
_WORD = "[Ա-Ֆՠ-ֈ]+"
_LIG = {"ﬓ": "մն", "ﬔ": "մե", "ﬕ": "մի", "ﬖ": "վն", "ﬗ": "մխ"}
_LIG_RE = re.compile("[ﬓ-ﬗ]")


def _is_arm(c: str) -> bool:
    if not c:
        return False
    k = ord(c[0])
    return 0x531 <= k <= 0x556 or 0x560 <= k <= 0x588


def _word_matcher(items: Iterable[str]) -> Callable[[str], bool]:
    exact, tests = set(), []
    for raw in items:
        p = raw.lower()
        s, e = p.startswith("*"), p.endswith("*")
        core = p[1 if s else 0: -1 if e else None]
        if s and e:
            tests.append(lambda w, c=core: c in w)
        elif s:
            tests.append(lambda w, c=core: w.endswith(c))
        elif e:
            tests.append(lambda w, c=core: w.startswith(c))
        else:
            exact.add(p)
    return lambda w: w in exact or any(t(w) for t in tests)


class Scheme:
    """A compiled scheme. Build with compile_scheme(dict)."""

    def __init__(self, d: dict):
        if "map" not in d:
            raise ValueError("scheme 'map' is required")
        self.definition = d
        self.id = d.get("id")
        self.map = {k.lower(): v for k, v in d["map"].items()}
        self.max_len = max([1] + [len(k) for k in self.map])
        self.rules: Dict[str, list] = {}
        for r in d.get("rules") or []:
            key = r["match"].lower()
            w = r.get("when") or {}
            self.rules.setdefault(key, []).append({
                "value": r["value"], "len": len(key), "pos": w.get("pos"),
                "prev": w.get("prev"), "next": w.get("next"), "nextNot": w.get("nextNot") or "", "nextIn": w.get("nextIn") or "", "prevIn": w.get("prevIn") or "",
                "not": _word_matcher(w["notWords"]) if "notWords" in w else None,
                "only": _word_matcher(w["words"]) if "words" in w else None,
            })
            self.max_len = max(self.max_len, len(key))
        self.words = {k.lower(): v for k, v in (d.get("words") or {}).items()}
        self.punct = dict(_DATA["punctuation"])
        self.punct.update(d.get("punctuation") or {})
        strip = set(_DATA["strip"]) | set(d.get("strip") or [])
        for c in strip:
            self.punct.setdefault(c, "")
        self.strip_re = re.compile("[" + "".join(re.escape(c) for c in strip) + "]")
        keys = sorted((k for k in self.punct if k not in strip), key=len, reverse=True)
        self.re = re.compile(_WORD + "".join("|" + re.escape(k) for k in keys))
        p = d.get("prime")
        self.prime = (p["char"], set(p["digraphs"])) if p else None
        self.no_case = bool(d.get("noCase"))
        # upper: letters with a language-specific capital (Turkish i -> İ); case_fix: cased output -> replacement
        self.upper = dict(d.get("upper") or {})
        self.case_fix = list((d.get("caseFix") or {}).items())
        self.schwa = d.get("schwa") or False


def compile_scheme(d: dict) -> Scheme:
    return Scheme(d)


_REGISTRY: Dict[str, Scheme] = {}


def register_scheme(d: dict) -> Scheme:
    """Add or replace a scheme (dict with id, map, optional rules/words/punctuation/prime)."""
    if not d.get("id"):
        raise ValueError("scheme 'id' is required")
    s = Scheme(d)
    _REGISTRY[d["id"]] = s
    if d.get("short"):
        _REGISTRY[d["short"].lower()] = s
    return s


def _prev_vowel(w: str, i: int) -> bool:
    if i == 0:
        return False
    c = w[i - 1]
    return c in VOWELS or (c == "ւ" and i >= 2 and w[i - 2] == "ո")


def _rule_ok(r: dict, w: str, i: int) -> bool:
    end, n, pos = i + r["len"], len(w), r["pos"]
    if pos is not None:
        ok = {"initial": i == 0, "final": end == n, "medial": i != 0 and end != n,
              "notInitial": i != 0, "notFinal": end != n,
              "standalone": i == 0 and end == n}.get(pos, False)
        if not ok:
            return False
    nx = r["next"]
    if nx:
        c = w[end] if end < n else ""
        if nx == "vowel" and c not in VOWELS:
            return False
        if nx == "consonant" and not (c and _is_arm(c) and c not in VOWELS):
            return False
        if nx == "end" and end != n:
            return False
    if r["nextNot"] and end < n and w[end] in r["nextNot"]:
        return False
    if r["nextIn"] and not (end < n and w[end] in r["nextIn"]):
        return False
    if r["prevIn"] and not (i > 0 and w[i - 1] in r["prevIn"]):
        return False
    pv = r["prev"]
    if pv:
        v = _prev_vowel(w, i)
        if (pv == "vowel" and not v) or (pv == "consonant" and (i == 0 or v)) or (pv == "start" and i != 0):
            return False
    if r["not"] and r["not"](w):
        return False
    if r["only"] and not r["only"](w):
        return False
    return True


_STOPS = set("բգդպտկփթքծձցճջչ")


def _is_vowel_unit(u: list) -> bool:
    return u[0][0] in VOWELS or u[0][0] == "և"


def _insert_schwa(units: list, opt) -> None:
    """Unwritten schwa (approximate, after Dum-Tragut 2009 §1.2); same algorithm as the JS library."""
    sch = opt if isinstance(opt, str) else "ə"
    n = len(units)
    if not n:
        return

    def mark(i: int) -> None:
        if units[i][0] != "ֆ":
            units[i][2] = sch

    first = 0
    while first < n and not _is_vowel_unit(units[first]):
        first += 1
    if first == n:
        return
    if first >= 2:
        onset = first - 1
        if units[onset][0] in "յւ":
            onset -= 1
        lo, hi = 0, onset - 1
        while hi - lo + 1 >= 2:
            mark(hi - 1)
            hi -= 2
        if hi == lo:
            skip = units[0][0] in "սշզ" and n > 1 and units[1][0] in _STOPS
            if not skip:
                mark(0)
    last, prev = units[-1], units[-2] if n >= 2 else None
    if n >= 3 and last[0] in "րռղ" and prev and not _is_vowel_unit(prev) and prev[0] != "յ" and prev[0] != last[0]:
        mark(n - 2)


def _word(s: Scheme, w: str) -> str:
    if w in s.words:
        return s.words[w]
    units, i, n = [], 0, len(w)
    while i < n:
        piece, step = None, 1
        for ln in range(min(s.max_len, n - i), 0, -1):
            key = w[i:i + ln]
            for r in s.rules.get(key, ()):
                if _rule_ok(r, w, i):
                    piece, step = r["value"], ln
                    break
            if piece is None and key in s.map:
                piece, step = s.map[key], ln
            if piece is not None:
                break
        if piece is None:
            piece, step = w[i], 1
        units.append([w[i:i + step], piece, ""])
        i += step
    if s.schwa:
        _insert_schwa(units, s.schwa)
    out = ""
    for src, piece, after in units:
        if s.prime and out and piece and (out[-1] + piece[0]) in s.prime[1]:
            out += s.prime[0]
        out += piece + after
    return out


def _upper(x: str, s: "Scheme" = None) -> str:
    if s is not None and s.upper:
        x = "".join(s.upper.get(c, c) for c in x)
    return x.upper()


def _case(orig: str, lower: str, res: str, s: "Scheme" = None) -> str:
    if orig == lower or not res:
        return res
    out = res
    if len(orig) > 1 and orig == orig.upper():
        out = _upper(res, s)
    elif orig[0] != lower[0]:
        out = _upper(res[0], s) + res[1:]
    if s is not None:
        for k, v in s.case_fix:
            out = out.replace(k, v)
    return out


def _resolve(scheme: Union[str, dict, Scheme]) -> Scheme:
    if isinstance(scheme, Scheme):
        return scheme
    if isinstance(scheme, dict):
        return Scheme(scheme)
    s = _REGISTRY.get(scheme) or _REGISTRY.get(str(scheme).lower())
    if s is None:
        raise KeyError(f"Unknown scheme {scheme!r}. Known: {', '.join(_REGISTRY)}")
    return s


def armtranslit(scheme: Union[str, dict, Scheme], text: Optional[str]) -> str:
    """Transliterate Armenian *text* with *scheme* (id/shorthand like "bgn", or a scheme dict)."""
    s = _resolve(scheme)
    if text is None:
        return ""
    text = _LIG_RE.sub(lambda m: _LIG[m.group()], str(text))
    text = s.strip_re.sub(lambda m: s.punct[m.group()], text)

    def sub(m: "re.Match[str]") -> str:
        t = m.group()
        if not _is_arm(t[0]):
            return s.punct[t]
        low = t.lower()
        res = _word(s, low)
        return res if s.no_case else _case(t, low, res, s)

    return s.re.sub(sub, text)


transliterate = armtranslit


def get_scheme(scheme_id: str) -> dict:
    return _resolve(scheme_id).definition


def list_schemes() -> List[dict]:
    seen, out = set(), []
    for s in _REGISTRY.values():
        if id(s) not in seen:
            seen.add(id(s))
            out.append(s.definition)
    return out


for _d in _DATA["schemes"]:
    register_scheme(_d)
