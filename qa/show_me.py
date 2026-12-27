"""Exercise every guide, both views, and the non-script fallback."""
import os
from playwright.sync_api import sync_playwright

root=os.getenv("ROOT","http://127.0.0.1:8077/")
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":320,"height":640})
    p.set_default_timeout(9000)
    errors=[]
    p.on("pageerror",lambda error:errors.append(str(error)))
    p.goto(root+"guides/")
    groups=p.locator(".taskLinks a").evaluate_all("a=>a.map(x=>x.href)")
    tasks=steps=0
    for group in groups:
        p.goto(group)
        links=p.locator(".taskLinks a[href^='#']").evaluate_all("a=>a.map(x=>x.href)")
        for url in links:
            p.goto(url)
            p.wait_for_selector(".taskSteps:target .stepNext")
            count=p.evaluate("""()=>{
                const section=document.querySelector('.taskSteps:target');
                const find=s=>section.querySelector(s);
                const count=section.querySelectorAll('li').length;
                const check=(ok,msg)=>{if(!ok) throw Error(location.href+' '+msg)};
                const visible=s=>[...section.querySelectorAll(s)].filter(x=>x.offsetHeight).length;
                for(let i=0;i<count;i++){
                    check(visible('li')===1 && visible('.examplePanel')===1,'one example');
                    check(find('.stepStatus').textContent==='Step '+(i+1)+' of '+count,'position');
                    check(document.documentElement.scrollWidth<=innerWidth,'overflow');
                    find('.stepMode').click();
                    check(visible('li')===count && !visible('.stepNext'),'all steps');
                    find('.stepMode').click();
                    check(!section.querySelectorAll('li')[i].hidden,'resume');
                    find('.stepNext').click();
                }
                check(visible('.stepFinish') && !visible('li'),'finish');
                find('.stepBack').click();
                check(!section.querySelectorAll('li')[count-1].hidden,'back');
                find('.stepNext').click();
                find('.stepNext').click();
                check(!find('li').hidden && !visible('.stepBack'),'restart');
                return count;
            }""")
            tasks+=1
            steps+=count
    assert tasks==45 and not errors,errors
    p.goto(root+"email-help/#storage")
    assert p.locator(".taskSteps:target .demo-trail").first.inner_text().endswith("larger:10M")
    p.goto(root+"excel-help/#mean")
    p.wait_for_selector(".taskSteps:target .stepNext")
    p.locator(".taskSteps:target .stepNext").press("Enter")
    assert p.locator(".stepStatus:focus").inner_text()=="Step 2 of 2"
    p.click(".taskSteps:target a[href='#topics']")
    p.click(".taskLinks a[href='#mean']")
    assert p.inner_text(".taskSteps:target .stepStatus")=="Step 2 of 2"
    plain=b.new_page(java_script_enabled=False)
    plain.goto(root+"email-help/#away")
    assert plain.locator(".taskSteps:target li:visible").count()==3
    assert not plain.locator(".stepNext:visible").count()
    print(tasks,"guides,",steps,"steps, navigation, narrow layout, keyboard and plain HTML passed")
    b.close()
