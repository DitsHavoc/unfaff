"""Validate the published metadata, task shortcuts and actual image exports."""
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
import json, os, re, tempfile
from PIL import Image
from playwright.sync_api import sync_playwright

dist = Path("dist")
urls = [e.text for e in ElementTree.parse(dist/"sitemap.xml").iterfind(".//{*}loc")]
assert len(urls) == len(set(urls)) == 135
assert all(urlsplit(u).scheme=="https" and urlsplit(u).netloc=="bigyellowbutton.com" for u in urls)
assert "Sitemap: https://bigyellowbutton.com/sitemap.xml" in (dist/"robots.txt").read_text()
titles, descriptions, links = set(), set(), set()
for url in urls:
    path = urlsplit(url).path
    html = (dist/path.strip("/")/"index.html").read_text()
    assert html.count('<link rel="canonical"') == 1
    assert f'<link rel="canonical" href="{url}">' in html
    assert f'<meta property="og:url" content="{url}">' in html
    assert html.count("<h1>") == 1 and "metrics.js" not in html
    titles.add(re.search(r"<title>(.*?)</title>", html)[1])
    descriptions.add(re.search(r'name="description" content="(.*?)"', html)[1])
    schema = json.loads(re.search(r'application/ld\+json">(.*?)</script>',html)[1])
    assert schema["url"] == url
    image = dist/urlsplit(schema["image"]).path.lstrip("/")
    with Image.open(image) as im:
        assert im.size == (1200,630)
        im.verify()
    links.update(re.findall(r'<a [^>]*href="(/[^"]*/)"',html))
assert len(titles) == len(descriptions) == 135
assert {urlsplit(u).path for u in urls} - links <= {"/"}
print("135 page checks passed", flush=True)

root = os.getenv("ROOT","http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv("CHROME"))
    p = b.new_page(viewport={"width": 390,"height":840})
    p.set_default_timeout(12000)
    errors = []
    p.on("pageerror",lambda e: errors.append(str(e)))
    for query, slug in [
        ("make a photo smaller for email","make-photo-smaller-for-email"),
        ("combine two PDFs","combine-two-pdfs"),
        ("reduce PDF size for upload","reduce-pdf-size-for-upload"),
        ("rearrange pages in my PDF","reorder-pdf-pages"),
        ("compress a photo to 50 KB","compress-image-to-50kb"),
        ("resize image to 1920×1080","resize-image-to-1920x1080"),
        ("resize image for Instagram","resize-image-for-instagram"),
        ("Instagram story size","instagram-story-size"),
        ("make a YouTube thumbnail","youtube-thumbnail-size"),
        ("convert webp to png","webp-to-png"),
        ("webp to jpeg","webp-to-jpg"),
        ("png to webp","png-to-webp"),
    ]:
        p.goto(root)
        search = p.get_by_role("searchbox")
        search.fill(query)
        search.press("Enter")
        p.wait_for_url(root+slug+"/")
        print(slug, flush=True)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        if slug.startswith("reduce-"):
            assert p.locator("#mode").evaluate("e=>e.selectedIndex") == 1
        if "email" in slug:
            assert p.input_value("#val") == "1"
        if slug in ["resize-image-to-1920x1080","resize-image-for-instagram","instagram-story-size","youtube-thumbnail-size"]:
            p.click(".exportRow button:first-child")
            with p.expect_download() as dl:
                p.click(".download")
            assert Image.open(dl.value.path()).size == {
                "resize-image-to-1920x1080":(1920,1080),"resize-image-for-instagram":(1080,1080),
                "instagram-story-size":(1080,1920),"youtube-thumbnail-size":(1280,720)
            }[slug]
        if slug in ["webp-to-png","webp-to-jpg","png-to-webp","compress-image-to-50kb"]:
            photo = Path(tmp)/("pic.webp" if slug.startswith("webp-") else "pic.png")
            Image.effect_noise((640,480),80).convert("RGB").save(photo)
            p.set_input_files("#file",photo)
            p.click("#go")
            with p.expect_download() as dl:
                p.click(".download")
            result = dl.value.path()
            if slug.endswith("50kb"):
                assert result.stat().st_size<=50000
            else:
                assert Image.open(result).format == slug.split("-")[-1].upper().replace("JPG","JPEG")
    assert not errors, errors
    b.close()
    print("Task routes passed")
