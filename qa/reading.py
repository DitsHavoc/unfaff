"""Read all new pages on a narrow phone, then enter the matching walkthrough."""
import os
from playwright.sync_api import sync_playwright

root=os.getenv("ROOT","http://127.0.0.1:8077/")
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    phone={"width":320,"height":720}
    p=b.new_page(viewport=phone,java_script_enabled=False)
    p.goto(root+"guides/")
    groups=p.locator(".taskLinks a").evaluate_all("links=>links.map(a=>a.href)")
    pages={}
    for group in groups:
        p.goto(group)
        for url,walk in p.locator(".topicRow").evaluate_all("rows=>rows.map(r=>[...r.children].map(a=>a.href))"):
            pages[url]=walk
    assert len(pages)==45
    for url,walk in pages.items():
        p.goto(url)
        assert p.is_visible(".shortAnswer")
        assert p.locator(".articleSteps>li:visible").count()>=2
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),url
        assert p.locator(".guidedStart").evaluate("a=>a.href")==walk
    active=b.new_page(viewport=phone)
    active.goto(root+"guides/unsend-email-gmail/")
    active.click(".guidedStart")
    active.wait_for_selector(".taskSteps:target .stepNext")
    assert active.url==root+"email-help/#undo-gmail"
    b.close()
    print("45 full guides passed without JavaScript and guided navigation passed")
