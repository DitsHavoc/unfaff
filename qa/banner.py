"""Use a local stand-in for Google. Never create real impressions in QA."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root=os.getenv("ROOT","http://127.0.0.1:8077/")
assert Path("dist/ads.txt").read_text().strip()=="google.com, pub-6365085416864117, DIRECT, f08c47fec0942fa0"
assert 'name="google-adsense-account" content="ca-pub-6365085416864117"' in Path("dist/index.html").read_text()
mock="""
window.adsbygoogle=[];
window.googlefc.showRevocationMessage=()=>window.reopened=true;
window.__tcfapi=(event,version,cb)=>window.signal=(gdpr,ok)=>cb({
  gdprApplies:gdpr,eventStatus:'useractioncomplete',
  purpose:{consents:{1:ok}},vendor:{consents:{755:ok}}
},true);
window.googlefc.callbackQueue[0].CONSENT_API_READY();
"""
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page()
    p.set_default_timeout(6000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    def serve(route):
        assert route.request.url.endswith("client=ca-pub-6365085416864117")
        route.fulfill(content_type="application/javascript",body=mock)
    p.route("https://pagead2.googlesyndication.com/**",serve)
    def load(slug=""):
        p.goto(root+slug)
        p.locator("footer").scroll_into_view_if_needed()
        p.wait_for_function("!!window.signal")
    for width in [320,390,768,1280]:
        p.set_viewport_size({"width":width,"height":730})
        load()
        assert p.evaluate("adsbygoogle.length===0")
        p.evaluate("signal(true,false)")
        assert p.evaluate("adsbygoogle.length===0")
        p.get_by_text("Privacy and cookie settings",exact=True).click()
        assert p.evaluate("window.reopened")
        p.evaluate("signal(true,true);signal(true,true)")
        assert p.evaluate("adsbygoogle.length===1")
        box=p.locator(".adsbygoogle").bounding_box()
        assert box and box["height"]==(50 if width<=740 else 90),box
        assert box["width"]<=728 and p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        p.evaluate("signal(true,false)")
        assert not p.locator(".sponsor").count()
    load("find-downloads/")
    p.evaluate("signal(false,false)")
    assert p.evaluate("adsbygoogle.length===1")
    p.eval_on_selector("ins.adsbygoogle","el=>el.dataset.adStatus='unfilled'")
    p.locator(".sponsor").wait_for(state="hidden")
    load()
    p.set_input_files("#file",{"name":"notes.txt","mimeType":"text/plain","buffer":b"test"})
    p.evaluate("signal(true,true)")
    assert p.evaluate("adsbygoogle.length===0")
    assert not errors,errors
    print("Banner checks passed")
