"""Round-trip personalised links without sending messages externally."""
from playwright.sync_api import sync_playwright
import os
root=os.getenv("ROOT","http://127.0.0.1:8077/")
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":320,"height":800},reduced_motion="reduce")
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.set_default_timeout(8000)
    p.add_init_script("""navigator.share=async d=>window.shared=d.url;
       Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{if(window.deny)throw Error();window.copied=url}}});""")
    def width():
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),p.url
    def shot(name):
        if os.getenv("SHOTS"):p.screenshot(path="/tmp/family-"+name+".png",full_page=True)
    p.goto(root)
    assert p.is_visible(".familyEntry")
    p.fill("#tool-search input","Help my family")
    p.press("#tool-search input","Enter")
    p.wait_for_url(root+"family/")
    assert not p.locator("[data-share]").count()
    p.select_option("#topic","printer")
    p.select_option("#problem","offline")
    p.fill("#greeting","Mum")
    p.select_option("#reminder","phone")
    width()
    shot("start")
    p.click("#guideForm button")
    p.click("#copyGuide")
    link=p.evaluate("copied")
    assert link==root+"family/#v1/printer/offline/phone/big/Mum",link
    p.click("#sendLink")
    assert link==p.evaluate("shared")
    width()
    shot("preview")
    p.click("#resizeGuide")
    p.click("#copyGuide")
    assert p.evaluate("copied")==link.replace("/big/","/std/")
    p.click("#editGuide")
    assert p.input_value("#problem")=="offline"
    p.fill("#greeting","123456")
    p.click("#guideForm button")
    assert p.is_visible("#makeGuide")
    p.fill("#greeting","Zoë")
    p.click("#guideForm button")
    p.evaluate("window.deny=true")
    p.click("#copyGuide")
    assert p.is_visible("#manualCopy")
    assert p.input_value("#guideURL").endswith("Zo%C3%AB")
    p.goto(root+"fix-printer/#offline")
    p.click("#familyShortcut")
    assert p.input_value("#problem")=="offline"
    requests=[]
    p.on("request",lambda r:requests.append(r.url))
    p.goto(link)
    p.wait_for_selector("#welcome")
    assert p.inner_text("#salutation")=="Hello Mum!"
    assert p.is_hidden("#sendGuide") and p.is_hidden("#makeGuide")
    assert "phone" in p.inner_text("#personalTip")
    assert not any("Mum" in r for r in requests)
    p.click("#resizeGuide")
    assert p.get_attribute("#resizeGuide","aria-pressed")=="false"
    p.reload()
    p.click("#begin")
    p.wait_for_selector(".fixStep")
    width()
    shot("step")
    p.click("#again")
    p.click("#previous")
    assert "Step 1" in p.inner_text("#progress")
    p.click("#worked")
    p.wait_for_selector(".fixWin")
    p.click("#resetFix")
    p.wait_for_selector("#welcome")
    count=p.evaluate("""()=>{
      const click=id=>document.getElementById(id).click();
      const all=[...document.querySelectorAll('template[data-flow]')];
      for(const t of all){
        history.replaceState(null,'','#v1/'+t.dataset.topic+'/'+t.dataset.flow+'/pace/big/-');
        window.dispatchEvent(new HashChangeEvent('hashchange'));
        if(document.querySelector('#taskName').textContent!==t.dataset.label)throw Error(location.hash);
        click('begin');
        for(const step of t.content.querySelectorAll('.fixStep')){
          if(document.querySelector('#instruction h3').textContent!==step.querySelector('h3').textContent || document.documentElement.scrollWidth>innerWidth)throw Error(location.hash);
          click('again');
        }
        if(!document.querySelector('.fixEnd a'))throw Error(location.hash);
        click('resetFix');
      }
      return all.length;
    }""")
    assert count==30
    for fragment in ["v1/printer","v1/printer/invalid/pace/std/-","v1/wifi/slow/pace/std/%3Cimg%3E","v1/wifi/slow/pace/std/%ff"]:
        p.goto(root+"family/#"+fragment)
        p.wait_for_selector("#badGuide")
        assert p.is_hidden("#receiveGuide")
    p.goto(root+"offline/")
    p.click("#saveOffline")
    p.wait_for_selector("#removeOffline")
    p.context.set_offline(True)
    p.goto(link)
    p.click("#begin")
    p.wait_for_selector(".fixStep")
    assert not errors,errors
    print("All 30 journeys, mobile, editing, simulated sharing, copy fallback, invalid links and offline passed")
    b.close()
