"""Rebuild the PAGES table in eu/handler.mjs from sites/{justeo,wrangly,frosc}/index.html.

Run from waitlists/:  python3 eu/build.py
Then paste eu/handler.mjs into the Scaleway function's inline editor (fr-par, namespace
"waitlists", function "waitlist") and deploy.
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITES = ["justeo", "wrangly", "frosc"]
handler = ROOT / "eu" / "handler.mjs"

pages = {
    s: (ROOT / "sites" / s / "index.html").read_text(encoding="utf-8")
    .replace('data-action="WAITLIST_FORM_ACTION"', 'data-action="/join"')
    for s in SITES
}
src = handler.read_text(encoding="utf-8")
line = "const PAGES = " + json.dumps(pages, ensure_ascii=False) + ";"
new, n = re.subn(r"^const PAGES = .*;$", lambda _: line, src, count=1, flags=re.M)
if n != 1:
    raise SystemExit("PAGES line not found in handler.mjs")
handler.write_text(new, encoding="utf-8")
print(f"handler.mjs rebuilt ({len(new)} bytes)")
