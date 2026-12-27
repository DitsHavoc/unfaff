"""Changing settings must retain the original and invalidate stale output."""
import os
import tempfile
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root = "http://127.0.0.1:8077/"
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    photo = Path(tmp) / "holiday.png"
    Image.effect_noise((1200, 900), 80).convert("RGB").save(photo)
    browser = w.chromium.launch(executable_path=os.getenv("CHROME"))
    p = browser.new_page(viewport={"width": 390, "height": 844})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(6000)

    def original():
        p.wait_for_selector(".source small")
        assert "1200 × 900" in p.inner_text("#list")
        assert p.is_visible("#go")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        return p.locator(".source img").get_attribute("src")

    def export():
        p.click("#go")
        with p.expect_download() as download:
            p.click(".download")
        return download.value.path()

    p.goto(root)
    p.set_input_files("#file", photo)
    p.wait_for_selector(".dropFixes button",state="attached")
    if p.locator(".quickPhoto").count(): p.click("#suggest summary")
    p.click("#suggest .dropFixes button")
    source = original()
    for value in ["0.1", "0.2", "0.5", "1", "2", "5"]:
        choice = p.locator(f'.limits [data-value="{value}"]')
        choice.click()
        assert p.url == choice.evaluate("el => el.href")
        assert choice.get_attribute("aria-current") == "true"
        assert f"{int(float(value)*1e6):,} bytes" in p.inner_text("#sizeAdvice")
        assert p.locator("link[rel=canonical]").get_attribute("href")==p.url.replace(root,"https://bigyellowbutton.com/")
        assert p.input_value("#val") == value and original() == source
        assert not p.locator(".download").count()
        assert export().stat().st_size <= float(value) * 1e6
    p.fill("#val", "0.15")
    p.wait_for_url(root + "compress-image/")
    assert p.is_hidden("#sizeAdvice")
    assert original() == source and not p.locator(".download").count()
    assert export().stat().st_size <= 150000
    p.goto(root + "compress-image-to-100kb/")
    p.click('.limits [data-value="0.2"]')
    p.set_input_files("#file", photo)
    assert p.input_value("#val") == "0.2"
    assert original()
    p.goto(root + "resize-image/")
    p.set_input_files("#file", photo)
    source = original()
    for width in [320, 390, 768, 1366]:
        p.set_viewport_size({"width": width, "height": 850})
        for choice in p.locator(".limits button").all():
            choice.click()
            assert choice.get_attribute("aria-pressed") == "true"
            assert original() == source
    p.fill("#val", "400")
    assert "400 × 300" in p.inner_text("#dimensions")
    assert Image.open(export()).size == (400, 300)
    p.click('.limits [data-value="800"]')
    assert original() == source and not p.locator(".download").count()
    assert Image.open(export()).size == (800, 600)
    p.click(".entry button")
    assert p.is_hidden("#go") and not p.locator(".source img").count()
    for path in ["convert-image", "rotate-image", "flip-image"]:
        p.goto(root + path + "/")
        p.set_input_files("#file", photo)
        source = original()
        export()
        p.select_option("#mode", index=1)
        assert original() == source and not p.locator(".download").count()
    p.goto(root + "compress-image/")
    p.set_input_files("#file", photo)
    assert p.input_value("#val") == "0.2"
    p.get_by_role("button", name="Reset settings", exact=True).click()
    assert p.input_value("#val") == "2"
    export()
    p.get_by_role("button", name="Resize Image", exact=True).click()
    p.wait_for_url(root + "resize-image/")
    assert original()
    p.click('.limits [data-value="480"]')
    assert Image.open(export()).size == (480, 360)
    assert not errors, errors
    browser.close()
    print("Selection checks passed")
