"""Check direct search destinations and phone layouts, including a mock placement."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root=os.getenv("ROOT","http://127.0.0.1:8077/")
routes={
    "email multiple photos":"compress-photos-for-email",
    "resize ebay photos":"resize-photos-for-ebay",
    "combine CV and cover letter":"combine-cv-and-cover-letter",
    "photos to A4 PDF":"photos-to-a4-pdf",
    "compress video for WhatsApp":"compress-video-for-whatsapp",
    "redact screenshot":"redact-screenshot"
}
for f in Path("dist").rglob("index.html"):
    html=f.read_text()
    assert "metrics.js" not in html and "googlesyndication" not in html
    eligible = 'class="guide"' in html or f==Path("dist/index.html")
    assert ('src="/placement.js"' in html) == eligible
    assert ('data-ad-slot="3055481976"' in html) == eligible
    if 'class="sponsor"' in html:
        assert 'aria-label="Advertisement" hidden' in html
        assert 'class="guide"' in html or f==Path("dist/index.html")
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=browser.new_page(viewport={"width":320,"height":680})
    p.route("https://pagead2.googlesyndication.com/**",lambda route:route.abort())
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.set_default_timeout(9000)
    for q,slug in routes.items():
        p.goto(root)
        field=p.get_by_role("searchbox")
        field.fill(q)
        field.press("Enter")
        p.wait_for_url(root+slug+"/")
        assert p.locator("#pick").is_visible()
        print(slug,flush=True)
    for slug in ["","about/","privacy/","compress-image/","resize-image/"]+[v+"/" for v in routes.values()]:
        p.goto(root+slug)
        if not slug:
            assert p.locator(".sponsor").is_hidden()
            p.evaluate("""()=>{const slot=document.querySelector('.sponsor');slot.hidden=false;
                Object.assign(slot.querySelector('ins').style,{height:'100px',width:'100%'})}""")
            assert p.evaluate("document.querySelector('.sponsor').getBoundingClientRect().top>document.querySelector('#grid').getBoundingClientRect().bottom")
        for width in (320,390,768):
            p.set_viewport_size({"width":width,"height":780})
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (slug,width,p.evaluate("document.documentElement.scrollWidth"))
    assert not errors,errors
    print("Growth checks passed")
