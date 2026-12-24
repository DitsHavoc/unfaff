"""Use a local test pattern and digital silence. Inspect actual exported streams."""
import os, tempfile, subprocess, json, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
root = os.getenv("ROOT","http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as folder, sync_playwright() as w:
    tmp = pathlib.Path(folder)
    def ff(*args):
        subprocess.run(["ffmpeg","-loglevel","error","-y",*args],check=True)
    def probe(path):
        info = json.loads(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration:stream=codec_name,width,height","-of","json",path]))
        return [s["codec_name"] for s in info["streams"]], float(info["format"]["duration"])
    movie, silent, wav, gif = [tmp/v for v in ["clip.mp4","mute.mp4","silence.wav","test.gif"]]
    ff("-f","lavfi","-i","anullsrc=r=44100:cl=stereo","-t","3",wav)
    ff("-f","lavfi","-i","testsrc2=size=480x320:rate=15:duration=3","-i",wav,
       "-c:v","libx264","-crf","9","-pix_fmt","yuv420p","-c:a","aac",movie)
    ff("-i",movie,"-an","-c:v","copy",silent)
    ff("-i",movie,"-vf","fps=10,scale=180:-2","-t","1",gif)
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":390,"height":840})
    p.set_default_timeout(30000)
    errors=[]
    p.on("pageerror",lambda err:errors.append(str(err)))
    p.on("console",lambda m:print(m.text[:140],flush=True) if m.type=="error" else None)
    external=[]
    p.on("request",lambda r: external.append(r.url) if r.url.startswith("http") and not r.url.startswith(root) else None)
    def select(page,file):
        p.goto(root+page+"/")
        p.set_input_files("#file",file)
        p.wait_for_selector("#go")
    def export(ok=True):
        p.click("#go")
        p.wait_for_selector("#go:visible")
        print(p.inner_text("#status"),flush=True)
        assert bool(p.locator(".download").count())==ok,errors
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        if not ok:return
        with p.expect_download() as d:p.click(".download")
        out=d.value.path()
        print(probe(out),flush=True)
        return out
    p.goto(root+"mp4-to-gif/")
    p.set_input_files("#play input[type=file]",movie)
    p.wait_for_function("document.querySelector('#pg-end').max==='3'")
    p.fill("#pg-end","2")
    p.press("#pg-end","Tab")
    p.get_by_text("Small",exact=True).click()
    p.select_option("#pg-direction","Reverse")
    p.select_option("#pg-speed","2")
    p.locator("#pg-track").press("End")
    assert float(p.input_value("#pg-start"))==1
    p.click(".exportRow button:first-child")
    with p.expect_download() as d:p.click(".download")
    with Image.open(d.value.path()) as out:
        assert out.n_frames==6 and out.width==320
    print("MP4 to GIF passed",flush=True)
    p.goto(root)
    p.get_by_role("button",name="Media",exact=True).click()
    assert p.locator(".card:visible").count()==5
    p.set_input_files("#file",movie)
    p.locator("#suggest button").first.click()
    p.wait_for_url(root+"compress-video/")
    p.wait_for_selector("#go")
    result=export()
    assert result.stat().st_size<movie.stat().st_size
    assert probe(result)[0]==["h264","aac"]
    p.select_option("#sound","1")
    assert not p.locator(".download").count()
    assert probe(export())[0]==["h264"]
    select("gif-to-mp4",gif)
    p.select_option("#loops","2")
    codecs,seconds=probe(export())
    assert codecs==["h264"] and abs(seconds-2)<.22
    select("mp4-to-mp3",movie)
    assert probe(export())[0]==["mp3"]
    p.set_input_files("#file",silent)
    export(False)
    assert "no audio" in p.inner_text("#status")
    p.goto(root)
    p.fill("input[type=search]","convert wav to flac")
    p.press("input[type=search]","Enter")
    p.wait_for_url(root+"convert-audio/?format=flac")
    p.set_input_files("#file",wav)
    assert p.input_value("#format")=="flac"
    for fmt,codec in [("m4a","aac"),("flac","flac"),("wav","pcm_s16le")]:
        p.select_option("#format",fmt)
        assert probe(export())[0]==[codec]
    select("trim-audio",wav)
    p.wait_for_selector(".mediaMarks")
    for width in [320,390,768,1366]:
        p.set_viewport_size({"width":width,"height":840})
        assert p.evaluate("""() => document.querySelector("#controls").getBoundingClientRect().top >=
            document.querySelector("#list").getBoundingClientRect().bottom &&
            document.documentElement.scrollWidth <= innerWidth""")
    p.set_viewport_size({"width":390,"height":840})
    p.fill("#start","1.5")
    p.fill("#end","0.5")
    export(False)
    p.fill("#end","2.5")
    p.select_option("#format","wav")
    assert "1.00 seconds" in p.inner_text(".selectionTime")
    assert abs(probe(export())[1]-1)<.02
    p.click("#go")
    p.get_by_text("Cancel",exact=True).click()
    assert "Stopped" in p.inner_text("#status")
    assert not errors and not external,(errors,external)
    b.close()
    print("Media checks passed")
