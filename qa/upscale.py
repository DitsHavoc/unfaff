"""Exercise the public upscaler and compare actual PNGs with UpscalerJS reference files."""
from pathlib import Path
from PIL import Image, ImageChops, ImageStat, ImageDraw
from playwright.sync_api import sync_playwright
import os, tempfile

root=os.getenv("ROOT","http://127.0.0.1:8077/")
assets=Path("node_modules/@upscalerjs/esrgan-slim/assets")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    folder=Path(tmp)
    transparent=folder/"alpha.png"
    im=Image.new("RGBA",(298,167),(0,0,0,0))
    ImageDraw.Draw(im).rectangle((15,12,280,150),fill=(80,180,90,255))
    im.save(transparent)
    large=folder/"larger.png"
    Image.new("RGB",(1000,600),"red").save(large)
    browser=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=browser.new_page(viewport={"width":360,"height":810})
    p.set_default_timeout(30000)
    errors=[]
    requests=[]
    p.on("request",lambda req: requests.append((req.method,req.url)))
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(root+"upscale-image/")
    def load(f):
        p.set_input_files("#file",f)
        p.wait_for_selector("#list canvas")
    def export(kind):
        p.click("#go")
        p.wait_for_selector(".download")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert p.locator(".download").get_attribute("download").startswith(kind+"-"),p.inner_text("#status")
        with p.expect_download() as d: p.click(".download")
        return Image.open(d.value.path()).convert("RGBA")
    load(assets/"fixture.png")
    assert not any("rdn-" in url for _,url in requests)
    for n in (2,3,4):
        p.select_option("#scale",str(n))
        assert p.locator(".download").count()==0
        out=export("ai")
        ref=Image.open(assets/f"samples/{n}x/result.png").convert("RGB")
        assert out.size==ref.size
        diff=ImageStat.Stat(ImageChops.difference(out.convert("RGB"),ref)).mean
        print(n,diff,flush=True)
        assert max(diff)<0.1
        slider=p.locator(".upCompare input")
        slider.press("Home")
        before=p.locator(".upCompare canvas").evaluate("c=>c.toDataURL()")
        slider.press("End")
        assert before!=p.locator(".upCompare canvas").evaluate("c=>c.toDataURL()")
    view=p.locator(".upCompare canvas").bounding_box()
    p.mouse.move(view["x"]+4,view["y"]+4)
    p.mouse.down()
    p.mouse.move(view["x"]+view["width"]*.75,view["y"]+5,steps=5)
    p.mouse.up()
    assert 74<=int(slider.input_value())<=76
    p.click("text=Inspect centre")
    assert p.locator(".upCompare canvas").evaluate("c=>c.width")==340
    load(transparent)
    out=export("ai")
    assert out.size==(1192,668) and out.getpixel((0,0))[3]==0
    # Flat opaque areas crossing tile boundaries must have no visible seams.
    for region in [(470,200,560,240),(200,498,240,530)]:
        assert all(b-a<=1 for a,b in out.crop(region).getextrema())
    print("Tiles and alpha passed",flush=True)
    load(large)
    assert "8 MP" in p.inner_text(".photoInfo")
    assert export("smooth").size==(4000,2400)
    p.select_option("#scale","2")
    p.click("#go")
    p.get_by_role("button",name="Cancel",exact=True).click()
    assert p.locator("#list canvas").is_visible() and not p.locator(".download").count()
    p.route("**/rdn-2x.onnx",lambda route:route.abort())
    load(assets/"fixture.png")
    assert export("smooth").size==(256,256)
    assert "couldn’t run" in p.inner_text("#status")
    p.unroute("**/rdn-2x.onnx")
    assert export("ai").size==(256,256)
    assert not errors,errors
    assert all(method=="GET" and url.startswith(root) for method,url in requests)
    print("Limits, cancellation, offline fallback and retry passed")
