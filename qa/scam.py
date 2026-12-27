"""Guard the message checker's privacy, routing and uncertainty language."""
import os
from playwright.sync_api import sync_playwright

root="http://127.0.0.1:8077/"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":320,"height":760})
    p.set_default_timeout(7000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.add_init_script("navigator.share=async d=>{window.shared=d}")
    p.goto(root)
    assert p.is_visible(".scamLink")
    for q in ["is this a scam","is this email genuine","phishing","suspicious text"]:
        p.fill("#tool-search input",q)
        assert p.get_attribute("#guideMatch a","href")=="/scam-check/",q
    p.press("#tool-search input","Enter")
    p.wait_for_selector("#message")
    p.evaluate("document.fonts.ready")
    requests=[]
    p.on("request",lambda req:requests.append(req.url))
    before=p.evaluate("JSON.stringify([localStorage,sessionStorage])")
    p.click("#inspect")
    assert p.inner_text("#inputError")
    for i in range(3):
        p.locator("#samples button").nth(i).click()
        p.click("#inspect")
        assert p.locator("#signs li").count()>=2
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    for msg,sign in [
        ("hello there","can’t confirm"),
        ("https://example.org","can’t confirm"),
        ("https://shop.example@other.example/path","Misleading address"),
        ("http://192.0.2.1","Numerical address"),
        ("bit.ly/example","Shortened link"),
        ("https://bank.co.uk.example.org","familiar name"),
        ("Please tell me your verification code","Private details"),
        ("Install AnyDesk","access to your device"),
        ("Move your funds to a safe account","Unusual payment"),
        ("U\u200brgent","Hidden formatting"),
        ('<img src="https://test.invalid/private" onerror="alert(1)"> urgent','Pressure')]:
        p.fill("#message",msg)
        assert p.is_hidden("#findings")
        p.click("#inspect")
        assert sign in p.inner_text("#findings"),msg
        assert p.locator("#findings a,#findings img").count()==0
    p.click("[data-share]")
    assert p.evaluate("shared.url")==root+"scam-check/"
    assert p.evaluate("JSON.stringify([localStorage,sessionStorage])")==before
    p.click("#another")
    assert not p.input_value("#message") and p.is_hidden("#findings")
    p.click("#recovery summary")
    p.click("#reporting summary")
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not requests,requests
    p.goto(root+"offline/")
    p.click("#saveOffline")
    p.wait_for_selector("#removeOffline")
    p.context.set_offline(True)
    p.goto(root+"scam-check/")
    p.click("#samples button:first-of-type")
    p.click("#inspect")
    assert p.is_visible("#findings")
    assert not errors,errors
    print("Routing, examples, warning signs, privacy, clearing, sharing, mobile layout and offline passed")
    b.close()
