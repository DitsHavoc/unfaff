from playwright.sync_api import sync_playwright
import json, collections, os
from pathlib import Path

rows = []
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    p = b.new_page()
    p.goto("http://127.0.0.1:8077/")
    tools = json.loads(p.locator("#data").text_content())
    for l in open(Path(__file__).with_name("queries.txt")):
        if l.startswith("#"):
            cat = l.strip()[1:]
            continue
        id, q = l.strip().split(" ", 1)
        found = p.evaluate(
            """q=>{const input=document.querySelector('input[type=search]');input.value=q;input.dispatchEvent(new Event('input'));return [...document.querySelectorAll('.card:not([hidden])')].sort((a,b)=>a.style.order-b.style.order).map(el=>+el.dataset.i)}""",
            q,
        )
        n = int(id.strip("?")) if id != "-" else -1
        typ = (
            "Missing"
            if n < 0
            else "Partial" if "?" in id else "Found" if n in found else "Hidden"
        )
        if typ == "Found":
            assert found[0] == n, (q, found, n)
        rows.append(
            [q, cat, typ, tools[n][:2] if n >= 0 else [], n in found, len(found)]
        )
print(len(rows), collections.Counter(r[1] for r in rows))
print(collections.Counter(r[2] for r in rows))
print([r[0] for r in rows if r[2] == "Hidden"])
assert len(rows) == 200 and sum(r[2] == "Found" for r in rows) == 102
