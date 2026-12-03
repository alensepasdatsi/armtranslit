"""CLI: python -m armtranslit -s alalc "Երևան"   (or pipe text on stdin)"""
import argparse
import sys

from . import armtranslit, list_schemes


def main() -> None:
    p = argparse.ArgumentParser(prog="armtranslit", description="Armenian → Latin transliteration")
    p.add_argument("-s", "--scheme", default="bgn", help="scheme id or shorthand (default: bgn)")
    p.add_argument("-l", "--list", action="store_true", help="list schemes and exit")
    p.add_argument("text", nargs="*", help="text (default: read stdin)")
    a = p.parse_args()
    if a.list:
        for s in list_schemes():
            print(f"{s['id']:<10} {s.get('short', ''):<6} {s['name']}")
        return
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    text = " ".join(a.text) if a.text else sys.stdin.read()
    sys.stdout.write(armtranslit(a.scheme, text) + ("\n" if a.text else ""))


if __name__ == "__main__":
    main()
