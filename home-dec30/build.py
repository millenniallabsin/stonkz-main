"""Makes the preview (index.html, world.js) from source.html, which is written as the root page.
Run from the repo root: python3 home-dec30/build.py
Going live: source.html simply replaces the root index.html. Nothing else in this folder is needed;
its css/js (css/home-offer.css, js/home-offer.js) already sit in the shared folders."""
import re
h = open('home-dec30/source.html', encoding='utf8').read()
h = re.sub(r'((?:href|src|poster)=")(assets|css|fonts|footer|js|games|legal|personal-finance|stock-market|favicon\.ico)', r'\1../\2', h)
h = h.replace('../js/world.js', 'world.js')
h = h.replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"', 1)
open('home-dec30/index.html', 'w', encoding='utf8').write(h)
w = open('js/world.js', encoding='utf8').read()
for a in ('games/', 'assets/s-envelope.webp', 'assets/s-house.webp', 'assets/logo.svg'):
    assert w.count(a) == 1, (a, w.count(a))
    w = w.replace(a, '../' + a)
open('home-dec30/world.js', 'w', encoding='utf8').write(w)
