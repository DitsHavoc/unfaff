"""Check first destinations separately from generic fallback links."""
import base64, os
from pathlib import Path
from playwright.sync_api import sync_playwright

cases = [
    ("I can't get on the internet", "/fix-wifi/#offline", False),
    ("my laptop won't turn on", "https://support.microsoft.com/en-us/windows/hardware/display-graphics/troubleshooting-blank-screens-in-windows", True),
    ("why is there no noise", "/fix-sound/#silent", False),
    ("the printer won't work", "/fix-printer/#queue", False),
    ("the printer wont print", "/fix-printer/#queue", False),
    ("my printer isn’t printing", "/fix-printer/#queue", False),
    ("I can’t hear anything", "/fix-sound/#silent", False),
    ("I cant hear anything", "/fix-sound/#silent", False),
    ("my screen has gone huge", "/fix-browser/#zoom", True),
    ("my mouse won’t move", "/fix-windows/#input", False),
    ("where did my file go", "/find-downloads/", True),
    ("my wifi isnt working", "/fix-wifi/#offline", False),
    ("my computer is running very slowly", "/fix-windows/#slow", False),
    ("i have a funny message", "/scam-check/", True),
    ("I think I've been hacked", "https://www.ncsc.gov.uk/section/respond-recover/hacked-accounts", True),
    ("is this text from my bank real", "/scam-check/", False),
    ("i need to put two pdfs together", "/combine-two-pdfs/", False),
    ("turn my picture into a pdf", "/images-to-pdf/", False),
    ("the photo won't send", "/make-photo-smaller-for-email/", True),
    ("make my picture smaller", "/compress-image/", False),
    ("my photos are too big for email", "/make-photo-smaller-for-email/", False),
    ("put my name on a form", "/edit-pdf/", True),
    ("how do i print this", "/fix-printer/", True),
    ("reszie photo", "/resize-image/", False),
    ("prnter offline", "/fix-printer/#offline", False),
    ("marge pdf", "/merge-pdf/", False),
    ("i forgot my email password", "https://support.google.com/accounts/answer/7682439", True),
    ("how do I scan a letter", "/scan-document/", False),
    ("I need help", "/help/", False),
    ("does this look like a scam", "/scam-check/", False),
]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page()
    root=os.getenv("ROOT","http://127.0.0.1:8077/")
    p.goto(root)
    p.evaluate("document.fonts.ready")
    for width,height in [(1366,768),(390,844),(320,640)]:
        p.set_viewport_size({"width":width,"height":height})
        for selector in ("#tool-search","#hero"):
            box=p.locator(selector).bounding_box()
            assert box["y"]+box["height"]<=height,box
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    audit=[x.split(" ",1)[1] for x in Path(__file__).with_name("queries.txt").read_text().splitlines() if x and not x.startswith("#")]
    rows=p.evaluate("""qs=>{
        const i=document.querySelector('#tool-search input');
        return qs.map(q=>{
            i.value=q;
            i.dispatchEvent(new Event('input'));
            const cards=[...document.querySelectorAll('.card:not([hidden])')].sort((a,b)=>a.style.order-b.style.order);
            const first=document.querySelector('#guideMatch a')||cards[0];
            return [first?.getAttribute('href')||null,!!document.querySelector('#guideMatch .fixIntro'),!document.querySelector('#nextChoices').hidden];
        });
    }""",[q for q,_,_ in cases]+audit)
    for (q,url,ask),row in zip(cases,rows):
        assert row==[url,ask,False],(q,row)
    results=rows[len(cases):]
    assert all(bool(url)!=fallback for url,_,fallback in results)
    print(len(cases),"phrases passed.",sum(bool(r[0]) for r in results),"specific routes or questions out of",len(results),flush=True)
    field=p.get_by_role("searchbox")
    for q,selector in [("forgot password","#guideMatch"),("zzzzzzzzzz","#nextChoices")]:
        field.fill(q)
        field.press("Enter")
        assert p.locator(selector+" a").first.evaluate("a=>document.activeElement===a")
        p.click("#clearQuery")
        assert not field.input_value() and p.is_visible("#hero")
    sample=b.new_page(viewport={"width":580,"height":180})
    for slug,message,expected in [("explain","Printer offline","offline"),("scam-check","Final warning! Pay a redelivery fee immediately.","redelivery")]:
        p.goto(root)
        sample.set_content('<p style="font:28px Arial;margin:32px">'+message+'</p>')
        shot=sample.screenshot()
        if slug=="explain":
            p.set_input_files("#file",dict(name="capture.png",mimeType="image/png",buffer=shot))
        else:
            p.evaluate("""encoded=>{
                const dt=new DataTransfer();
                dt.items.add(new File([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],"capture.png",{type:"image/png"}));
                document.dispatchEvent(new ClipboardEvent("paste",{clipboardData:dt}));
            }""",base64.b64encode(shot).decode())
        p.locator(".readChoices button").nth(int(slug=="scam-check")).click()
        p.wait_for_selector("#shotReview")
        assert expected in p.input_value("#message").lower(),p.input_value("#message")
        assert p.is_hidden("#findings")
        p.click("#inspect")
        if slug=="explain":
            assert "appears offline" in p.inner_text("#outcome")
        else:
            assert p.locator("#signs li").count()
    b.close()
    print("Search layout, keyboard, reset, chosen and pasted screenshot checks passed")
