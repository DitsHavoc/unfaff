import os, tempfile
from pathlib import Path
from io import BytesIO
from playwright.sync_api import sync_playwright
from PIL import Image
import fitz, docx, openpyxl

root = os.getenv("ROOT","http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as folder, sync_playwright() as w:
    path = Path(folder)
    sample = path/"notes.docx"
    pdf = path/"table.pdf"
    photo = path/"stamp.png"
    Image.new("RGB",(150,80),"blue").save(photo)
    d = docx.Document()
    d.add_heading("Student notes",level=1)
    d.add_paragraph("Important: £22 and café.")
    table = d.add_table(rows=1,cols=2)
    table.cell(0,0).text = "Level 4"
    table.cell(0,1).text = "Games"
    d.add_picture(str(photo))
    d.add_page_break()
    d.add_paragraph("Next lesson")
    d.save(sample)
    with fitz.open() as doc:
        for j in range(2):
            page = doc.new_page()
            for n,row in enumerate([["Name","Code","Total"],["A & B","0012","14.5"],["=1+2","099",str(j)]]):
                for x,text in zip([45,180,320],row):
                    page.insert_text((x,50+24*n),text)
        doc.save(pdf)
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":360,"height":780})
    p.set_default_timeout(20000)
    errors=[]
    network=[]
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.on("request",lambda r: network.append(r.url) if r.url.startswith("http") and not r.url.startswith(root) else None)
    def upload(slug,file):
        p.goto(root+slug+"/")
        p.set_input_files("#file",file)
        p.wait_for_selector("#go")
    def run(ok=True):
        p.click("#go")
        p.wait_for_function("!document.body.classList.contains('busy')")
        print(p.inner_text("#status"),flush=True)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert bool(p.locator(".download").count())==ok,errors
        if not ok: return
        with p.expect_download() as dl: p.click(".download")
        return dl.value.path().read_bytes()

    p.goto(root)
    p.set_input_files("#file",sample)
    p.locator("#suggest button").first.click()
    p.wait_for_url(root+"word-to-pdf/")
    with fitz.open(stream=run(),filetype="pdf") as doc:
        text=" ".join(page.get_text() for page in doc)
        print(text,flush=True)
        assert len(doc)==2 and doc[0].get_images()
        assert all(v in text for v in ["Student notes","£22","café","Games","Next lesson"])
    upload("pdf-to-excel",pdf)
    book=openpyxl.load_workbook(BytesIO(run()))
    assert len(book.sheetnames)==2
    assert book.active["A2"].value=="A & B" and book.active["B2"].value=="0012"
    assert book.active["A3"].data_type=="s" and book.active["C2"].value==14.5
    assert book["Page 2"]["C3"].value==1
    with fitz.open() as doc:
        doc.new_page().insert_image(fitz.Rect(30,30,140,80),filename=str(photo))
        doc.save(path/"scan.pdf")
    upload("pdf-to-excel",path/"scan.pdf")
    run(False)
    assert "No selectable" in p.inner_text("#status")
    password="Example password 824"
    upload("protect-pdf",pdf)
    p.fill("#key",password)
    p.fill("#confirmKey","different")
    run(False)
    p.fill("#confirmKey",password)
    protected=run()
    assert not p.input_value("#key")
    with fitz.open(stream=protected,filetype="pdf") as doc:
        assert doc.needs_pass and doc.authenticate(password) and len(doc)==2
    locked=path/"locked.pdf"
    locked.write_bytes(protected)
    upload("unlock-pdf",locked)
    p.fill("#key","incorrect")
    run(False)
    p.fill("#key",password)
    with fitz.open(stream=run(),filetype="pdf") as doc:
        assert not doc.needs_pass and len(doc)==2 and "0012" in doc[0].get_text()
    upload("unlock-pdf",pdf)
    p.fill("#key",password)
    run(False)
    assert not network,network
    assert not errors,errors
    print("Document checks passed")
    b.close()
