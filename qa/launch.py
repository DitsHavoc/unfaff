"""Exercise new navigation, safe sharing, saved settings and offline exports."""
import os,tempfile,zipfile
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root="http://127.0.0.1:8077/"
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as w:
    file=Path(tmp)/"personal.png"
    Image.new("RGB",(840,630),"navy").save(file)
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":360,"height":800})
    p.set_default_timeout(9000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.add_init_script("navigator.share=async d=>{window.sharedData=d}")
    def visit(slug):
        p.goto(root+slug)
        p.wait_for_selector("h1")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),slug
    visit("guides/")
    assert p.locator(".guideCards a").count()==4
    for path in p.locator(".guideCards a").evaluate_all("a=>a.map(e=>e.pathname.slice(1))"):
        visit(path)
        assert p.locator("a.launchAction").count()==1
    visit("contact/")
    assert p.locator('a[href="/contact/bug/"],a[href="/contact/suggestion/"]').count()==2
    visit("resize-image/?private=yes")
    p.set_input_files("#file",file)
    p.fill("#val","420")
    p.click("[data-share]")
    assert p.evaluate("sharedData.url")==root+"resize-image/"
    assert "personal.png" not in p.evaluate("JSON.stringify(localStorage)")
    visit("resize-image/")
    assert p.input_value("#val")=="420"
    visit("compress-image/")
    p.set_input_files("#file",file)
    p.fill("#val","0.38")
    visit("compress-image-to-100kb/")
    assert p.input_value("#val")=="0.1"
    visit("compress-image/")
    assert p.input_value("#val")=="0.38"
    visit("offline/")
    links=p.locator(".guideCards a").evaluate_all("a=>a.map(e=>e.pathname.slice(1))")
    assert len(links)==12
    p.click("#saveOffline")
    p.wait_for_selector("#removeOffline")
    p.context.set_offline(True)
    visit("")
    assert p.url==root+"offline/"
    for slug in links:
        print(slug,flush=True)
        visit(slug)
        assert p.url==root+slug
        if slug=="compare-text/":
            p.fill('[placeholder=Original]',"first")
            p.fill('[placeholder=Revision]',"second")
            p.click("#controls button")
            p.wait_for_selector(".changes")
        elif slug in ["clean-text/","change-case/","word-count/"]:
            p.fill("textarea","Test text")
        elif slug=="unzip-files/":
            p.set_input_files("#file",archive)
            p.click("#go")
            p.wait_for_selector(".download")
        else:
            p.set_input_files("#file",file)
            p.click("#go")
            with p.expect_download() as dl:
                p.locator(".download").first.click()
            result=dl.value.path()
            if slug=="zip-files/":
                archive=Path(tmp)/"files.zip"
                dl.value.save_as(archive)
                assert zipfile.is_zipfile(archive)
            else:
                with Image.open(result) as out:
                    if slug=="resize-image/":assert out.size==(420,315)
                    out.verify()
    visit("offline/")
    p.context.set_offline(False)
    p.click("#removeOffline")
    p.wait_for_selector("#saveOffline")
    assert not p.evaluate("async()=> (await caches.keys()).some(k=>k.startsWith('bigyellowbutton-kit-'))")
    assert not errors,errors
    print("Launch checks passed")
