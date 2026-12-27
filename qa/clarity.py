"""Check the homepage paths for new visitors with or without a file."""
from playwright.sync_api import sync_playwright
import os
root="http://127.0.0.1:8077/"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(reduced_motion="reduce")
    p.set_default_timeout(6500)
    p.goto(root)
    p.evaluate("document.fonts.ready")
    assert p.locator("#popular a").count()==6
    for href in p.locator("#popular a").evaluate_all("links=>links.map(a=>a.href)"):
        assert p.request.get(href).ok,href
    for width in [390,320,740,768,1024,1280]:
        p.set_viewport_size(dict(width=width,height=920))
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),width
        if os.getenv("SHOTS"): p.screenshot(path=f"/tmp/new{width}.png")
    p.set_viewport_size(dict(width=390,height=800))
    for query,path in [
        ("My photo is too big to upload","compress-image"),
        ("I want to join my PDFs together","merge-pdf"),
        ("Get rid of the background in my photo","ai-background-remover"),
        ("My microphone isn't working","microphone-test")
    ]:
        p.goto(root)
        field=p.get_by_role("searchbox")
        field.fill(query)
        assert not p.locator("#popular").is_visible()
        assert p.locator(".card:visible").first.get_attribute("href")=="/"+path+"/",query
        p.locator("#tool-search button").click()
        p.wait_for_url(root+("fix-sound/#mic" if path=="microphone-test" else path+"/"))
    print("Homepage layout, shortcuts and problem search passed")
