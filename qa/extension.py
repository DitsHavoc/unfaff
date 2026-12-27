"""Load the actual packaged extension in a temporary desktop Chromium profile."""
import json, os, tempfile, zipfile, mimetypes
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import fitz

with tempfile.TemporaryDirectory() as tmp,sync_playwright() as w:
    path=Path(tmp)/"toolbar"
    with zipfile.ZipFile("dist/big-yellow-button.zip") as z:
        z.extractall(path)
    manifest=json.loads((path/"manifest.json").read_text())
    assert manifest["manifest_version"]==3
    assert not any(manifest.get(k) for k in ("permissions","host_permissions","content_scripts"))
    for size,name in manifest["icons"].items():
        assert Image.open(path/name).size==(int(size),int(size))
    simulated=os.getenv("EXT_PAGES_ONLY")=="1"
    if simulated:
        # Test exactly the extracted assets with no remote requests.
        browser=w.chromium.launch(executable_path=os.getenv("CHROME"))
        ctx=browser.new_context()
        origin="https://toolbar.test/"
        def serve(route):
            name=route.request.url.removeprefix(origin)
            if not (path/name).is_file():
                route.abort()
                return
            route.fulfill(path=path/name,content_type=mimetypes.guess_type(name)[0],
                headers={"Content-Security-Policy":"script-src 'self'; object-src 'self'"})
        ctx.route(origin+"**",serve)
        p=ctx.new_page()
        ctx.set_default_timeout(6500)
    else:
        ctx=w.chromium.launch_persistent_context(str(Path(tmp)/"profile"),
            executable_path=os.environ.get("EXT_CHROME"),headless=True,channel="chromium",
            args=[f"--disable-extensions-except={path}",f"--load-extension={path}"])
        ctx.set_default_timeout(9000)
        p=ctx.pages[0]
        p.goto("chrome://extensions/")
        ext=p.locator("extensions-item").filter(has_text="Big Yellow Button").first
        ext.wait_for()
        origin="chrome-extension://"+ext.get_attribute("id")+"/"
    errors=[]
    ctx.on("weberror",lambda err:errors.append(str(err.error)))
    ctx.on("request",lambda req:errors.append(req.url) if req.url.startswith("http") and not req.url.startswith(origin) else None)
    ctx.set_offline(True)
    p.set_viewport_size({"width":370,"height":600})
    p.goto(origin+manifest["action"]["default_popup"])
    p.wait_for_selector("#tools a")
    assert p.evaluate("document.documentElement.scrollWidth<=370 && document.documentElement.scrollHeight<=600")
    p.click("#all")
    assert p.locator("#tools a").count()==83
    p.fill("#term","printer offline")
    assert p.locator('a[href$="/fix-printer/#offline"]').count()==1
    p.fill("#term","my photo is too big")
    assert p.locator("#tools a").first.get_attribute("href").endswith("/compress-image/")
    p.fill("#term","word to pdf")
    assert p.locator("#tools a").first.get_attribute("href").endswith("/word-to-pdf/")
    p.locator("#tools button").first.click()
    p.reload()
    assert p.locator("#tools a").first.get_attribute("href").endswith("/word-to-pdf/")
    with ctx.expect_page() as tab: p.click(".photoStart")
    photo=tab.value
    photo.wait_for_selector("#pick")
    photo.set_viewport_size({"width":1000,"height":800})
    file=Path(tmp)/"travel.png"
    Image.effect_noise((1400,1100),70).convert("RGB").save(file)
    with photo.expect_file_chooser() as chooser: photo.click("#pick")
    chooser.value.set_files(file)
    for label in ["Just fix it","Send by email","Upload to a form","Print it","Share on social media","Make it smaller"]:
        photo.get_by_text(label,exact=True).click()
        if label=="Upload to a form": photo.get_by_text("100 KB",exact=True).click()
        with photo.expect_download() as dl: photo.click(".download")
        out=dl.value.path()
        if label=="Print it":
            with fitz.open(stream=out.read_bytes(),filetype="pdf") as pdf: assert len(pdf)==1
        else:
            Image.open(out).verify()
            if label=="Upload to a form": assert out.stat().st_size<=100000
            if label=="Share on social media": assert Image.open(out).size==(1080,1080)
        photo.get_by_text("Choose another fix",exact=True).click()
    assert not errors,errors
    print("Packaged pages passed," if simulated else "Extension loaded,", "83 shortcuts, saved favourites and six offline photo outputs passed")
    ctx.close()
