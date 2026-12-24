"""Read back batch outputs and the reordered PDF, including cross-file moves."""
import os
import tempfile
import zipfile
from io import BytesIO
from pathlib import Path
import fitz
from PIL import Image
from playwright.sync_api import sync_playwright

root = os.getenv("ROOT", "http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    photos, books = [], []
    for n, dims in enumerate([(900, 600), (600, 900)]):
        directory = Path(tmp) / str(n)
        directory.mkdir()
        photo = directory / "holiday.png"
        Image.effect_noise(dims, 70).convert("RGB").save(photo)
        photos.append(photo)
        book = directory / f"part{n}.pdf"
        with fitz.open() as pdf:
            for page in range(2):
                pdf.new_page().insert_text((75, 80), str(n * 2 + page))
            pdf.save(book)
        books.append(book)
    b = w.chromium.launch(executable_path=os.environ.get("CHROME"))
    p = b.new_page(viewport={"width": 390, "height": 840})
    p.set_default_timeout(12000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))

    def export():
        p.click("#go")
        with p.expect_download() as download:
            p.click(".download")
        return download.value.path()

    for path in ["compress-image", "resize-image"]:
        p.goto(root + path + "/")
        p.set_input_files("#file", photos)
        crush = path.startswith("compress")
        selector = '.limits [data-value="' + ("0.1" if crush else "480") + '"]'
        p.click(selector)
        p.wait_for_selector(".splitView input")
        p.locator(".splitView input").press("ArrowRight")
        assert p.input_value(".splitView input") == "51"
        assert "%" in p.inner_text("#compare")
        p.get_by_text("Undo", exact=True).click()
        assert p.input_value("#val") == ("2" if crush else "1000")
        p.click(selector)
        with zipfile.ZipFile(export()) as z:
            assert len(set(z.namelist())) == 2
            for index, name in enumerate(z.namelist()):
                data = z.read(name)
                image = Image.open(BytesIO(data))
                image.load()
                if crush:
                    assert len(data) <= 100000 and image.format == "JPEG"
                else:
                    assert image.size == [(480, 320), (480, 720)][index]
        p.get_by_text("Reset settings").click()
        assert not p.locator(".download").count()
        p.get_by_text("Start again").click()
        assert not p.inner_text("#list") and p.is_hidden("#compare")
        print(path, "passed", flush=True)

    p.goto(root + "merge-pdf/")
    p.set_input_files("#file", books)
    p.get_by_text("Arrange pages", exact=True).click()
    p.wait_for_selector(".sheet canvas")
    tiles = p.locator(".sheet > div")
    assert tiles.count() == 4
    tiles.nth(3).drag_to(tiles.nth(0))
    assert "File 2" in tiles.first.inner_text()
    tiles.first.locator("button").last.click()
    p.get_by_text("Undo move").click()
    with fitz.open(export()) as result:
        assert [page.get_text().strip() for page in result] == ["3", "0", "1", "2"]
    p.get_by_text("Original order").click()
    assert not p.locator(".download").count()
    assert "File 1" in tiles.first.inner_text()
    assert not errors, errors
    print("PDF page order passed")
    b.close()
