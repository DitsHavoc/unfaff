"""Exercise the shipped reader with screenshots of synthetic messages."""
import os,base64
from playwright.sync_api import sync_playwright
root=os.getenv("ROOT","http://127.0.0.1:8077/")
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    sample=b.new_page(viewport={"width":550,"height":270})
    def capture(text,dark=False):
        sample.set_content('<style>body{margin:22px;font:26px/1.6 Arial;background:%s;color:%s}</style><div>%s</div>'%
            (("#181818" if dark else "white"),("white" if dark else "black"),text))
        return sample.screenshot()
    light=capture("Final warning! Your parcel is being held.<br>Pay a redelivery fee immediately.<br>Visit https://parcel.example/fee")
    dark=capture("Hi Mum, this is my new number.<br>Can you pay this bill for me?",True)
    blank=capture("")
    p=b.new_page(viewport={"width":320,"height":760})
    p.set_default_timeout(20000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(root+"scam-check/")
    requests=[]
    def track(req):
        if not req.url.startswith(("blob:","data:")): requests.append((req.method,req.url))
    p.context.on("request",track)
    def choose(data):
        p.set_input_files("#shotFile",dict(name="private.png",mimeType="image/png",buffer=data))
    def transfer(data,event):
        p.evaluate("""async ([encoded,event])=>{
          const dt=new DataTransfer();
          dt.items.add(new File([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],"private.png",{type:"image/png"}));
          document.dispatchEvent(event==="paste"?new ClipboardEvent("paste",{clipboardData:dt}):new DragEvent("drop",{dataTransfer:dt}));
        }""",[base64.b64encode(data).decode(),event])
    def ready(expected):
        p.wait_for_selector("#stopRead",state="hidden")
        value=p.input_value("#message")
        assert expected in value.lower(),(value,p.inner_text("#readStatus"))
        assert p.is_hidden("#findings")
        p.click("#shotReview summary")
        assert p.is_visible("#shotReview img")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        p.click("#inspect")
        assert p.locator("#signs li").count()>=1
        p.click("#another")
        assert not p.input_value("#message") and not p.get_attribute("#shotReview img","src")
    choose(light)
    ready("redelivery")
    transfer(dark,"paste")
    ready("new number")
    choose(blank)
    p.wait_for_selector("#stopRead",state="hidden")
    assert "readable" in p.inner_text("#readStatus")
    p.fill("#message","keep this")
    p.on("dialog",lambda d:d.accept())
    choose(b"invalid")
    p.wait_for_selector("#stopRead",state="hidden")
    assert p.input_value("#message")=="keep this"
    choose(light)
    p.click("#stopRead")
    assert p.input_value("#message")=="keep this"
    p.click("#erase")
    transfer(light,"drop")
    ready("redelivery")
    allowed={root+x for x in ["ocr.js","worker.min.js","tesseract-core-lstm.wasm.js","eng.traineddata.gz"]}
    assert all(method=="GET" and url in allowed for method,url in requests),requests
    p.goto(root+"offline/")
    p.click("#saveOffline")
    p.wait_for_selector("#removeOffline")
    p.context.set_offline(True)
    p.goto(root+"scam-check/")
    choose(dark)
    ready("new number")
    assert not errors,errors
    print("Real OCR, dark and light images, paste, drop, cancel, clear, invalid files, local-only requests and offline passed")
    b.close()
