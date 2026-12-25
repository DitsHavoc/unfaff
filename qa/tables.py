"""Read real XLSX downloads and verify local spreadsheet transformations."""
from pathlib import Path
from io import BytesIO
import os,tempfile,datetime
import openpyxl as xl
from playwright.sync_api import sync_playwright

root="http://127.0.0.1:8077/"
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    csv=Path(tmp)/"sample.csv"
    csv.write_text('ID,Full name,Old,New,Date\n001,"Sam Jones",50,75,23/01/2026\n002,"  Alex   Smith ",0,100,02/03/2026\n001,Sam Jones,50,75,23/01/2026\n,,,,\n003,"Khan, Ray",100,50,31/02/2026\n004,=1+1,2,2,2026-12-01\n')
    other=Path(tmp)/"second.xlsx"
    wb=xl.Workbook()
    wb.active.append(["ID","Name"])
    wb.active.append([1,"Joe"])
    wb.active["A2"].number_format="0000"
    s=wb.create_sheet("Second")
    s.append(["ID","Name"])
    s.append(["0001","Sue"])
    wb.save(other)
    browser=w.chromium.launch(executable_path=os.getenv("CHROME"))
    p=browser.new_page(viewport={"width":360,"height":820})
    p.set_default_timeout(8000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("request",lambda r:errors.append(r.url) if r.url.startswith("https://") else None)
    def load(slug,files=csv):
        print(slug,flush=True)
        p.goto(root+slug+"/")
        p.set_input_files("#file",files)
        p.wait_for_selector(".makeTable")
    def get():
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        p.click(".makeTable")
        with p.expect_download() as d:p.click(".download")
        book=xl.load_workbook(BytesIO(d.value.path().read_bytes()))
        assert len(book.sheetnames)==1
        return book.active
    def option(label,i):
        p.get_by_label(label,exact=True).select_option(index=i)
        p.wait_for_selector(".makeTable")
    load("remove-duplicate-rows")
    assert get().max_row==6
    option("Column",1)
    assert not p.locator(".download").count()
    assert get()["A2"].value=="001"
    load("highlight-duplicates")
    s=get()
    assert s["A2"].fill.fgColor.rgb=="FFFFDA59" and s["A4"].fill.fgColor.rgb=="FFFFDA59"
    load("combine-columns")
    assert get()["F2"].value=="001 Sam Jones"
    load("split-column")
    option("Column",1)
    s=get()
    assert (s["F3"].value,s["G3"].value)==("Alex","Smith")
    load("remove-blank-rows")
    assert get()["A5"].value=="003"
    load("standardise-dates")
    option("Column",4)
    s=get()
    assert s["E3"].value==datetime.datetime(2026,3,2) and s["E6"].value=="31/02/2026"
    option("Date order",1)
    assert get()["E3"].value==datetime.datetime(2026,2,3)
    load("clean-spaces")
    assert get()["B3"].value=="Alex Smith"
    load("csv-to-excel")
    s=get()
    assert s["A2"].value=="001" and s["B6"].value=="Khan, Ray"
    assert s["B7"].data_type=="s" and s["B7"].value=="=1+1"
    load("compare-spreadsheets",[other,other])
    p.locator("#list select").last.select_option(index=1)
    s=get()
    assert list(s.values)==[("Cell","First sheet","Second sheet"),("B2","Joe","Sue")]
    load("percentage-change")
    option("Old amount",2)
    option("New amount",3)
    s=get()
    assert s["F2"].value==.5 and s["F2"].number_format=="0.00%" and s["F3"].value is None and s["F6"].value==-.5
    p.goto(root)
    p.set_input_files("#file",other)
    p.get_by_role("button",name="Remove duplicate rows",exact=True).click()
    assert get()["A2"].value=="0001"
    p.get_by_text("Try another fix with this file").click()
    p.get_by_role("button",name="Clean extra spaces",exact=True).click()
    option("Worksheet",1)
    assert get()["B2"].value=="Sue"
    p.set_input_files("#file",{"name":"broken.xlsx","mimeType":"","buffer":b"not excel"})
    p.wait_for_selector("#status:text('Couldn’t open')")
    assert not p.locator(".download").count()
    assert not errors,errors
    print("All ten spreadsheet downloads and handoffs passed.")
