"""Exercise all branches of the built guides and check offline navigation."""
import os
from playwright.sync_api import sync_playwright
root="http://127.0.0.1:8077/"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":320,"height":750},reduced_motion="reduce")
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.set_default_timeout(6500)
    p.goto(root)
    for query,target in [
        ("My printer is offline","printer/#offline"),("printer not printing","printer/#queue"),
        ("my laptop is slow","windows/#slow"),("free up disk space","windows/#storage"),
        ("my Wi-Fi keeps dropping","wifi/#drops"),("no sound on laptop","sound/#silent"),
        ("fake virus warning","browser/#warning"),("how to change default browser","browser/#default"),
        ("clear cookies","browser/#cookies"),("enable pop ups for one site","browser/#allow")]:
        p.fill("#tool-search input",query)
        assert p.get_attribute("#guideMatch a","href")=="/fix-"+target,query
        assert p.is_hidden("#empty")
    p.press("#tool-search input","Enter")
    p.wait_for_selector(".fixStep")
    p.goto(root+"help/")
    categories=p.locator(".fixChoices a").evaluate_all("els=>els.map(e=>e.href)")
    assert len(categories)==5
    total=0
    for url in categories:
        p.goto(url)
        p.wait_for_selector("#fixHome")
        assert not p.evaluate("document.documentElement.scrollWidth>innerWidth")
        result=p.evaluate("""()=>{
          const click=id=>document.getElementById(id).click();
          const check=s=>{
            if(!document.querySelector(s)?.offsetWidth || document.documentElement.scrollWidth>innerWidth) throw Error(location.href+' '+s);
          };
          const links=[...document.querySelectorAll('.fixChoices a')];
          for(const link of links) {
            history.replaceState(null,'',link.hash);
            window.dispatchEvent(new HashChangeEvent('hashchange'));
            check('.fixStep');
            const steps=document.getElementById('progress').textContent.split(' ').pop();
            for(let i=1;i<=+steps;i++){
              check('.fixStep');
              click('worked');check('.fixWin');click('previous');check('.fixStep');
              if(document.querySelector('#progress').textContent!=='Step '+i+' of '+steps)throw Error(link.hash);
              click('again');
            }
            check('.fixEnd a');click('previous');check('.fixStep');click('resetFix');check('#fixHome');
          }
          return links.length;
        }""")
        total+=result
        print(url,result,flush=True)
    assert total==30
    p.goto(root+"offline/")
    p.click("#saveOffline")
    p.wait_for_selector("#removeOffline")
    p.context.set_offline(True)
    p.goto(root+"help/")
    p.click('a[href="/fix-wifi/"]')
    p.click('a[href="#drops"]')
    p.click("#worked")
    p.wait_for_selector(".fixWin")
    assert not errors,errors
    print("All 30 paths, back, success, escalation and offline Wi-Fi passed")
    b.close()
