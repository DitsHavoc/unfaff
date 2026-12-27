"""Use real tool results and check reward tiers, persistence and repeat clicks."""
from io import BytesIO
import os
from PIL import Image
from playwright.sync_api import sync_playwright

root="http://127.0.0.1:8077/"
pic=BytesIO()
Image.new("RGB",(620,500),"red").save(pic,"PNG")
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":390,"height":810},permissions=["clipboard-write","clipboard-read"])
    p.set_default_timeout(5000)
    errors=[]
    p.on("pageerror",lambda err:errors.append(str(err)))
    def count():
        return p.evaluate("localStorage.getItem('bigyellowbutton-button-tasks-v1')")
    def keyboard():
        p.goto(root+"keyboard-test/")
        p.locator("#pad").press("a")
        p.locator("#pad").press("b")
    keyboard()
    assert count()=="1"
    p.evaluate("localStorage.clear()")
    p.goto(root+"#style")
    p.click("#wardrobe .parts [value=eyes]")
    assert p.locator("#wardrobe .looks :disabled").count()==4
    p.goto(root+"resize-image/")
    assert count()=="0"
    p.set_input_files("#file", {"name":"photo.png","mimeType":"image/png","buffer":pic.getvalue()})
    p.click("#go")
    p.wait_for_selector(".download")
    assert count()=="0"
    for i in range(2):
        with p.expect_download():
            p.click(".download")
        assert count()=="1"
    p.click("#wardrobe-reward")
    p.wait_for_selector("#wardrobe[open]")
    p.click("#wardrobe .parts [value=eyes]")
    assert p.locator("#wardrobe .looks :disabled").count()==3
    p.goto(root+"change-case/")
    p.locator("#controls textarea").fill("testing")
    p.get_by_text("Sentence case",exact=True).click()
    p.get_by_text("Copy result",exact=True).click()
    p.wait_for_function("localStorage.getItem('bigyellowbutton-button-tasks-v1')==='2'")
    for n in range(3,11):
        keyboard()
        assert count()==str(n)
        if n in (3,5,10):
            p.click("#wardrobe-reward")
            p.wait_for_selector("#wardrobe[open]")
            p.click("#wardrobe .parts [value=eyes]")
            assert p.locator("#wardrobe .looks :disabled").count()=={3:2,5:1,10:0}[n]
    p.click('#wardrobe button[value=hat]')
    p.click('#wardrobe button[value=Royal]')
    p.click('#wardrobe .save')
    p.goto(root)
    assert p.locator("#pick [data-hat=Royal]").is_visible()
    for milestone,name in [(15,"Moonlit"),(20,"Orbit"),(30,"Nordic"),(50,"Dragon")]:
        p.evaluate("n=>localStorage.setItem('bigyellowbutton-button-tasks-v1',n)",str(milestone-1))
        p.goto(root+"?milestone="+str(milestone)+"#style")
        p.wait_for_selector("#wardrobe[open]")
        p.click('.parts [value=sets]')
        assert p.locator(f'.looks [value={name}]').is_disabled()
        keyboard()
        assert count()==str(milestone)
        p.click("#wardrobe-reward")
        p.wait_for_selector("#wardrobe[open]")
        p.click(f'.looks [value={name}]')
        p.click('#wardrobe .save')
    keyboard()
    assert count()=="50"
    assert not errors,errors
    print("Tool completion, repeat clicks, tiers and saved rewards passed")
