"""Regression checks for v2 looks, simultaneous layers and the free wardrobe."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=os.getenv("CHROME"))
    page=browser.new_page(viewport={"width":360,"height":740},reduced_motion="reduce")
    page.set_default_timeout(8000)
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto("http://127.0.0.1:8077/")
    page.evaluate("""()=>{
      localStorage.setItem('bigyellowbutton-button-tasks-v1','50')
      localStorage.setItem('bigyellowbutton-button-v1', JSON.stringify({extra:"Specs",hair:"Royal",eyes:"Jade"}))
    }""")
    page.reload()
    assert page.locator('#pick [data-hat=Royal]').evaluate('el=>getComputedStyle(el).display!=="none"')
    assert page.locator('#pick [data-glasses=Specs]').evaluate('el=>getComputedStyle(el).display!=="none"')
    page.click('#style-me')
    d=page.locator('#wardrobe')
    assert d.locator('.parts button').count()==15
    assert '168 choices' in d.locator('.track').inner_text()
    def choose(part,item):
        d.locator('.parts button[value='+part+']').click()
        d.locator('.looks button[value='+item+']').click()
    for part,item in [('hair','Curls'),('hat','Ranger'),('tint','Gold'),('audio','Aqua'),('pin','Flower')]:
        choose(part,item)
    def combined(selector):
        for part,item in [('hair','Curls'),('hat','Ranger'),('pin','Flower'),('glasses','Specs'),('audio','Phones')]:
            assert page.locator(f'{selector} [data-{part}={item}]').first.evaluate('el=>getComputedStyle(el).display!=="none"'), (part,item)
        assert page.locator(selector+' [data-hair=Curls]').evaluate("e=>getComputedStyle(e).fill")=='rgb(255, 197, 74)'
    combined('.portrait')
    d.locator('.undo').click()
    # Chromium can return bounds for hidden SVG groups. Check the painted layer.
    assert d.locator('.portrait [data-pin=Flower]').evaluate('el=>getComputedStyle(el).display==="none"')
    d.locator('.redo').click()
    combined('.portrait')
    d.locator('.save').click()
    page.reload()
    combined('#pick')
    page.click('#style-me')
    for width,height in [(320,568),(390,810),(1280,820)]:
        page.set_viewport_size(dict(width=width,height=height))
        assert d.evaluate("el=>el.scrollWidth<=el.clientWidth")
        assert d.locator('.looks').evaluate("""el=>{
            const tiles=[...el.children].map(x=>x.getBoundingClientRect())
            return tiles.every((tile,i)=>i<4 || tile.top>=tiles[i-4].bottom)
        }""")
    total=0
    for tab in d.locator('.parts button').all():
        tab.click()
        part=tab.get_attribute('value')
        assert d.locator('.looks button').count()==12,part
        for tile in d.locator('.looks button').all():
            item=tile.get_attribute('value')
            tile.evaluate('el=>el.click()')
            assert tile.get_attribute('aria-pressed')=='true'
            if part not in ['eyes','tint','audio','sets'] and item not in ('None','Classic'):
                assert d.locator(f'.portrait [data-{part}={item}]').first.evaluate('el=>getComputedStyle(el).display!=="none"'),(part,item)
            total+=1
    assert total==180
    d.locator('.reset').click()
    page.keyboard.press('Escape')
    combined('#pick')
    assert not errors,errors
    print('168 choices, 14 layers and 12 presets, v2 migration, history, save and cancel passed')
    browser.close()
