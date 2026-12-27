"""100 additional requests tested with three phrasings each, independent of the 200-question audit."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root="http://127.0.0.1:8077/"
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.environ.get("CHROME"))
    p=b.new_page(viewport={"width":360,"height":820})
    p.set_default_timeout(6000)
    p.goto(root)
    cases=[]
    for line in Path(__file__).with_name("phrases.txt").read_text().splitlines():
        num,q=line.split(" ",1)
        for phrase in [q,q.upper()+"?", "Please "+q if not q.startswith(("how","why")) else q+" please"]:
            cases.append([int(num),phrase])
    assert len(cases)==300
    errors=p.evaluate("""cases=>{
      const input=document.querySelector('input[type=search]');
      return cases.filter(([n,q])=>{
        input.value=q;
        input.dispatchEvent(new Event('input'));
        const first=[...document.querySelectorAll('.card:not([hidden])')].sort((a,b)=>a.style.order-b.style.order)[0];
        return Number(first?.dataset.i)!==n;
      })
    }""",cases)
    print("300 phrasing checks,",len(errors),"failures",errors[::3],flush=True)
    assert not errors
    for query,slug in [
      ("photo for job application","job-application-photo"),
      ("make pdf under 1mb","pdf-under-1mb"),
      ("email large files","email-large-files"),
      ("convert iphone photo to jpg","iphone-photo-to-jpg"),
      ("how to email a large video","email-large-files"),
      ("why is my microphone not working","microphone-test"),
      ("how to convert a picture to a pdf","images-to-pdf"),
      ("how to remove duplicates in excel","remove-duplicate-rows")]:
        field=p.get_by_role("searchbox")
        field.fill(query)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        field.press("Enter")
        p.wait_for_url(root+("fix-sound/#mic" if slug=="microphone-test" else slug+"/"))
        p.goto(root)
    p.get_by_role("button",name="Spreadsheets",exact=True).click()
    assert p.locator(".card:visible").count()==10
    print("Guide, tool and spreadsheet navigation passed")
