"""Check crawl paths without JavaScript and metadata on every published route."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit
from xml.etree import ElementTree
from collections import deque
import json

base="https://bigyellowbutton.com/"
dist=Path("dist")
paths={urlsplit(e.text).path for e in ElementTree.parse(dist/"sitemap.xml").iterfind(".//{*}loc")}

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links=set()
        self.ids=set()
        self.skip=0
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if tag=='template':
            if 'data-flow' in d:self.ids.add(d['data-flow'])
            self.skip+=1
        if self.skip:return
        if 'id' in d:self.ids.add(d['id'])
        if tag=='a' and d.get('href'):self.links.add(d['href'])
        if tag=='meta' and d.get('name')=='robots':assert 'noindex' not in d['content']
    def handle_endtag(self,tag):
        if tag=='template':self.skip-=1

pages={}
for path in paths:
    html=(dist/path.strip("/")/"index.html").read_text()
    page=Page()
    page.feed(html)
    pages[path]=page
    schema=json.loads(html.split('type="application/ld+json">')[1].split('</script>')[0])
    if path=='/':assert schema['@type']=='WebSite'
    if path.startswith('/guides/') and path!='/guides/':
        assert 'class="articleSteps"' in html
        crumbs=schema['breadcrumb']['itemListElement']
        assert [e['position'] for e in crumbs]==[1,2,3,4]
        assert crumbs[-1]['item']==urljoin(base,path)
        assert all(urlsplit(e['item']).path in paths for e in crumbs)
queue=deque(['/'])
depth={'/':0}
broken=[]
while queue:
    path=queue.popleft()
    for href in pages[path].links:
        url=urlsplit(urljoin(base,path))
        target=urlsplit(urljoin(url.geturl(),href))
        if target.netloc!=url.netloc:continue
        if target.path not in paths:
            file=dist/target.path.lstrip('/')
            if file.is_dir():file=file/"index.html"
            if not file.is_file():broken.append((path,href))
            continue
        if path.startswith('/guides/') and target.fragment and target.fragment not in pages[target.path].ids:
            broken.append((path,href))
        if target.path not in depth:
            depth[target.path]=depth[path]+1
            queue.append(target.path)
print(len(depth),"pages reachable, max clicks",max(depth.values()),"broken links",broken[:10])
assert not broken and paths==set(depth),paths-set(depth)
