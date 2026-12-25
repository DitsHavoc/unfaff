from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
from pathlib import Path
import os, tempfile, fitz

root = os.getenv("ROOT","http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    photo = Path(tmp)/"private.jpg"
    tags = Image.Exif()
    tags[270] = "private-tag"
    Image.effect_noise((700,900),80).convert("RGB").save(photo,exif=tags)
    apple = Image.new("RGB",(400,400),"white")
    draw = ImageDraw.Draw(apple)
    draw.ellipse((70,90,330,355),fill="red")
    draw.rectangle((190,40,210,110),fill="brown")
    draw.ellipse((200,35,280,85),fill="green")
    fruit = Path(tmp)/"fruit.png"
    apple.save(fruit)
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":360,"height":820})
    p.set_default_timeout(12000)
    errors=[]
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.on("console",lambda e: print(e.text[:200]) if e.type=="error" else None)
    def load(tool,source):
        p.goto(root+tool+"/")
        p.set_input_files("#file",source)
        p.wait_for_selector("#list canvas")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),tool
    def export():
        p.click("#go")
        try:
            with p.expect_download() as d:
                p.click(".download")
        except Exception:
            print(errors,p.inner_text("#status"))
            raise
        return d.value.path()
    load("remove-image-metadata",photo)
    for ext in ["png","jpeg"]:
        p.select_option("#format",ext)
        assert not p.locator(".download").count()
        path=export()
        assert not Image.open(path).getexif() and b"private-tag" not in path.read_bytes()
    print("Metadata passed",flush=True)
    load("upscale-image",fruit)
    p.select_option("#style","smooth")
    for n in [2,3,4]:
        p.select_option("#scale",str(n))
        if n==4: p.select_option("#style","pixel")
        out=Image.open(export())
        assert out.size==(400*n,400*n)
        if n==4: assert out.getpixel((800,800))[:3]==(255,0,0)
    print("Upscale passed",flush=True)
    load("passport-photo",fruit)
    assert "fall below" in p.inner_text(".photoInfo")
    p.select_option("#purpose","print")
    assert p.is_disabled("#go")
    p.set_input_files("#file",photo)
    p.wait_for_selector("#go:enabled")
    p.select_option("#purpose","digital")
    assert "Both size checks passed" in p.inner_text(".photoInfo") and p.is_hidden("#go")
    p.select_option("#purpose","print")
    doc=fitz.open(stream=export().read_bytes(),filetype="pdf")
    images=doc[0].get_image_info()
    assert len(images)==2
    for img in images:
        box=fitz.Rect(img["bbox"])
        assert abs(box.width*25.4/72-35)<.01 and abs(box.height*25.4/72-45)<.01
    print("Passport passed",flush=True)
    load("ai-background-remover",fruit)
    p.click("#go")
    p.get_by_text("Cancel",exact=True).click()
    cut=Image.open(export()).convert("RGBA")
    assert cut.getpixel((200,200))[3]>200 and cut.getpixel((0,0))[3]<20
    p.select_option("#background","black")
    assert Image.open(export()).convert("RGB").getpixel((0,0))[0]<20
    assert not errors,errors
    print("Background removal passed")
