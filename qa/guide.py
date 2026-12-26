"""Optional help and the real download journey on a narrow phone."""
import os, tempfile
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root = os.getenv("ROOT", "http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    photo = Path(tmp)/"holiday.png"
    Image.effect_noise((1400,900),80).convert("RGB").save(photo)
    browser = w.chromium.launch(executable_path=os.getenv("CHROME"))
    p = browser.new_page(viewport={"width":320,"height":720})
    p.set_default_timeout(7000)
    errors = []
    p.on("pageerror",lambda e: errors.append(str(e)))
    def check(step):
        p.locator(".stepLabel",has_text=step).wait_for()
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), p.url
    p.goto(root)
    p.locator(".coach summary").press("Enter")
    check("Step 1")
    with p.expect_file_chooser() as choice:
        p.click(".stepActions button:first-child")
    choice.value.set_files(photo)
    p.wait_for_selector(".dropFixes button",state="attached")
    if p.locator(".quickPhoto").count(): p.click("#suggest summary")
    p.wait_for_selector(".dropFixes button")
    check("Step 2")
    p.get_by_role("button",name="Make the file smaller",exact=True).click()
    p.wait_for_selector("#list .entry")
    check("Step 2")
    p.click(".stepActions button:text-is('Use 1 MB')")
    assert p.input_value("#val")=="1"
    p.set_input_files("#file",{"name":"oops.txt","mimeType":"text/plain","buffer":b"oops"})
    p.get_by_text("Keep previous selection",exact=True).click()
    assert "holiday.png" in p.inner_text("#list")
    p.click("#go")
    check("Step 3")
    p.click(".stepActions button:first-child")
    assert p.evaluate("document.activeElement.matches('a[download]')")
    with p.expect_download() as dl:
        p.click("a.download")
    assert dl.value.path().stat().st_size<=1000000
    assert dl.value.suggested_filename in p.inner_text(".saveHelp")
    p.once("dialog",lambda d:d.dismiss())
    p.click(".saveHelp button")
    check("Step 3")
    p.set_viewport_size({"width":390,"height":844})
    p.goto(root+"resize-image/")
    p.click(".coach summary")
    p.set_input_files("#file",photo)
    check("Step 2")
    p.click(".stepActions button:first-child")
    assert p.input_value("#val")=="1080"
    p.goto(root+"find-downloads/")
    p.click(".coach summary")
    check("Getting started")
    assert not errors, errors
    browser.close()
    print("Guided selection, error recovery, export, size shortcuts and help passed")
