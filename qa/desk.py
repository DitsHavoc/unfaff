"""Run against the local build with synthetic camera and microphone streams."""
import os
from playwright.sync_api import sync_playwright
root="http://127.0.0.1:8077/"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"),args=["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"])
    p=b.new_page(viewport={"width":320,"height":790})
    p.set_default_timeout(5500)
    errors=[]
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.add_init_script("""const gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      window.streams=[];
      navigator.mediaDevices.getUserMedia=async opts=>{
        const s=await gum(opts);streams.push(s);return s;
      };""")
    def width():
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),p.url
    for path,field in [("","#tool-search input"),("help/","#issue")]:
        p.goto(root+path)
        for q,link in [("It’s too slow","/fix-windows/#slow"),("I can't hear anyone on Teams","/fix-sound/#app"),("people can’t hear me","/fix-sound/#mic"),("check my device","/check/"),("I need to sign something","/sign-pdf/"),("it won't upload","/compress-image/")]:
            p.fill(field,q)
            assert p.get_attribute("#guideMatch a","href")==link,q
            width()
        p.press(field,"Enter")
        assert p.locator("#guideMatch a:focus").count()==1
    p.add_init_script("navigator.share=async data=>{window.shared=data.url}")
    p.goto(root+"fix-printer/?private=hidden#offline")
    p.wait_for_selector(".fixStep")
    p.click("[data-share]")
    assert p.evaluate("shared")==root+"fix-printer/#offline"
    p.goto(root+"check/#camera")
    assert p.evaluate("streams.length")==0
    def run(key):
        if not p.locator("#"+key).evaluate("el=>el.open"): p.click("#"+key+" summary")
        p.click("#"+key+" .runCheck")
        width()
    def result(key,state="ok"):
        p.wait_for_selector("#"+key+"[data-result="+state+"]")
        width()
    run("camera")
    p.click("#camera .verdict button:first-child")
    result("camera")
    run("mic")
    p.wait_for_selector("meter:visible")
    p.click("#mic .verdict button:first-child")
    result("mic")
    p.wait_for_function("streams.length===2 && streams.every(s=>!s.active)")
    run("speakers")
    p.click("#speakers .verdict button:last-child")
    result("speakers","help")
    run("keyboard")
    p.keyboard.press("a")
    result("keyboard")
    for key in ["mouse","internet","browser","storage"]:
        run(key)
        result(key,"info" if key=="storage" else "ok")
    p.click("[data-share]")
    assert p.evaluate("shared")==root+"check/#storage"
    assert "8 of 8" in p.inner_text("#checkSummary")
    p.click("#checkSummary button")
    assert not p.locator("details[open]").count()
    run("camera")
    p.wait_for_selector("video:visible")
    p.click("#camera summary")
    p.wait_for_function("streams.every(s=>!s.active)")
    p.evaluate("()=>{navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('Blocked','NotAllowedError')}}")
    run("mic")
    result("mic","help")
    assert "blocked" in p.inner_text("#mic")
    p.goto(root+"offline/")
    p.click("#saveOffline")
    p.wait_for_selector("#removeOffline")
    p.context.set_offline(True)
    p.goto(root+"check/")
    run("internet")
    result("internet","help")
    assert not errors,errors
    print("Both finders, eight checks, permission denial, stream cleanup and offline connection failure passed")
    b.close()
