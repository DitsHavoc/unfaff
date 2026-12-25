"""Check page edits, overlay placement, and the actual contents of a redacted file."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
import os, tempfile, fitz

root=os.getenv("ROOT","http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    src=Path(tmp)/"test.pdf"
    image=Path(tmp)/"mark.png"
    Image.new("RGB",(64,64),"red").save(image)
    pdf=fitz.open()
    for title in ["SECRET-X75","SECOND","THIRD"]:
        page=pdf.new_page(width=400,height=500)
        page.insert_text((40,72),title,fontsize=20)
    pdf[0].insert_image(fitz.Rect(210,40,290,120),filename=str(image))
    pdf[0].insert_text((40,430),"PUBLIC",fontsize=22)
    pdf[1].set_rotation(90)
    pdf.set_metadata({"subject":"SECRET-X75"})
    pdf.save(src)
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":360,"height":810})
    p.set_default_timeout(12000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(root+"edit-pdf/")
    p.set_input_files("#file",src)
    p.wait_for_selector(".stage canvas+canvas")
    def click(name):
        p.locator(".edit").get_by_role("button",name=name,exact=True).click()
    def mark(name):
        p.select_option('[aria-label="Mark type"]',name)
    def drag(x,y,u,v,selector=".stage canvas+canvas"):
        target=p.locator(selector)
        target.scroll_into_view_if_needed()
        r=target.bounding_box()
        p.mouse.move(r["x"]+r["width"]*x,r["y"]+r["height"]*y)
        p.mouse.down()
        p.mouse.move(r["x"]+r["width"]*u,r["y"]+r["height"]*v,steps=6)
        p.mouse.up()
    def download():
        p.click(".edit>button")
        with p.expect_download() as dl: p.click(".download")
        return fitz.open(stream=dl.value.path().read_bytes(),filetype="pdf")
    assert p.evaluate("innerWidth>=document.documentElement.scrollWidth")
    p.fill(".edit>input","Approved")
    drag(.3,.4,.32,.41)
    mark("Signature")
    drag(.1,.2,.7,.8,".signaturePad canvas")
    drag(.2,.6,.2,.6)
    mark("Highlight")
    drag(.1,.84,.33,.84)
    mark("Pen")
    drag(.6,.42,.75,.55)
    p.select_option('[aria-label="Page zoom"]',"200%")
    assert p.evaluate("document.querySelector('.pdfPane').scrollWidth>document.querySelector('.pdfPane').clientWidth")
    click("Pan")
    drag(.35,.18,.1,.18)
    assert p.evaluate("document.querySelector('.pdfPane').scrollLeft>0")
    click("Pan")
    p.select_option('[aria-label="Page zoom"]',"Fit")
    out=download()
    assert len(out)==3 and "PUBLIC" in out[0].get_text()
    pix=out[0].get_pixmap()
    assert any(b-r>45 for r,g,b in Image.frombytes("RGB",(400,500),pix.samples).crop((72,292,172,352)).getdata())
    print("Text, signature, highlight and pen exported",flush=True)
    mark("Redact")
    drag(.05,.04,.80,.28)
    assert not p.locator(".download").count()
    p.click(".edit summary")
    click("Rotate 90°")
    click("Move later")
    click("Next page")
    click("Delete page")
    click("Undo")
    p.wait_for_function("document.querySelector('.tools b').textContent==='3 / 3'")
    click("Redo")
    p.wait_for_function("document.querySelector('.tools b').textContent==='2 / 2'")
    out=download()
    assert len(out)==2 and out[1].rect.width==500
    assert not any(page.get_text().strip() for page in out)
    assert "SECRET" not in str(out.metadata)
    assert all(len(pg.get_images())==1 and pg.get_images()[0][2]==1600 for pg in out)
    for i in range(1,out.xref_length()):
        assert 'SECRET' not in out.xref_object(i)
        assert b'SECRET' not in (out.xref_stream(i) or b'')
    pix=out[1].get_pixmap()
    im=Image.frombytes("RGB",(pix.width,pix.height),pix.samples)
    assert im.crop((370,30,465,306)).getextrema()==((0,0),(0,0),(0,0))
    assert im.crop((50,30,100,154)).getextrema()[0][0]<50
    print("Redacted output contains only rendered images. Rotation and page order passed.",flush=True)
    click("Undo")
    click("Undo")
    click("Undo")
    click("Undo")
    p.wait_for_selector("text=Save edited PDF")
    assert not p.locator(".download").count()
    assert not errors,errors
