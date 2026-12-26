"""Exercise actual file comparisons, touch and keyboard access and undo."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import os, tempfile

root=os.getenv("ROOT","http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    file=Path(tmp)/"landscape.png"
    Image.effect_noise((1600,960),62).convert("RGB").save(file)
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":360,"height":820},has_touch=True)
    p.set_default_timeout(10000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    def click(label):
        p.get_by_role("button",name=label,exact=True).click()
    def check():
        p.wait_for_selector(".resolution strong")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert p.locator(".splitView img").count()==2
        assert p.locator(".splitView img").last.evaluate("img=>img.naturalWidth>0")
    def download():
        with p.expect_download() as dl: p.click(".download")
        return dl.value.path().read_bytes()
    p.goto(root)
    p.set_input_files("#file",file)
    p.locator(".quickGrid strong",has_text="Upload to a form").click()
    click("50 KB")
    check()
    assert p.locator(".resolution span").count()==1
    slider=p.locator(".splitView input")
    slider.press("ArrowRight")
    assert slider.input_value()=="51"
    slider.tap(position={"x":69,"y":65})
    assert int(slider.input_value())<40
    for name,value in [("Original","100"),("Copy","0"),("Split","50")]:
        click(name)
        assert slider.input_value()==value
    click("2× zoom")
    assert p.locator(".closer .splitPane img").first.evaluate("img=>getComputedStyle(img).transform.startsWith('matrix(2')")
    data=download()
    assert len(data)<=50000
    click("Change size limit")
    click("1 MB")
    check()
    assert len(download())>len(data)
    click("Undo last fix")
    check()
    assert download()==data
    click("Choose another fix")
    click("Return to my last copy")
    check()
    assert download()==data
    p.set_viewport_size({"width":1280,"height":820})
    click("Choose another fix")
    p.locator(".quickGrid strong",has_text="Share on social media").click()
    check()
    assert "1080 × 1080" in p.inner_text(".photoDetail")
    for path in ["resize-image","convert-image","compress-image-to-100kb"]:
        p.goto(root+path+"/")
        p.set_viewport_size({"width":320,"height":720})
        p.set_input_files("#file",file)
        p.click("#go")
        check()
        src=p.get_attribute(".source img","src")
        click("Try another setting")
        assert not p.locator(".download").count()
        assert src==p.get_attribute(".source img","src")
        assert p.evaluate("['val','mode'].includes(document.activeElement.id)")
    assert not errors,errors
    print("Touch, keyboard, zoom, three views, undo, original retention and manual tools passed")
