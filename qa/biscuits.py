"""Check a build configured with BISCUIT_LINKS. Never reach checkout."""
from playwright.sync_api import sync_playwright
import json, os
from io import BytesIO
from PIL import Image

root = 'http://127.0.0.1:8077/'
from pathlib import Path
links = json.loads(os.getenv('BISCUIT_LINKS') or Path('biscuit-links.json').read_text())
key = 'bigyellowbutton-biscuit-after'
tasks = 'bigyellowbutton-button-tasks-v1'
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv("CHROME"))
    ctx = b.new_context(viewport={'width':360,'height':780},permissions=['clipboard-write','clipboard-read'])
    requests = []
    def handle(route):
        if route.request.url.startswith(root):
            return route.continue_()
        if route.request.resource_type != "document":
            return route.abort()
        requests.append((route.request.url,route.request.headers.get('referer')))
        route.fulfill(body='Mock checkout',content_type='text/html')
    ctx.route('**/*',handle)
    p=ctx.new_page()
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda err: errors.append(str(err)))
    def copy():
        p.goto(root+'change-case/')
        p.locator('#controls textarea').fill('private example')
        p.get_by_text('Sentence case',exact=True).click()
        p.get_by_text('Copy result',exact=True).click()
        p.wait_for_function("document.body.innerText.includes('Copied!')")
    def clear():
        p.evaluate("k=>localStorage.removeItem(k)", key)
    footer=p.locator('footer #biscuits-support')
    if links:
        p.goto(root+'#biscuits-support')
        footer.locator('a').first.wait_for()
        assert footer.locator('a').evaluate_all('a=>a.map(x=>x.href)')==links
        footer.screenshot(path='/tmp/footer-biscuit.png')
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        requests.clear()
    card=p.locator('#biscuits')
    copy()
    assert not card.count()
    copy()
    assert not requests,requests
    if links:
        card.wait_for()
        if len(links)>=3:
            assert "No Stripe account needed" in card.inner_text() and "SprueMate" in card.inner_text()
        assert card.locator('a').evaluate_all('a=>a.map(x=>x.href)')==links
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if len(links)==4:
            for panel in (footer, card):
                assert panel.locator('a').all_text_contents()==['£1','£3','£5','Choose your own amount']
                assert panel.locator('small').text_content().startswith('Enter £1–£100')
            assert card.locator('a').last.bounding_box()['y'] > card.locator('a').first.bounding_box()['y']
        card.screenshot(path='/tmp/biscuit-check.png')
        for a in card.locator('a').all():
            with ctx.expect_page() as opened:
                a.click()
            page=opened.value
            page.wait_for_load_state()
            page.close()
        assert requests==[(url,None) for url in links],requests
        assert p.locator('#result textarea').input_value()=='Private example'
        card.locator('button').click()
        assert not card.count() and p.evaluate('k=>localStorage.getItem(k)',key)=='never'
        copy()
        assert not card.count()
        footer.locator("summary").click()
        with ctx.expect_page() as opened:
            footer.locator("a").first.click()
        opened.value.close()
        assert p.evaluate('k=>localStorage.getItem(k)',key)=='never'
        assert p.locator('#result textarea').input_value()=='Private example'
        clear()
        p.evaluate('k=>localStorage.setItem(k,"10")',tasks)
        p.goto(root+'resize-image/')
        pic=BytesIO()
        Image.new('RGB',(700,600),'blue').save(pic,'PNG')
        p.set_input_files('#file',dict(name='private.png',mimeType='image/png',buffer=pic.getvalue()))
        p.click('#go')
        p.wait_for_selector('.download')
        assert not card.count()
        with p.expect_download():
            p.click('.download')
        card.wait_for()
        copy()
        assert not card.count()
        clear()
        p.add_init_script('Object.defineProperty(navigator,"onLine",{value:false})')
        copy()
        assert not card.count()
    else:
        assert not card.count() and not p.evaluate('k=>localStorage.getItem(k)',key)
    assert not errors,errors
    print('Biscuit checks passed with',len(links),'links')
    b.close()
