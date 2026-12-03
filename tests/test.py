"""python tests/test.py — checks the Python library against tests/cases.json"""
import json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent / "lib" / "python"))
from armtranslit import armtranslit  # noqa: E402

cases = json.loads((ROOT / "cases.json").read_text(encoding="utf-8"))
fail = 0
for c in cases:
    got = armtranslit(c["scheme"], c["input"])
    if got != c["expected"]:
        fail += 1
        print(f"FAIL {c['scheme']}: {c['input']} → {got} (want {c['expected']})")
print(f"{len(cases) - fail}/{len(cases)} passed")
sys.exit(1 if fail else 0)
