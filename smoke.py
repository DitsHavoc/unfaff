from playwright.sync_api import sync_playwright
import tempfile

tmp = tempfile.TemporaryDirectory()
import zipfile, fitz, os
from pathlib import Path
from PIL import Image
from io import BytesIO

root = os.environ.get("ROOT", "http://127.0.0.1:8077/")
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.environ.get("CHROME"))
    p = b.new_page(viewport={"width": 390, "height": 840})
    p.on("pageerror", lambda e: print("ERROR", e))
    p.set_default_timeout(4000)
    p.goto(root)
    urls = p.locator(".card").evaluate_all("(a)=>a.map(x=>x.href)")
    assert len(urls) == 83
    p.click("nav button:nth-child(2)")
    assert p.locator(".card:visible").count() == 21
    p.fill("input[type=search]", "merge")
    assert p.locator(".card:visible").evaluate_all("els=>els.map(el=>el.pathname)") == ["/merge-pdf/","/combine-columns/"]
    photo = tmp.name + "/test.png"
    pdf = tmp.name + "/test.pdf"
    z = tmp.name + "/test.zip"
    Image.effect_noise((650, 450), 80).convert("RGB").save(photo)
    doc = fitz.open()
    for n in range(3):
        doc.new_page().insert_text((45, 45), str(n))
    doc.save(pdf)
    with zipfile.ZipFile(z, "w") as f:
        f.write(photo, "pic.png")
    for i, url in enumerate(urls[:20]):
        print(i, flush=True)
        if not i:
            p.set_input_files("#file", photo)
            p.wait_for_selector(".dropFixes button",state="attached")
            if p.locator(".quickPhoto").count(): p.click("#suggest summary")
            p.click("#suggest .dropFixes button")
            p.wait_for_selector("#go")
        else:
            p.goto(url)
        if i == 3:
            p.click("#pad")
            p.keyboard.press("a")
            assert p.inner_text("kbd") == "KeyA"
        elif i == 7:
            p.click("#controls button")
            p.click("#screen button")
        elif i in (5, 17, 18):
            p.fill("textarea", "HELLO    WORLD")
            if i != 18:
                p.click("#controls button")
                assert p.input_value("#result textarea")
            else:
                assert "2 words" in p.inner_text("#status")
        elif i == 19:
            p.click("text=Mac")
            assert "Command" in p.inner_text("#result")
        else:
            if i:
                p.set_input_files(
                    "#file",
                    (
                        [pdf, pdf]
                        if i == 1
                        else pdf if i in (6, 12, 13) else z if i == 15 else photo
                    ),
                )
            if i == 0:
                p.fill("#val", "0.1")
            if i in [6, 12]:
                p.fill("#val", "1,3")
            p.click("#go")
            try:
                p.wait_for_selector(".download")
            except:
                print(p.inner_text("#status"))
                raise
            with p.expect_download() as d:
                p.click(".download")
            data = Path(d.value.path()).read_bytes()
            if i in [1, 6, 12, 13, 14]:
                out = fitz.open(stream=data, filetype="pdf")
                assert len(out) == {1: 6, 6: 2, 12: 1, 13: 3, 14: 1}[i]
                if i == 13:
                    assert out[0].rotation == 90
            elif i in [2, 16]:
                assert zipfile.ZipFile(BytesIO(data)).testzip() is None
            else:
                im = Image.open(BytesIO(data))
                if i == 0:
                    assert len(data) < os.stat(photo).st_size
                if i == 4:
                    assert im.width == 1000
                if i == 8:
                    assert im.width == 450
        if p.evaluate("document.documentElement.scrollWidth>innerWidth"):
            print("overflow", i)
    print("passed")
