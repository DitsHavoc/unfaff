"""Exercise every explanation, privacy, fallback, and real offline OCR."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=os.getenv("ROOT","http://127.0.0.1:8077/")
cases=[
 ("Virus detected! Call Microsoft support","warning asking"),
 ("NET::ERR_CERT_AUTHORITY_INVALID","identity warning"),
 ("Windows protected your PC","safety warning"),
 ("Do you want to allow this app to make changes?","Permission to change"),
 ("BitLocker recovery","recovery key"),
 ("Your device ran into a problem","stopped unexpectedly"),
 ("Error 0x80070070","enough space"),
 ("0x80070005","refused"),
 ("Printer status: offline","appears offline"),
 ("Open print queue","print queue"),
 ("No Internet, secured","get online"),
 ("DNS_PROBE_FINISHED_NXDOMAIN","reach a website"),
 ("HTTP Error 404","wasn’t found"),
 ("403 Forbidden","refused access"),
 ("429 Too Many Requests","requests"),
 ("502 Bad Gateway","having trouble"),
 ("File too large","size limit"),
 ("File in use","file open"),
 ("File not found","wasn’t found"),
 ("How do you want to open this file?","recognise this file"),
 ("Word (Not Responding)","stopped responding"),
 ("Windows Update failed","didn’t finish"),
 ("Restart required","Windows updates"),
 ("No audio output device is installed","No sound"),
 ("Allow apps to access your camera","microphone access"),
 ("Allow notifications","Website notifications"),
 ("Scale and layout","Display settings"),
 ("Storage Sense","Storage settings"),
 ("Startup impact","start automatically"),
 ("Default apps","Default apps"),
 ("Volume mixer","Sound settings"),
 ("Bluetooth & devices","Bluetooth pairing")
]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":320,"height":750})
    p.set_default_timeout(20000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.add_init_script("navigator.share=async d=>window.shared=d.url")
    p.goto(root)
    assert p.is_visible(".explainLink")
    p.fill("#tool-search input","explain this error")
    p.press("#tool-search input","Enter")
    p.wait_for_url(root+"explain/")
    p.evaluate("document.fonts.ready")
    requests=[]
    p.on("request",lambda r:requests.append(r.url))
    def check(value,title):
        p.fill("#message",value)
        assert p.is_hidden("#findings")
        p.click("#inspect")
        assert title in p.inner_text("#outcome"),(value,p.inner_text("#outcome"))
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        for link in p.locator("#findings a").all():
            path,_,fragment=link.get_attribute("href").partition("#")
            html=(Path("dist")/path.strip("/")/"index.html").read_text()
            assert not fragment or ('data-flow="'+fragment+'"') in html or ('id="'+fragment+'"') in html,path
    for case in cases:
        check(*case)
    check("Printer offline. No internet","appears offline")
    p.locator(".otherTopics button").last.click()
    assert "get online" in p.inner_text("#outcome")
    check('<img src="https://example.invalid/private"> mysterious code xyz123',"not sure")
    p.click("[data-share]")
    assert p.evaluate("shared")==root+"explain/"
    assert not requests,requests
    p.goto(root+"offline/")
    p.click("#saveOffline")
    p.wait_for_selector("#removeOffline")
    example=b.new_page(viewport={"width":510,"height":164})
    example.set_content("<p style='font:30px Arial;margin:32px'>Printer offline</p>")
    shot=example.screenshot()
    p.context.set_offline(True)
    p.goto(root+"explain/")
    p.set_input_files("#shotFile",dict(name="printer.png",mimeType="image/png",buffer=shot))
    p.wait_for_selector("#shotReview")
    assert p.is_hidden("#findings")
    p.click("#inspect")
    assert "appears offline" in p.inner_text("#outcome"),p.input_value("#message")
    p.click("#findings a")
    p.wait_for_selector(".fixStep")
    assert not errors,errors
    print(len(cases),"explanations passed, multiple matches, unknown text, private sharing, offline OCR and guide handoff passed")
    b.close()
