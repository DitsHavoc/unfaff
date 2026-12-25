import os, tempfile, subprocess
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
from pathlib import Path
from io import BytesIO

root = os.getenv("ROOT", "http://127.0.0.1:8077/")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    folder = Path(tmp)
    for name, col in [("red", "red"), ("blue", "blue")]:
        Image.new("RGB", (400, 300), col).save(folder / (name + ".png"))
    video = folder / "test.webm"
    subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-f",
            "lavfi",
            "-i",
            "testsrc2=size=320x180:rate=12:duration=3",
            "-c:v",
            "libvpx-vp9",
            "-threads",
            "2",
            str(video),
        ],
        check=True,
    )
    b = w.chromium.launch(executable_path=os.getenv("CHROME"), args=["--no-sandbox"])
    p = b.new_page(viewport={"width": 390, "height": 850})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(7000)
    p.goto(root)
    urls = p.locator(".card").evaluate_all("(els)=>els.map(x=>x.href)")
    p.click(".playLink")
    assert p.locator(".card").count() == 8

    def output():
        p.click(".exportRow button:first-child")
        p.wait_for_selector("a.download", timeout=22000)
        with p.expect_download() as d:
            p.click("a.download")
        return Image.open(BytesIO(Path(d.value.path()).read_bytes()))

    for i in range(52, 60):
        print("test", i, flush=True)
        try:
            p.goto(urls[i])
            p.wait_for_selector(".output")
            if i == 52:
                p.click("#heart")
                p.fill("#pg-top", "TEST CAPTION")
                p.press("#pg-top", "Tab")
                p.click("text=Undo")
                assert p.input_value("#pg-top") == "ME AT 8:59"
                p.click("text=Redo")
                assert p.input_value("#pg-top") == "TEST CAPTION"
            if i == 53:
                p.set_input_files(
                    "#play input[type=file]", [folder / "red.png", folder / "blue.png"]
                )
                p.wait_for_function("document.querySelectorAll('.tile').length===2")
                p.select_option("#pg-transition", "Slide")
            if i == 54:
                p.set_input_files("#play input[type=file]", video)
                p.wait_for_function("document.querySelector('#pg-end').max==='3'")
                p.fill("#pg-start", "0.5")
                p.press("#pg-start", "Tab")
                p.fill("#pg-end", "1.5")
                p.press("#pg-end", "Tab")
            if i == 55:
                p.select_option("#pg-layout", "Row")
            if i == 56:
                p.fill("#pg-text", "HELLO")
            if i == 57:
                p.select_option("#pg-frame", "Device")
            if i == 58:
                p.select_option("#pg-preset", "Story / TikTok")
            if i == 59:
                p.set_input_files(".settings input[type=file]", folder / "blue.png")
                p.wait_for_selector("text=Use text instead")
            im = output()
            print(im.size, im.format, flush=True)
            if i in (53, 54, 56):
                assert im.format == "GIF" and im.n_frames > 1
                first = im.convert("RGB")
                im.seek(im.n_frames // 2 if i == 53 else im.n_frames // 3)
                assert ImageChops.difference(first, im.convert("RGB")).getbbox()
                if i == 54:
                    assert im.n_frames == 10
                if i == 53:
                    assert (
                        first.getpixel((1, 1))[0] > 230
                        and im.convert("RGB").getpixel((1, 1))[2] > 230
                    )
            else:
                assert im.format == "PNG"
                assert (
                    im.size
                    == {
                        52: (960, 720),
                        55: (1800, 450),
                        57: (1416, 936),
                        58: (1080, 1920),
                        59: (960, 720),
                    }[i]
                )
            assert p.evaluate(
                "document.documentElement.scrollWidth<=innerWidth"
            ), "overflow"
            if i == 52:
                p.click(".continueTools button:first-of-type")
                p.wait_for_selector("#go")
                assert "meme.png" in p.inner_text("#list")
        except Exception as e:
            errors.append((i, str(e)[:220], p.inner_text("#status")))
    p.goto(root)
    p.click("text=Favourites")
    assert p.locator(".card:visible").count() == 1
    p.click("text=Recent")
    assert p.locator(".card:visible").count() >= 8
    p.set_input_files("#file", folder / "red.png")
    p.click("#suggest summary")
    p.click('#suggest button:text-is("Meme Factory")')
    p.wait_for_function("document.querySelector('.output')?.width===400")
    print(errors, flush=True)
    assert not errors
