import os, tempfile, fitz, zipfile
from io import BytesIO
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
from reportlab.graphics.barcode import createBarcodeDrawing
from reportlab.graphics import renderPDF

root = "http://127.0.0.1:8077/"
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    folder = Path(tmp)
    for code, data in [("QR", "https://example.org/hello"), ("Code128", "AB12345")]:
        shape = createBarcodeDrawing(code, value=data)
        pdf = fitz.open(stream=renderPDF.drawToString(shape), filetype="pdf")
        pdf[0].get_pixmap(matrix=fitz.Matrix(6, 6)).save(folder / (code + ".png"))
    img = Image.new("RGB", (300, 180), "#22aa55")
    img.paste("#fe3212", (150, 0, 300, 180))
    img.save(folder / "sample.png")
    doc = fitz.open()
    for n in range(2):
        page = doc.new_page(width=400, height=200)
        page.insert_text((20, 50), "Page " + str(n + 1))
        if n:
            page.set_rotation(90)
    doc.save(folder / "sample.pdf")
    b = w.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    p = b.new_page(viewport={"width": 390, "height": 850})
    p.set_default_timeout(4500)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(root)
    urls = p.locator(".card").evaluate_all("(els)=>els.map(x=>x.href)")
    p.fill("input[type=search]", "make photo smaller than 2MB")
    assert (
        p.locator('.card[data-i="0"]').get_attribute("href")
        == "/compress-image-to-2mb/"
    )
    p.get_by_role("button",name="Creative",exact=True).click()
    assert p.locator(".card:visible").count() == 8

    def get(target):
        with p.expect_download() as d:
            p.click(target)
        return BytesIO(Path(d.value.path()).read_bytes())

    for i in range(41, 52):
        print(i, flush=True)
        p.goto(urls[i])
        try:
            if i not in [47, 50, 51]:
                filename = {
                    41: "sample.pdf",
                    42: "sample.pdf",
                    48: "QR.png",
                    49: "Code128.png",
                }.get(i, "sample.png")
                p.set_input_files("#file", folder / filename)
                if i == 42:
                    p.fill("#val", "2")
                p.click("#go")
            if i == 41:
                archive = zipfile.ZipFile(get(".download"))
                assert len(archive.namelist()) == 2
                assert Image.open(BytesIO(archive.read("page-001.png"))).size == (
                    1600,
                    800,
                )
            if i == 42:
                photo = Image.open(get(".download"))
                assert photo.format == "JPEG" and photo.size == (800, 1600)
            if i == 43:
                p.click(".photoStage", position={"x": 20, "y": 30})
                assert "#22AA55" in p.inner_text(".swatches")
            if i == 44:
                assert Image.open(get(".download")).width == 420
            if i in [45, 46]:
                p.wait_for_selector(".selection")
                p.fill(".editPanel label:nth-of-type(3) input", "100")
                p.press(".editPanel label:nth-of-type(3) input", "Tab")
                if i == 46:
                    p.select_option(".editPanel select", "Solid cover")
                    p.click("text=Apply effect")
                out = Image.open(get(".tools button:last-child"))
                if i == 45:
                    assert out.size == (100, 180)
                else:
                    assert out.getpixel((10, 50))[:3] == (17, 17, 17) and out.getpixel(
                        (120, 50)
                    )[:3] == (34, 170, 85)
            if i == 47:
                p.fill("[aria-label=Original]", "a dog")
                p.fill("[aria-label=Revision]", "a cat")
                p.click("#controls button")
                assert p.inner_text("del") == "dog" and p.inner_text("ins") == "cat"
            if i in [48, 49]:
                assert p.input_value("#result textarea") == (
                    "AB12345" if i == 49 else "https://example.org/hello"
                )
            if i == 50:
                for channel in ["Left", "Both", "Right"]:
                    p.click('#controls button:text-is("' + channel + '")')
                    p.wait_for_function(
                        'word=>document.querySelector("#status").textContent.startsWith(word)',
                        arg=channel,
                    )
            if i == 51:
                p.click("#controls button")
                p.wait_for_function(
                    'document.querySelector("#status").textContent.includes("FPS")',
                    timeout=9000,
                )
            assert p.evaluate(
                "document.documentElement.scrollWidth<=innerWidth"
            ), "overflow"
        except Exception as e:
            print(i, str(e)[:150], p.inner_text("#status"), flush=True)
            errors.append(i)
    print(errors)
    assert not errors
