"""Regression cases from the 48 previous fallbacks, including multi-choice requests."""
from playwright.sync_api import sync_playwright
import os

root=os.getenv("ROOT","http://127.0.0.1:8077/")
cases = {
    "how to force quit on mac": "/computer-help/#mac",
    "is it down or just me": "/computer-help/#site",
    "how to restore bookmarks": "/computer-help/#bookmarks",
    "how to stop chrome opening on startup": "/computer-help/#chrome",
    "how to reset windows": "/computer-help/#reset",
    "computer screen lines vertical": "/computer-help/#lines",
    "how to find large files on my computer": "/computer-help/#large",
    "how to recover deleted files": "/computer-help/#restore",
    "how to print double sided": "/computer-help/#duplex",
    "how to insert page numbers in word": "/office-help/#numbers",
    "how to make one page landscape in word": "/office-help/#landscape",
    "how to remove a section break in word": "/office-help/#section",
    "how to add a signature in word": "/office-help/#signature",
    "how to make a table of contents": "/office-help/#contents",
    "how to reduce powerpoint file size": "/office-help/#shrink",
    "how to print multiple slides per page": "/office-help/#slides",
    "how to find mean in excel": "/excel-help/#mean",
    "how to freeze top row in excel": "/excel-help/#freeze",
    "how to wrap text in excel": "/excel-help/#wrap",
    "how to print excel on one page": "/excel-help/#print",
    "vlookup formula": "/excel-help/#vlookup",
    "xlookup": "/excel-help/#xlookup",
    "strip characters excel": "/excel-help/#strip",
    "how to make a drop down list in excel": "/excel-help/#list",
    "how to unsend email outlook": "/email-help/#recall-outlook",
    "how to unsend email": "/email-help/#undo-gmail",
    "how to unsend email gmail": "/email-help/#undo-gmail",
    "how to set out of office in outlook": "/email-help/#away",
    "how to change signature in outlook": "/email-help/#signature",
    "how to schedule an email in outlook": "/email-help/#later",
    "how to create an email rule": "/email-help/#rules",
    "how to recall an email in outlook": "/email-help/#recall-outlook",
    "how to recover a deleted email": "/email-help/#deleted",
    "how to block an email address": "/email-help/#block",
    "how to attach a file to an email": "/email-help/#attach",
    "how to share a folder in onedrive": "/email-help/#onedrive",
    "how to free up gmail storage": "/email-help/#storage",
    "excel to pdf": "/pdf-help/#excel",
    "powerpoint to pdf": "/pdf-help/#slides",
    "pdf to powerpoint": "/pdf-help/#presentation",
    "convert scanned pdf to searchable pdf": "/pdf-help/#searchable",
    "epub to pdf": "/pdf-help/#ebook",
    "resize pdf": "/pdf-help/#resize",
    "add page numbers to pdf": "/pdf-help/#numbers",
    "compare two pdfs": "/pdf-help/#compare",
    "open rar": "/computer-help/#archive",
    "open 7z file": "/computer-help/#archive",
    "find duplicate files": "/computer-help/#duplicates",
}
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=b.new_page(viewport={"width":320,"height":700})
    p.set_default_timeout(8000)
    p.add_init_script("navigator.share=async data=>{window.shared=data.url}")
    for route,field in [("","#tool-search input"),("help/","#issue")]:
        p.goto(root+route)
        for query,expected in cases.items():
            p.fill(field,query)
            links=p.locator("#guideMatch a")
            assert links.first.get_attribute("href")==expected,query
            if query=="how to unsend email":
                assert links.nth(1).get_attribute("href")=="/email-help/#recall-outlook"
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    p.goto(root+"guides/")
    groups=p.locator(".taskLinks a").evaluate_all("a=>a.map(e=>e.href)")
    assert len(groups)==5
    seen=set()
    for group in groups:
        p.goto(group)
        links=p.locator(".taskLinks a[href^='#']").evaluate_all("a=>a.map(e=>e.href)")
        for url in links:
            p.goto(url)
            section=p.locator(".taskSteps:target")
            assert section.locator("li").count()>=2,url
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),url
            section.locator("[data-share]").click()
            assert p.evaluate("window.shared")==url,url
            seen.add(url.removeprefix(root[:-1]))
        p.locator(".taskSteps:target a[href='#topics']").click()
        assert p.locator(".taskLinks").is_visible()
    assert seen==set(cases.values()),seen.symmetric_difference(cases.values())
    print(len(cases),"requests on both search pages,",len(seen),"mobile guides and share links passed")
    b.close()
