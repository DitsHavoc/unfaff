"""Secondary routes for a stuck visitor. Run after building and serving dist."""
from playwright.sync_api import sync_playwright
import os

root=os.getenv("ROOT","http://127.0.0.1:8077/")
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=browser.new_page(viewport={"width":320,"height":640})
    errors=[]
    requests=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("request",lambda req:requests.append((req.method,req.url)))
    p.goto(root+"guides/")
    groups=p.locator(".taskLinks a").evaluate_all("a=>a.map(x=>x.href)")
    tips=[]
    for group in groups:
        p.goto(group)
        urls=p.locator(".taskLinks a[href^='#']").evaluate_all("a=>a.map(x=>x.href)")
        for url in urls:
            p.goto(url)
            p.wait_for_selector(".taskSteps:target .stepNext")
            tips+=p.evaluate("""()=>{
              const section=document.querySelector(".taskSteps:target");
              return [...section.querySelectorAll("li")].map(step=>{
                const help=step.querySelector(".rescue");
                help.querySelector("summary").click();
                if(!help.open || !help.offsetHeight || !step.querySelector(".readProblem").offsetHeight ||
                  document.documentElement.scrollWidth>innerWidth) throw Error(location.href);
                const text=help.querySelector(".rescueTip div").innerText;
                help.open=false;
                section.querySelector(".stepNext").click();
                return text;
              });
            }""")
    assert len(set(tips))==len(tips)==116
    assert not any(url.endswith("/ocr.js") for _,url in requests)
    p.goto(root+"excel-help/#wrap")
    p.click(".stepNext:visible")
    p.locator(".rescue:visible summary").press("Enter")
    launch=p.locator(".readProblem:visible")
    launch.click()
    assert p.evaluate("rescueReader.scrollWidth<=rescueReader.clientWidth")
    p.fill("#message","Printer offline. No internet")
    p.click("#inspect")
    assert "appears offline" in p.inner_text("#outcome")
    assert p.get_attribute("#signs a","target")=="_blank"
    p.locator(".otherTopics button").last.click()
    assert "get online" in p.inner_text("#outcome")
    assert p.get_attribute("#signs a","target")=="_blank"
    p.keyboard.press("Escape")
    p.wait_for_function("document.querySelector('#message').value===''")
    assert launch.evaluate("el=>el===document.activeElement")
    assert p.inner_text(".stepStatus:visible")=="Step 2 of 2"
    sample=browser.new_page(viewport={"width":510,"height":176})
    sample.set_content('<p style="font:32px Arial;margin:24px">Printer offline</p>')
    shot=dict(name="error.png",mimeType="image/png",buffer=sample.screenshot())
    launch.click()
    p.set_input_files("#shotFile",shot)
    p.wait_for_selector("#shotReview")
    assert "offline" in p.input_value("#message").lower()
    p.click("#inspect")
    assert "appears offline" in p.inner_text("#outcome")
    p.click(".rescueBar button")
    p.wait_for_function("!document.querySelector('#shotReview img').hasAttribute('src')")
    assert p.inner_text(".stepStatus:visible")=="Step 2 of 2"
    assert not p.input_value("#message")
    p.click(".stepMode:visible")
    assert p.locator(".rescue:visible").count()==2
    assert not errors,errors
    assert all(method=="GET" for method,url in requests if url.startswith("http"))
    print("116 distinct tips, keyboard, both views, 320px layout, local OCR, clear and resume passed")
    browser.close()
