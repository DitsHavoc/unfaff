"""Exercise mobile selection, perspective correction and exported scan pixels."""
import os, tempfile, fitz
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

root=os.getenv("ROOT","http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    sheet=Path(tmp)/"sheet.png"
    receipt=Path(tmp)/"receipt.png"
    im=Image.new("RGB",(600,800),"#222")
    draw=ImageDraw.Draw(im)
    for y in range(80,721):
        grey=145+(y-80)//7
        draw.line((120-(y-80)*.1,y,480+(y-80)*.1,y),fill=(grey,)*3)
    draw.rectangle((160,310,440,330),fill="black")
    im.save(sheet)
    Image.new("RGB",(320,440),"#ed3333").save(receipt)
    browser=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=browser.new_page(viewport={"width":360,"height":810},has_touch=True)
    p.set_default_timeout(12000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    def click(name):
        p.get_by_role("button",name=name,exact=True).click()
    p.goto(root+"scan-document/")
    with p.expect_file_chooser() as event:
        click("Take photo")
    assert event.value.element.get_attribute("capture")=="environment"
    event.value.set_files(sheet)
    corner=p.get_by_label("Top left corner")
    corner.wait_for()
    def left():
        return corner.evaluate("b=>parseFloat(b.style.left)")
    assert 19<left()<21
    box=corner.bounding_box()
    x,y=box["x"]+22,box["y"]+22
    p.mouse.move(x,y)
    p.mouse.down()
    p.mouse.move(x+25,y+25,steps=5)
    p.mouse.up()
    assert left()>25
    click("Full photo")
    assert left()==0
    click("Find edges")
    click("Preview")
    p.get_by_text("Scan preview · Clean").wait_for()
    p.set_input_files("#file",receipt)
    nav=p.get_by_label("Current page")
    p.get_by_text("Earlier",exact=True).wait_for()
    assert nav.input_value()=="Page 2 of 2"
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    finish=p.get_by_label("Page finish")
    finish.select_option(label="Original")
    click("Rotate ↻")
    click("Earlier")
    click("Make PDF")
    with p.expect_download() as download:
        p.click(".download")
    with fitz.open(download.value.path(),filetype="pdf") as pdf:
        assert len(pdf)==2 and pdf[0].rect.width==842 and pdf[1].rect.width==595
        def image(i):
            return Image.open(BytesIO(pdf.extract_image(pdf[i].get_images()[0][0])["image"]))
        red=image(0)
        assert red.width>red.height and red.getpixel((100,100))[0]>210
        scan=image(1)
        assert 475<scan.width<500 and 630<scan.height<650
        assert min(scan.getpixel((200,80)))>235
        assert scan.convert("L").crop((220,210,260,320)).getextrema()[0]<25
    nav.select_option(index=1)
    assert finish.input_value()=="Clean"
    finish.select_option(label="Black & white")
    p.get_by_text("Scan preview · Black & white").wait_for()
    assert not p.locator(".download").count()
    click("Remove")
    assert finish.input_value()=="Original"
    p.set_input_files("#file",{"name":"bad.jpg","mimeType":"image/jpeg","buffer":b"oops"})
    p.get_by_text("Couldn’t read",exact=False).wait_for()
    assert nav.input_value()=="Page 1 of 1"
    click("Make PDF")
    click("Edit PDF")
    p.wait_for_selector(".stage canvas+canvas")
    assert not errors,errors
    browser.close()
    print("Scanner checks passed")
