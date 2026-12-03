#!/usr/bin/env python3
"""Check all themes, local routes, feeds, og:image, and assets in a gobog static export."""
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

root = Path(sys.argv[1] if len(sys.argv) > 1 else '_dist').resolve()
if not root.is_dir():
    raise SystemExit('Missing export directory: ' + str(root))

errors = set()
warnings = set()
used = set()
include_search = '--include-search' in sys.argv[2:]
cname_path = root / 'CNAME'
site_hosts = {'sbrave.cn'}
if cname_path.is_file():
    site_hosts.add(cname_path.read_text().strip().lower())


def check_local_ref(page_label: str, value: str, is_img_context: bool = False):
    u = urlsplit(value)
    if u.scheme == 'file' or u.hostname in {'localhost', '127.0.0.1'}:
        warnings.add((page_label, value))
        return
    if u.scheme or u.netloc:
        if (u.hostname or '').lower() in site_hosts and u.path.startswith('/image/'):
            target = (root / unquote(u.path).lstrip('/')).resolve()
            try:
                target.relative_to(root)
            except ValueError:
                errors.add((page_label, value))
                return
            if target.is_file():
                used.add(target)
            else:
                warnings.add((page_label, value))
        return
    if value.startswith('#'):
        return
    if u.path.startswith('/_pagefind/') and not include_search:
        return
    base_dir = root if u.path.startswith('/') else (root / page_label).parent
    target = (root / unquote(u.path).lstrip('/') if u.path.startswith('/') else base_dir / unquote(u.path)).resolve()
    try:
        target.relative_to(root)
    except ValueError:
        errors.add((page_label, value))
        return
    if target.is_file() or (target / 'index.html').is_file():
        used.add(target if target.is_file() else (target / 'index.html'))
        return
    issue = (page_label, value)
    if is_img_context or target.suffix.lower() in {'.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.avif'}:
        warnings.add(issue)
    else:
        errors.add(issue)


class Scan(HTMLParser):
    def __init__(self, page: Path):
        super().__init__(convert_charrefs=True)
        self.page = page
        self.rel = str(page.relative_to(root))

    def handle_starttag(self, tag, attrs):
        attr_map = dict(attrs)
        for key, value in attrs:
            if key not in ('src', 'href', 'action') or not value:
                continue
            check_local_ref(self.rel, value, is_img_context=(tag == 'img'))
        if tag == 'meta' and attr_map.get('property') in ('og:image', 'twitter:image') and attr_map.get('content'):
            check_local_ref(self.rel, attr_map['content'], is_img_context=True)

    handle_startendtag = handle_starttag


for page in root.rglob('*.html'):
    parser = Scan(page)
    parser.feed(page.read_text(encoding='utf-8'))

atom_path = root / 'atom.xml'
if atom_path.is_file():
    try:
        ET.parse(atom_path)
    except ET.ParseError as exc:
        errors.add(('atom.xml', f'invalid XML: {exc}'))

sitemap_path = root / 'sitemap.xml'
if sitemap_path.is_file():
    try:
        sm = ET.parse(sitemap_path)
        for loc in sm.getroot().iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'):
            if not loc.text:
                continue
            u = urlsplit(loc.text.strip())
            if u.hostname:
                site_hosts.add(u.hostname.lower())
            rel_path = unquote(u.path).lstrip('/')
            target = (root / rel_path).resolve()
            try:
                target.relative_to(root)
            except ValueError:
                errors.add(('sitemap.xml', loc.text.strip()))
                continue
            if not (target.is_file() or (target / 'index.html').is_file()):
                errors.add(('sitemap.xml', loc.text.strip()))
    except ET.ParseError as exc:
        errors.add(('sitemap.xml', f'invalid XML: {exc}'))

image_dir = root / 'image'
if image_dir.is_dir():
    for asset in sorted(image_dir.rglob('*')):
        if asset.is_file() and asset.resolve() not in used:
            warnings.add((str(asset.relative_to(root)), 'unreferenced exported image'))

for page, u in sorted(errors):
    print('::error::' + page + ': missing/invalid internal route or feed: ' + u)
for page, u in sorted(warnings):
    print('::warning::' + page + ': missing image/local URL or unused asset: ' + u)
print(f'check-export: {len(errors)} errors; {len(warnings)} image/local URL warnings')
raise SystemExit(1 if errors else 0)
