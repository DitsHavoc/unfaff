"""Exercise the home drop zone and follow suggestions without selecting the file again."""
import tempfile, os, fitz
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

root=os.getenv("ROOT","http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    folder=Path(tmp)
    pic=folder/"holiday.png"
    tags=Image.Exif()
    tags[270]="example"
    Image.effect_noise((1200,1700),90).convert("RGB").save(pic,exif=tags)
    small=folder/"tiny.png"
    Image.new("RGB",(160,90),"orange").save(small)
    pdf=folder/"pages.pdf"
    doc=fitz.open()
    for _ in range(2): doc.new_page()
    doc.save(pdf)
    locked=folder/"protected.pdf"
    doc.save(locked,encryption=fitz.PDF_ENCRYPT_AES_256,owner_pw="demo",user_pw="demo")
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":360,"height":780})
    p.set_default_timeout(10000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("request",lambda r:errors.append(r.url) if r.method!="GET" else None)
    def load(files):
        p.goto(root)
        p.set_input_files("#file",files)
        p.wait_for_selector(".dropFixes button",state="attached")
        if p.locator(".quickPhoto").count(): p.click("#suggest summary")
        p.wait_for_selector(".dropFixes button")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        return p.inner_text("#suggest")
    def click(name):
        p.locator("#suggest").get_by_role("button",name=name,exact=True).click()
    label=load(pic)
    print(label,flush=True)
    assert "1200 × 1700" in label and "Metadata detected" in label
    click("Up to 500 KB")
    p.wait_for_selector(".source img")
    assert p.input_value("#val")=="0.5"
    p.click("#go")
    with p.expect_download() as d: p.click(".download")
    assert d.value.path().stat().st_size<=500000
    load(pic)
    click("Email · 1 MB")
    p.wait_for_selector(".source img")
    assert p.input_value("#val")=="1"
    for f,name,x,y in [(pic,"Fit Instagram story",1080,1920),(small,"Fit Facebook post",1200,630)]:
        load(f)
        click(name)
        p.wait_for_function(f"document.querySelector('.output')?.width==={x} && document.querySelector('.output')?.height==={y}")
        p.wait_for_function("""orange=>{
          const c=document.querySelector('.output'),g=c.getContext('2d');
          for(let i=0;i<10;i++){
            const [r,b,a]=g.getImageData(c.width/2+i,c.height/2,1,1).data;
            if(orange ? r!==255 || b!==165 || a!==0 : r!==b || b!==a) return false;
          }
          return true;
        }""",arg=f==small)
    assert "Enlarge image" in load(small) and "Up to" not in p.inner_text("#suggest")
    click("Clear")
    assert p.is_hidden("#suggest")
    p.evaluate("""()=>{const dt=new DataTransfer(); dt.items.add(new File(["a"],"notes.xyz"));window.dispatchEvent(new DragEvent("drop",{dataTransfer:dt}))}""")
    assert "notes.xyz" in p.inner_text("#suggest")
    assert "2 pages" in load(pdf)
    click("Reorder pages")
    p.wait_for_url(root+"reorder-pdf-pages/")
    assert "Unlock with password" in load(locked)
    assert "Merge PDFs" in load([pdf,pdf])
    assert "Make one PDF" in load([pic,small])
    click("Make one PDF")
    p.wait_for_selector("#go")
    assert all(f.name in p.inner_text("#list") for f in [pic,small])
    assert not errors,errors
    print("Smart Drop passed")
