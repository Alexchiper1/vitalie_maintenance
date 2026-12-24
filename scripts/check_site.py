"""Validate static pages, internal links and search metadata without dependencies."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import json
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://vitaliemaintenance.ie/'
VOID = {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path, self.tags, self.ids, self.refs, self.stack, self.errors = path, [], set(), [], [], []
        self.feed(path.read_text(encoding='utf-8'))
        if self.stack: self.errors.append(f'Unclosed tags: {self.stack}')

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag,a))
        if a.get('id'):
            if a['id'] in self.ids: self.errors.append(f'Duplicate id {a["id"]}')
            self.ids.add(a['id'])
        for key in ['href','src']:
            if a.get(key): self.refs.append(a[key])
        if 'srcset' in a:
            self.refs.extend(x.strip().split()[0] for x in a['srcset'].split(','))
        if tag == 'img' and 'alt' not in a: self.errors.append('Image missing alt text')
        if tag == 'a' and a.get('target') == '_blank' and 'noopener' not in a.get('rel',''):
            self.errors.append('External target missing noopener')
        if tag not in VOID: self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID: self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if not self.stack or self.stack[-1] != tag:
            self.errors.append(f'Mismatched closing tag {tag}, expected {self.stack[-1:]}')
        else: self.stack.pop()

pages = {p.name:Page(p) for p in ROOT.glob('*.html')}
errors, titles, descriptions, canonicals = [], set(), set(), set()
for name,p in pages.items():
    source = p.path.read_text(encoding='utf-8')
    errors.extend(f'{name}: {e}' for e in p.errors)
    def require(condition, message):
        if not condition: errors.append(f'{name}: {message}')
    for tag in ['h1','main','title']:
        require(sum(t==tag for t,_ in p.tags)==1, f'Expected exactly one {tag}')
    title = re.search(r'<title>(.*?)</title>',source,re.S)[1]
    require(title not in titles,'Duplicate page title')
    titles.add(title)
    meta = {a.get('name'):a.get('content') for t,a in p.tags if t=='meta'}
    require(bool(meta.get('description')),'Missing description')
    require(meta.get('description') not in descriptions,'Duplicate description')
    descriptions.add(meta.get('description'))
    canonical = [a.get('href') for t,a in p.tags if t=='link' and a.get('rel')=='canonical']
    require(len(canonical)==1,'Expected one canonical')
    require(canonical[0]==(BASE if name=='index.html' else BASE+name),'Unexpected canonical')
    if 'noindex' not in meta.get('robots',''): canonicals.add(canonical[0])
    schemas = re.findall(r'<script type="application/ld\+json">(.*?)</script>',source,re.S)
    require(bool(schemas),'Missing structured data')
    for schema in schemas:
        try:
            data=json.loads(schema)
            require(data.get('@context')=='https://schema.org','Incorrect schema context')
            require(any(x.get('@type')=='HomeAndConstructionBusiness' for x in data['@graph']),'Missing business entity')
            require('aggregateRating' not in schema,'Self-serving aggregate rating present')
        except (ValueError,KeyError) as exc: errors.append(f'{name}: Invalid JSON-LD {exc}')
    for ref in p.refs:
        url = urlsplit(ref)
        if url.scheme or url.netloc: continue
        dest = ROOT / ('index.html' if url.path == '/' else (unquote(url.path).lstrip('/') or name))
        require(dest.is_file(),f'Missing link or asset: {ref}')
        if url.fragment and dest.name in pages:
            require(unquote(url.fragment) in pages[dest.name].ids,f'Unknown fragment: {ref}')
    for t,a in p.tags:
        if t not in ['input','select','textarea'] or a.get('type')=='hidden' or a.get('name')=='_honey': continue
        require(any(t2=='label' and a2.get('for')==a.get('id') for t2,a2 in p.tags),f'Unlabelled field: {a.get("id")}')
    require('/admin/' not in source,'Admin social URL exposed')
    require(len(re.findall(r'<nav\b',source))==1,'Expected one main navigation')

sitemap = ET.parse(ROOT/'sitemap.xml')
for el in sitemap.findall('.//{http://www.google.com/schemas/sitemap-image/1.1}loc'):
    src = el.text or ''
    if not src.startswith(BASE+'images/') or not (ROOT / unquote(src[len(BASE):])).is_file():
        errors.append(f'Invalid sitemap image: {src}')
locations = [el.text for el in sitemap.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
if set(locations)!=canonicals: errors.append(f'Sitemap mismatch: {set(locations)^canonicals}')
if len(locations)!=len(set(locations)): errors.append('Duplicate sitemap entries')
if 'Sitemap: '+BASE+'sitemap.xml' not in (ROOT/'robots.txt').read_text(): errors.append('robots.txt lacks sitemap')
if errors:
    print('\n'.join(errors))
    sys.exit(1)
print(f'PASS: {len(pages)} pages; HTML structure, local links/assets/fragments, field labels, unique metadata, JSON-LD, canonical URLs and {len(locations)} sitemap entries.')
