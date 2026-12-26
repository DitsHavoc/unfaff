"""Verify the homepage picker's hit area, file selection and drag feedback."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(has_touch=True)
    p.set_default_timeout(6000)
    p.goto("http://127.0.0.1:8077/button-preview/")
    p.evaluate("document.fonts.ready")
    button=p.get_by_role("button",name="Choose files")
    for width in [320,390,740,768,1024,1280]:
        p.set_viewport_size({"width":width,"height":850})
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert button.is_visible()
        if width==390:
            with p.expect_file_chooser() as touch:
                button.tap()
            assert touch.value.is_multiple()
            touch.value.set_files([])
        if os.getenv("SHOTS"):
            p.locator("#hero").screenshot(path="/tmp/hero"+str(width)+".png")
    with p.expect_file_chooser() as event:
        button.click()
    assert event.value.is_multiple()
    event.value.set_files([])
    button.focus()
    with p.expect_file_chooser() as keyboard:
        button.press("Enter")
    keyboard.value.set_files([])
    payload=p.evaluate_handle("""()=>{const d=new DataTransfer();
        for(const name of ['one.csv','two.csv']) d.items.add(new File(['A,B'],name,{type:'text/csv'}));
        return d}""")
    button.dispatch_event("dragover",{"dataTransfer":payload})
    assert p.locator(".release").is_visible()
    p.locator("#hero").dispatch_event("drop",{"dataTransfer":payload})
    assert p.locator(".release").is_hidden()
    p.get_by_role("button",name="Compare spreadsheets",exact=True).wait_for()
    print("Desktop and mobile widths, click, keyboard and multi-file drop passed")
