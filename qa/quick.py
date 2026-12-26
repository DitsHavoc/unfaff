"""Read back all six homepage photo outputs, including exact limits and changes of mind."""
import os, tempfile
from pathlib import Path
from PIL import Image
import fitz
from playwright.sync_api import sync_playwright

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    large=Path(tmp)/"holiday.png"
    tiny=Path(tmp)/"little.png"
    Image.effect_noise((1900,1400),82).convert("RGB").save(large)
    Image.new("RGB",(160,90),"orange").save(tiny)
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":360,"height":780})
    p.set_default_timeout(10000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("request",lambda r:errors.append(r.url) if r.method!="GET" else None)
    p.goto(os.getenv("ROOT","http://127.0.0.1:8077/"))
    p.set_input_files("#file",large)
    q=p.locator(".quickPhoto")
    def click(label):
        q.get_by_text(label,exact=True).click()
    def save():
        q.locator(".download").wait_for()
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        with p.expect_download() as dl: q.locator(".download").click()
        assert dl.value.suggested_filename in q.locator(".saveHelp").inner_text()
        return dl.value.path()
    q.wait_for()
    assert q.locator(".quickGrid button").count()==6
    for label,limit in [("Just fix it",2000000),("Send by email",1000000),("Make it smaller",large.stat().st_size//2)]:
        click(label)
        out=save()
        assert out.stat().st_size<=limit
        Image.open(out).verify()
        assert str(int(100*(1-out.stat().st_size/large.stat().st_size)))+"% smaller" in q.inner_text()
        click("Choose another fix")
    click("Upload to a form")
    click("50 KB")
    assert save().stat().st_size<=50000
    click("Change size limit")
    q.locator("input").fill("350")
    click("Use this limit")
    assert save().stat().st_size<=350000
    click("Choose another fix")
    click("Print it")
    with fitz.open(stream=save().read_bytes(),filetype="pdf") as pdf:
        assert len(pdf)==1 and pdf[0].rect.width==842 and pdf[0].get_images()
    click("Choose another fix")
    click("Share on social media")
    assert Image.open(save()).size==(1080,1080)
    p.set_viewport_size({"width":320,"height":720})
    p.set_input_files("#file",tiny)
    click("Just fix it")
    assert save().read_bytes()==tiny.read_bytes()
    assert "Already small enough" in q.inner_text()
    p.set_viewport_size({"width":1280,"height":820})
    p.set_input_files("#file",large)
    click("Print it")
    p.set_input_files("#file",tiny)
    click("Just fix it")
    assert save().read_bytes()==tiny.read_bytes()
    p.click(".dropClear")
    assert p.is_hidden("#suggest") and not errors, errors
    b.close()
    print("Six photo choices, custom limit, file replacement and unchanged small copy passed")
