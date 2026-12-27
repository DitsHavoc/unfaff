"""Verify the homepage picker's hit area, file selection and drag feedback."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(has_touch=True)
    p.set_default_timeout(6000)
    p.goto("http://127.0.0.1:8077/")
    p.evaluate("document.fonts.ready")
    button=p.get_by_role("button",name="Choose files")
    for width in [320,390,740,768,1024,1280]:
        p.set_viewport_size({"width":width,"height":850})
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert button.is_visible()
        box=button.bounding_box()
        assert box["width"] >= p.locator("#hero").bounding_box()["width"]-1
        if width==390:
            cdp=p.context.new_cdp_session(p)
            def finger(kind,x):
                cdp.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":[{"x":x,"y":box["y"]+130}] if x else []})
            def gaze(direction):
                p.wait_for_function("sign=>[...document.querySelectorAll('#pick .eye')].every(e=>parseFloat(e.style.getPropertyValue('--look').slice(10))*sign>0)", arg=direction)
            finger("touchStart",45)
            gaze(-1)
            finger("touchMove",345)
            gaze(1)
            finger("touchCancel",None)
            with p.expect_file_chooser() as touch:
                button.tap(position={"x":32,"y":box["height"]/2})
            assert touch.value.is_multiple()
            touch.value.set_files([])
        if os.getenv("SHOTS"):
            p.locator("#hero").screenshot(path="/tmp/hero"+str(width)+".png")
    p.mouse.move(10,200)
    gaze(-1)
    p.mouse.move(1260,200)
    gaze(1)
    p.emulate_media(reduced_motion="reduce")
    p.wait_for_function("()=>!document.querySelector('.eye').style.getPropertyValue('--look')")
    p.emulate_media(reduced_motion="no-preference")
    with p.expect_file_chooser() as event:
        button.click(position={"x":box["width"]-65,"y":box["height"]/2})
    assert event.value.is_multiple()
    event.value.set_files([])
    button.focus()
    with p.expect_file_chooser() as keyboard:
        button.press("Enter")
    keyboard.value.set_files([])
    payload=p.evaluate_handle("""()=>{const d=new DataTransfer();
        for(const name of ['one.csv','two.csv']) d.items.add(new File(['A,B'],name,{type:'text/csv'}));
        return d}""")
    box=button.bounding_box()
    p.mouse.move(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
    p.mouse.down()
    assert p.locator("#pick .squint").is_visible()
    p.mouse.move(2,2)
    p.mouse.up()
    assert p.locator("#pick .squint").is_hidden()
    button.dispatch_event("dragover",{"dataTransfer":payload})
    assert p.locator(".words .release").is_visible()
    assert p.locator("#pick .gulp").is_visible() and p.locator("#pick .grin").evaluate("e=>getComputedStyle(e).display==='none'")
    if os.getenv("SHOTS"):
        p.locator("#hero").screenshot(path="/tmp/drag.png")
    p.locator("#hero").dispatch_event("drop",{"dataTransfer":payload})
    assert p.locator(".words .release").is_hidden()
    assert p.locator("#pick .grin").is_visible() and p.locator("#pick .gulp").evaluate("e=>getComputedStyle(e).display==='none'")
    p.get_by_role("button",name="Compare spreadsheets",exact=True).wait_for()
    print("Desktop and mobile widths, click, keyboard and multi-file drop passed")
    p.reload()
    wardrobe=p.locator("#wardrobe")
    for width in (320,390,1280):
        p.set_viewport_size({"width":width,"height":720})
        p.locator("#style-me").click()
        assert wardrobe.evaluate("el=>el.scrollWidth<=el.clientWidth")
        for part,name in zip(["eyes","hair","mouth","nose","glasses"],["Ocean","Curls","Smile","Heart","Specs"]):
            wardrobe.locator('.parts button[value="'+part+'"]').click()
            wardrobe.locator('.looks button[value="'+name+'"]').click()
        if os.getenv("SHOTS"):
            p.screenshot(path=f"/tmp/style{width}.png")
        wardrobe.locator(".save").click()
        p.reload()
        assert p.locator("#pick [data-hair=Curls]").is_visible()
        assert p.locator("#pick .button-face").evaluate("e=>e.style.getPropertyValue('--iris')")=="#239bec"
        p.locator("#style-me").click()
        wardrobe.locator(".shuffle").click()
        p.keyboard.press("Escape")
        assert p.locator("#pick [data-hair=Curls]").is_visible()
        p.locator("#style-me").click()
        wardrobe.locator(".reset").click()
        wardrobe.locator(".save").click()
        assert p.locator("#pick [data-hair=Curls]").evaluate("e=>e.style.display==='none'")
    print("Style selection, saving, reloading, cancelling and reset passed")
