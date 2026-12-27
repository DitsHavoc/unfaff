"""Run against the static build served on port 8077."""
import os
import tempfile
import zipfile
from pathlib import Path

import fitz
from PIL import Image
from playwright.sync_api import sync_playwright

root = "http://127.0.0.1:8077/"
with tempfile.TemporaryDirectory() as folder, sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.getenv("CHROME"))
    p = browser.new_page(viewport={"width": 320, "height": 700})
    p.set_default_timeout(6000)
    p.goto(root)
    search = p.get_by_role("searchbox")
    for query in ["gif to wav", "mp3 to gif"]:
        search.fill(query)
        assert p.locator(".card:visible").count() == 0
        assert "can’t convert" in p.inner_text("#empty")
        search.press("Enter")
        assert p.url == root
    for query,anchor in [("excel to pdf","excel"),("pdf to powerpoint","presentation")]:
        search.fill(query)
        assert p.locator(".card:visible").count()==0
        search.press("Enter")
        p.wait_for_url(root+"pdf-help/#"+anchor)
        p.goto(root)
    for query, path in [
        ("GIF to MP4", "gif-to-mp4/"),
        ("gif to video", "gif-to-mp4/"),
        ("mp4 to mp3", "mp4-to-mp3/"),
        ("docx to pdf", "word-to-pdf/"),
        ("password protect pdf", "protect-pdf/"),
        ("unlock pdf", "unlock-pdf/"),
        ("resize jpg", "resize-image/"),
        ("scan qr code", "qr-code-reader/"),
        ("change png to webp", "png-to-webp/"),
        ("webp to png", "webp-to-png/"),
    ]:
        search.fill(query)
        search.press("Enter")
        p.wait_for_url(root + path)
        if path in ("png-to-webp/", "webp-to-png/"):
            assert p.input_value("#mode").lower() == path.strip("/").split("-to-")[1]
        p.goto(root)
    directory = Path(folder)
    photo = directory / "tiny.png"
    Image.new("RGBA", (32, 32)).save(photo)
    pdf = directory / "pages.pdf"
    with fitz.open() as doc:
        doc.new_page()
        doc.new_page()
        doc.save(pdf)
    p.goto(root + "compress-image-to-100kb/")
    p.set_input_files("#file", photo)
    p.click("#go")
    with p.expect_download() as download:
        p.click(".download")
    assert download.value.path().read_bytes() == photo.read_bytes()
    p.set_input_files("#file", pdf)
    assert p.is_hidden("#go") and photo.name in p.inner_text("#list")
    assert pdf.name not in p.inner_text("#list")
    p.get_by_text("Keep previous selection").click()
    assert p.is_visible("#go")
    assert not p.locator(".download").count()
    p.goto(root + "merge-pdf/")
    p.set_input_files("#file", [pdf, pdf])
    p.set_input_files("#file", photo)
    assert p.is_hidden("#go")
    p.get_by_text("Keep previous selection").click()
    assert p.is_visible("#go")
    p.goto(root + "pdf-to-png/")
    p.set_input_files("#file", pdf)
    p.fill("#val", "All")
    p.click("#go")
    with p.expect_download() as download:
        p.click(".download")
    with zipfile.ZipFile(download.value.path()) as archive:
        assert len(archive.namelist()) == 2
    z = directory / "folders.zip"
    names = ["one/readme.txt", "two/readme.txt"]
    with zipfile.ZipFile(z, "w") as archive:
        for name in names:
            archive.writestr(name, name)
    p.goto(root + "unzip-files/")
    p.set_input_files("#file", z)
    p.click("#go")
    p.wait_for_selector(".download")
    assert all(name in p.inner_text("#result") for name in names)
    browser.close()
    print("Polish checks passed")
