"""Run after building. Simulate both HTTPS origins without touching production."""
import json, os, base64
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
from playwright.sync_api import sync_playwright

old = 'https://unfaff.onrender.com'
home = 'https://bigyellowbutton.com'
prefix = 'bigyellowbutton-'
root = Path('dist')
urls = [el.text for el in ElementTree.parse(root/'sitemap.xml').iterfind('.//{*}loc')]
for url in urls:
    assert url.startswith(home + '/')
    html = (root/urlsplit(url).path.lstrip('/')/'index.html').read_text()
    assert 'unfaff' not in html.lower() and '/site-start.js' in html, url
for name in ['issues', 'bug', 'suggestion']:
    html = (root/'contact'/name/'index.html').read_text()
    assert 'noindex' in html and 'https://github.com/DitsHavoc/unfaff/issues' in html

def serve(route):
    url = urlsplit(route.request.url)
    path = root/url.path.lstrip('/')
    if path.is_dir():
        path = path/'index.html'
    if url.hostname in ('unfaff.onrender.com','bigyellowbutton.com') and path.is_file():
        route.fulfill(path=path)
    else:
        route.abort()

def seed(origin, items):
    return dict(origin=origin, localStorage=[dict(name='unfaff-'+key,value=value)
                                            for key,value in items.items()])

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.getenv('CHROME'))
    ctx = browser.new_context(storage_state=dict(cookies=[], origins=[
        seed(old, {'button-tasks-v1':'10', 'Favourites':'[12,0]', 'button-v1':'{"eyes":"Jade","hair":"Royal"}',
                   'image-setting-4':'640', 'unrelated':'private'}),
        seed(home, {'button-tasks-v1':'3','Favourites':'[3,12]', 'image-setting-4':'900'})]))
    ctx.route('**/*',serve)
    p = ctx.new_page()
    p.set_default_timeout(6000)
    for path in ['/excel-help/?source=bookmark#wrap','/family/#v1/printer/offline/phone/big/Mum']:
        p.goto(old+path, wait_until='commit')
        p.wait_for_function('url => location.href === url',arg=home+path)
        data = dict(p.evaluate('Object.entries(localStorage)'))
        assert data[prefix+'button-tasks-v1']=='10',data
        assert json.loads(data[prefix+'button-v1'])['hair']=='Royal'
        assert data[prefix+'image-setting-4']=='900'
        assert 'private' not in data.values()
        assert json.loads(data[prefix+'Favourites'])==([3,12,0] if 'excel' in path else [])
        p.evaluate('localStorage.setItem("bigyellowbutton-Favourites","[]")')
    tab = browser.new_page()
    tab.route('**/*',serve)
    payload = base64.b64encode(b'{"button-tasks-v1":"10"}').decode()
    tab.goto(home+'/#byb-move='+payload+'#tools')
    assert tab.url==home+'/#tools'
    assert tab.evaluate('localStorage.getItem("bigyellowbutton-button-tasks-v1")')!='10'
    tab.add_init_script('Object.defineProperty(navigator,"onLine",{value:false})')
    tab.goto(old+'/offline/')
    assert tab.url==old+'/offline/'
    browser.close()
print(len(urls), 'pages, feedback, bookmarks, preferences, repeat visits and offline checks passed')
