"""Verify exported work from all six home workflows."""
from pathlib import Path
from io import BytesIO
import os, tempfile, subprocess, zipfile
from playwright.sync_api import sync_playwright
from PIL import Image
import fitz, docx

root=os.getenv("ROOT","http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    path=Path(tmp)
    a,b=path/"large.png",path/"red.png"
    Image.effect_noise((2200,1500),70).convert("RGB").save(a)
    Image.new("RGB",(400,300),"red").save(b)
    cv=path/"cv.docx"
    doc=docx.Document()
    doc.add_paragraph("Example CV")
    doc.save(cv)
    letter=path/"letter.pdf"
    pdf=fitz.open()
    pdf.new_page().insert_text((50,50),"Cover letter")
    pdf.save(letter)
    movie=path/"clip.mp4"
    subprocess.run(["ffmpeg","-loglevel","error","-f","lavfi","-i","testsrc2=size=1280x720:rate=10:duration=1",
        "-f","lavfi","-i","anullsrc=r=44100:cl=stereo","-shortest","-c:v","libx264","-c:a","aac",movie],check=True)
    browser=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=browser.new_page(viewport={"width":360,"height":790})
    p.set_default_timeout(20000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("request",lambda r: errors.append(r.method) if r.method!="GET" else None)
    direct=os.getenv("DIRECT")
    def start(key,files):
        if direct:
            slug={"email":"compress-photos-for-email","ebay":"resize-photos-for-ebay","pages":"photos-to-a4-pdf","job":"combine-cv-and-cover-letter","whatsapp":"compress-video-for-whatsapp","redact":"redact-screenshot"}[key]
            p.goto(root+slug+"/")
            p.set_input_files("#file",files)
            return
        p.goto(root)
        p.click("#jobs summary")
        with p.expect_file_chooser() as chosen:
            p.locator(".jobGrid button").nth(["email","job","pages","ebay","whatsapp","redact"].index(key)).click()
        chosen.value.set_files(files)
    def download(selector=".download"):
        try:
            p.wait_for_selector(selector)
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            with p.expect_download() as dl: p.click(selector)
            return dl.value.path()
        except Exception:
            print(errors,p.inner_text("main")[:450],flush=True)
            raise
    start("email",[a,b])
    result=download()
    with zipfile.ZipFile(result) as z:
        assert result.stat().st_size<=5000000 and len(z.namelist())==2
        for f in z.namelist(): assert max(Image.open(BytesIO(z.read(f))).size)<=2048
    print("Email passed",flush=True)
    if direct: start("ebay",[a,b])
    else:
        p.click("text=Other fixes")
        p.click(".jobBar button:text-is('Prepare eBay photos')")
    with zipfile.ZipFile(download()) as z:
        pic=Image.open(BytesIO(z.read("ebay-02.jpg")))
        assert pic.size==(1600,1600) and min(pic.getpixel((0,0)))>248 and pic.getpixel((800,800))[1]<5
    print("eBay passed",flush=True)
    start("pages",[a,b])
    def readpdf(): return fitz.open(stream=download().read_bytes(),filetype="pdf")
    out=readpdf()
    assert len(out)==2 and out[0].rect.width==842
    p.get_by_role("button",name="Move large.png down").click()
    assert readpdf()[0].get_image_info()[0]["width"]==400
    p.get_by_role("button",name="Remove large.png").click()
    assert len(readpdf())==1
    with p.expect_file_chooser() as picker: p.click("#suggest button:text-is('Add files')")
    picker.value.set_files(a)
    assert len(readpdf())==2
    print("A4, add, remove and reorder passed",flush=True)
    start("job",[letter,cv,b])
    out=readpdf()
    assert len(out)==3 and "Cover letter" in out[0].get_text() and "Example CV" in out[1].get_text() and out[2].get_images()
    print("Application passed",flush=True)
    start("redact",b)
    p.wait_for_selector(".selection")
    assert p.is_disabled(".tools button:last-child")
    p.fill(".editPanel label:nth-of-type(3) input","100")
    p.press(".editPanel label:nth-of-type(3) input","Tab")
    p.click("text=Cover selection")
    out=Image.open(download(".tools button:last-child"))
    assert out.getpixel((50,50))[:3]==(17,17,17) and out.getpixel((200,50))[:3]==(255,0,0)
    print("Cover passed",flush=True)
    start("whatsapp",movie)
    data=subprocess.check_output(["ffprobe","-v","error","-show_entries","stream=codec_name,width","-of","csv=p=0",download()])
    assert b"h264,854" in data and b"aac" in data,data
    assert not errors,errors
    print("Video passed",flush=True)
