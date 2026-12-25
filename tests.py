from playwright.sync_api import sync_playwright
from PIL import Image
import pillow_heif, tempfile, os, fitz, docx
from pathlib import Path
from io import BytesIO

pillow_heif.register_heif_opener()
tmp = tempfile.TemporaryDirectory()
directory = Path(tmp.name)
photo = directory / "sample.png"
pdf = directory / "sample.pdf"
book = fitz.open()
for n in range(2):
    page = book.new_page()
    page.insert_text((48, 150), "HELLO WORLD", fontsize=52)
page.set_rotation(90)
book[0].get_pixmap().save(photo)
book.save(pdf)
im = Image.open(photo)
im.save(photo.with_suffix(".jpg"))
im.save(photo.with_suffix(".heic"))
scan = fitz.open()
scan.new_page().insert_image(fitz.Rect(0, 0, 595, 842), filename=str(photo))
scan.save(directory / "scan.pdf")
root = os.getenv("ROOT", "http://127.0.0.1:8077/")
with sync_playwright() as w:
    b = w.chromium.launch(
        executable_path=os.getenv("CHROME"),
        args=[
            "--use-fake-device-for-media-stream",
            "--use-fake-ui-for-media-stream",
            "--auto-select-desktop-capture-source=Entire screen",
        ],
    )
    p = b.new_page(viewport={"width": 375, "height": 830})
    p.set_default_timeout(5500)
    p.on("pageerror", lambda e: print("ERROR", e, flush=True))
    p.on("requestfailed", lambda r: print("failed request", r.url, flush=True))
    p.route(
        "https://api64.ipify.org/**",
        lambda route: route.fulfill(json={"ip": "192.0.2.1"}),
    )
    p.goto(root)
    urls = p.locator(".card").evaluate_all("(a)=>a.map(x=>x.href)")

    def download():
        with p.expect_download() as d:
            p.click(".download")
        return Path(d.value.path()).read_bytes()

    p.click("text=Popular fixes")
    assert p.locator(".card:visible").count() == 6
    for query, index in [
        ("screenshot on Mac", 19),
        ("screenshot on Windows", 19),
        ("take a screenshot on Windows", 19),
        ("clear cache", 20),
        ("take a screenshot", 19),
        ("delete a page in Word", 21),
        ("screenshot on Chromebook", 19),
        ("screenshot", 19),
        ("screen record on Mac", 22),
        ("convert PDF to Word", 23),
        ("edit a PDF", 24),
        ("screenshot on laptop", 19),
    ]:
        p.fill("input[type=search]", "how to " + query)
        assert p.locator(f'.card[data-i="{index}"]').is_visible(), query
    failures = []
    for i in [
        23,
        24,
        25,
        26,
        40,
        39,
        27,
        28,
        29,
        30,
        31,
        32,
        33,
        34,
        35,
        20,
        21,
        36,
        37,
        38,
        22,
        0,
    ]:
        print(i, flush=True)
        p.goto(urls[i] if i else root + "compress-image-to-100kb/")
        try:
            if i in [23, 24, 25, 26, 27, 28, 29, 39, 40]:
                source = {
                    23: pdf,
                    24: pdf,
                    25: directory / "scan.pdf",
                    26: pdf,
                    28: photo.with_suffix(".jpg"),
                    39: photo.with_suffix(".heic"),
                }.get(i, photo)
                p.set_input_files("#file", source)
                if i not in (24,26): p.click("#go")
                if i == 40:
                    p.wait_for_selector("#result textarea", timeout=25000)
                    assert "HELLO" in p.input_value("#result textarea")
                if i in [24, 26]:
                    p.wait_for_selector(".stage canvas+canvas")
                    if i == 24:
                        p.fill(".edit>input", "NEW TEXT")
                    if i == 26:
                        p.click('[aria-label="Next page"]')
                        p.wait_for_function(
                            "document.querySelector('.tools b').textContent==='2 / 2'"
                        )
                    layer = p.locator(".stage canvas").last
                    layer.scroll_into_view_if_needed()
                    rect = layer.bounding_box()
                    x = rect["x"] + 80
                    y = rect["y"] + 100
                    if i == 24:
                        layer.click(position={"x": 80, "y": 100})
                    else:
                        p.mouse.move(x, y)
                        p.mouse.down()
                        p.mouse.move(x + 60, y + 20, steps=15)
                        p.mouse.up()
                    p.click(".edit>button")
                if i == 27:
                    p.click(".cutout", position={"x": 10, "y": 10})
                data = download()
                if i == 23:
                    assert (
                        docx.Document(BytesIO(data)).paragraphs[0].text == "HELLO WORLD"
                    )
                elif i in [24, 25, 26]:
                    out = fitz.open(stream=data, filetype="pdf")
                    if i == 25:
                        assert len(data) < source.stat().st_size
                    else:
                        edited = out[int(i == 26)]
                        assert edited.get_images()
                        pix = edited.get_pixmap()
                        pixels = Image.frombytes(
                            "RGB", (pix.width, pix.height), pix.samples
                        )
                        x, y = int(80 * pix.width / rect["width"]), int(
                            100 * pix.height / rect["height"]
                        )
                        assert any(
                            b - r > 25
                            for r, g, b in pixels.crop(
                                (x - 5, y - 20, x + 50, y + 20)
                            ).getdata()
                        ), "missing ink at target"
                elif i != 40:
                    result = Image.open(BytesIO(data))
                    if i == 27:
                        assert result.getpixel((1, 1))[3] == 0
                    if i == 28:
                        assert result.format == "PNG"
                    if i in [29, 39]:
                        assert result.format == "JPEG"
            elif i in [20, 21, 36, 37, 38]:
                p.locator("summary").last.click()
                assert p.locator("details[open] li").count()
            elif i == 30:
                p.fill("textarea", "https://example.com")
                p.click("#controls button")
                assert Image.open(BytesIO(download())).format == "PNG"
            elif i in [31, 32, 22]:
                p.click("#controls button:first-child")
                p.wait_for_selector(
                    "meter"
                    if i == 31
                    else "video" if i == 32 else "#controls button:last-child"
                )
                p.wait_for_timeout(1150)
                p.click("#controls button:last-child")
                if i == 22:
                    assert len(download()) > 100
                else:
                    assert "stopped" in p.inner_text("#status")
            elif i == 33:
                p.click("#pad")
                assert "Left 1" in p.inner_text("#status")
            elif i in [34, 35]:
                p.click("#controls button")
                p.wait_for_selector("#controls button:enabled")
                assert ("Mbps" if i == 34 else "192.0.2.1") in p.inner_text("#status")
            else:
                p.set_input_files("#file", photo)
                assert p.input_value("#val") == "0.1"
            if p.evaluate("document.documentElement.scrollWidth>innerWidth"):
                print("overflow", i)
        except Exception as e:
            print("FAIL", i, str(e)[:140], p.inner_text("#status"), flush=True)
            failures.append(i)
    print("failed", failures)
    assert not failures
