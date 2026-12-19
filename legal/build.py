"""Stonkzz School legal pages, built from the client's final policies doc (11 Dec 2026).
source.html = the doc converted with: pandoc policies.docx -t html5 --wrap=none
Run from the repo root: python3 legal/build.py  ->  legal/<slug>/index.html
Text is the client's, word for word. Only links are added (emails, phone, web addresses)."""
import re, pathlib
ROOT = pathlib.Path(__file__).parent
src = (ROOT/'source.html').read_text(encoding='utf8')

PAGES = [  # (slug, h1 id in source, nav label, <title>)
  ('terms-conditions', 'terms-and-conditions', 'Terms &amp; Conditions', 'Terms and Conditions'),
  ('privacy-policy', 'privacy-policy', 'Privacy Policy', 'Privacy Policy'),
  ('refund-policy', 'refund-and-cancellation-policy', 'Refund Policy', 'Refund and Cancellation Policy'),
]
# app pages (19 Dec 2026, for Google Play): our own text in app-src/<slug>.html, not from the client's doc
APP_PAGES = [  # (slug, nav label, <title>, h1)
  ('app-privacy', 'App Privacy', 'Stonkzz School App Privacy Policy', 'App Privacy Policy'),
  ('delete-account', 'Delete account', 'Delete your Stonkzz School account', 'Delete your account'),
]

# split the doc at its real <h1>s (the doc has a few empty ones between sections)
parts = {}
for m in re.finditer(r'<h1 id="([^"]+)">(.*?)</h1>(.*?)(?=<h1 |\Z)', src, re.S):
    if m.group(2).strip(): parts[m.group(1)] = (m.group(2), m.group(3))

def fix_table(t):
    # the doc's tables come through with every row as a header row: keep the first, make the rest body rows
    t = re.sub(r'<colgroup>.*?</colgroup>\s*', '', t, flags=re.S)
    rows = re.findall(r'<tr[^>]*>.*?</tr>', t, re.S)
    head, rest = rows[0], rows[1:]
    body_rows = [re.sub(r'<(/?)th>', r'<\1td>', r) for r in rest]
    return '<table>\n<thead>\n' + head + '\n</thead>\n<tbody>\n' + '\n'.join(body_rows) + '\n</tbody>\n</table>'

def linkify(h):
    h = re.sub(r'<table>.*?</table>', lambda m: fix_table(m.group(0)), h, flags=re.S)
    h = re.sub(r'(?<![\w@/":.])([\w.]+@stonkzzschool\.com)', r'<a href="mailto:\1">\1</a>', h)
    h = re.sub(r'(?<![\d+])9994569271', '<a href="tel:+919994569271">9994569271</a>', h)
    h = h.replace('https://www.stonkzzschool.com/', '<a href="https://www.stonkzzschool.com/">https://www.stonkzzschool.com/</a>')
    h = h.replace('consumerhelpline.gov.in', '<a href="https://consumerhelpline.gov.in" target="_blank" rel="noopener">consumerhelpline.gov.in</a>')
    h = re.sub(r'<table>(.*?)</table>', lambda m: '<table' + (' class="c3"' if m.group(1).count('<th>') >= 3 else '') + '>' + m.group(1) + '</table>', h, flags=re.S)
    h = re.sub(r'<table( class="c3")?>', lambda m: '<div class="tw">' + m.group(0), h); h = h.replace('</table>', '</table></div>')
    # tables: label each cell with its column heading so phones can stack the rows
    def lab(t):
        heads = [re.sub(r'<[^>]+>', '', x).strip() for x in re.findall(r'<th[^>]*>(.*?)</th>', t, re.S)]
        def row(r):
            i = [0]
            def cell(c):
                k = heads[i[0]] if i[0] < len(heads) else ''; i[0] += 1
                return f'<td data-h="{k}"'
            return re.sub(r'<td', cell, r.group(0))
        return re.sub(r'<tr[^>]*>.*?</tr>', row, t, flags=re.S)
    h = re.sub(r'<table[^>]*>.*?</table>', lambda m: lab(m.group(0)), h, flags=re.S)
    return h

LOGO = (ROOT.parent/'footer'/'logo.svg').exists()

TPL = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title} · Stonkzz School</title>
<meta name="description" content="{title} of Stonkzz School Private Limited for the website, app, courses and Daily pass.">
<meta name="theme-color" content="#070708">
<link rel="icon" href="../../assets/logo.svg" type="image/svg+xml">
<link rel="preload" href="../../fonts/BricolageGrotesque-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face{{font-family:'Bricolage Grotesque';font-weight:200 800;font-display:swap;src:url(../../fonts/BricolageGrotesque-latin.woff2) format('woff2')}}
@font-face{{font-family:'Hanken Grotesk';font-weight:100 900;font-display:swap;src:url(../../fonts/hanken-grotesk-latin-wght-normal.woff2) format('woff2')}}
:root{{--night:#070708;--paper:#F3F3EF;--paper2:#E9E9E2;--ink:#151513;--ink2:#4B4B46;--g:#0E8A3A;--g2:#25E065;--gold:#E2B23E;--rule:rgba(21,21,19,.14)}}
*{{box-sizing:border-box;margin:0;padding:0}}
html{{background:var(--night);-webkit-text-size-adjust:100%;scroll-padding-top:20px}}
body{{min-height:100vh;color:var(--ink);font:17px/1.7 'Hanken Grotesk',system-ui,sans-serif;-webkit-font-smoothing:antialiased;
 background:radial-gradient(60% 40% at 50% 0%,rgba(37,224,101,.16),rgba(37,224,101,0) 70%),var(--night);padding:clamp(14px,4vw,44px) clamp(10px,3vw,28px) 40px}}
.top{{max-width:880px;margin:0 auto 18px;display:flex;align-items:center;justify-content:space-between;gap:14px}}
.brand{{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font:700 1.15rem/1 'Bricolage Grotesque',sans-serif;letter-spacing:-.01em}}
.brand span{{color:var(--g2)}}
.brand img{{width:22px;height:28px}}
.home{{color:#cfd2cb;text-decoration:none;font:600 .92rem 'Bricolage Grotesque',sans-serif;white-space:nowrap}}
.home:hover{{color:var(--g2)}}
.sheet{{max-width:880px;margin:0 auto;background:var(--paper);border-radius:22px;box-shadow:0 40px 90px -40px rgba(0,0,0,.9),0 0 0 1px rgba(255,255,255,.06);padding:clamp(22px,5.5vw,64px) clamp(18px,6vw,72px) clamp(26px,5vw,52px)}}
nav.tabs{{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:clamp(26px,4vw,40px)}}
nav.tabs a{{font:600 .9rem/1 'Bricolage Grotesque',sans-serif;color:var(--ink2);text-decoration:none;padding:10px 14px;border-radius:999px;border:1px solid var(--rule);background:#fff}}
nav.tabs a:hover{{color:var(--ink);border-color:var(--ink2)}}
nav.tabs a[aria-current]{{background:var(--ink);color:#fff;border-color:var(--ink)}}
main{{max-width:68ch}}
h1{{font:800 clamp(2rem,6.4vw,3.3rem)/1.04 'Bricolage Grotesque',sans-serif;letter-spacing:-.035em;margin-bottom:14px}}
h2{{font:700 clamp(1.15rem,3.4vw,1.35rem)/1.25 'Bricolage Grotesque',sans-serif;letter-spacing:-.015em;margin:38px 0 10px;padding-top:18px;border-top:1px solid var(--rule)}}
main>p:first-of-type{{display:inline-block;font-size:.92rem;color:var(--ink2);margin-bottom:22px}}
main p{{margin:0 0 12px}}
main ul,main ol{{margin:0 0 14px 1.25em;display:grid;gap:7px}}
main li::marker{{color:var(--g)}}
main strong{{font-weight:700}}
main a{{color:var(--g);text-underline-offset:3px;overflow-wrap:anywhere}}
main a:hover{{color:var(--ink)}}
.tw{{margin:6px 0 18px;border:1px solid var(--rule);border-radius:14px;overflow:hidden;background:#fff}}
table{{width:100%;border-collapse:collapse;font-size:.95rem;line-height:1.55}}
th,td{{text-align:left;vertical-align:top;padding:11px 14px;border-bottom:1px solid var(--rule)}}
th{{font:700 .82rem 'Bricolage Grotesque',sans-serif;letter-spacing:.02em;color:var(--ink2);background:var(--paper2)}}
tr:last-child td{{border-bottom:0}}
td:first-child{{font-weight:600;width:34%}}
mark.todo{{background:#FFE58A;color:var(--ink);padding:2px 6px;border-radius:6px;font-weight:600}}
a.btn{{display:inline-block;background:var(--ink);color:#fff;text-decoration:none;font:700 1rem/1 'Bricolage Grotesque',sans-serif;padding:15px 22px;border-radius:999px;margin:6px 0 4px}}
a.btn:hover{{background:var(--g);color:#fff}}
.end{{max-width:880px;margin:22px auto 0;color:#9c9c95;font-size:.85rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px 20px}}
.end a{{color:#cfd2cb;text-decoration:none}}
.end a:hover{{color:var(--g2)}}
@media (max-width:620px){{
 body{{font-size:16px}}
 .sheet{{border-radius:18px}}
 nav.tabs a{{padding:9px 12px;font-size:.85rem}}
 table,thead,tbody,tr,td{{display:block;width:100%}}
 thead{{display:none}}
 tr{{padding:10px 14px;border-bottom:1px solid var(--rule)}}
 tr:last-child{{border-bottom:0}}
 td{{padding:3px 0;border:0;width:auto!important}}
 .c3 td:not(:first-child)::before{{content:attr(data-h);display:block;font:700 .74rem 'Bricolage Grotesque',sans-serif;letter-spacing:.03em;color:var(--ink2);text-transform:uppercase;margin-top:4px}}
 td:first-child{{font-weight:700}}
}}
</style>
</head>
<body>
<header class="top"><a class="brand" href="../../"><img src="../../footer/logo.svg" alt="" width="22" height="28">Stonkzz <span>School</span></a><a class="home" href="../../">Back to Stonkzz School</a></header>
<div class="sheet">
<nav class="tabs" aria-label="Policies">{tabs}</nav>
<main>
<h1>{h1}</h1>
{body}
</main>
</div>
<footer class="end"><span>© 2026 Stonkzz School Private Limited</span><span><a href="mailto:contact@stonkzzschool.com">contact@stonkzzschool.com</a> · <a href="tel:+919994569271">9994569271</a></span></footer>
</body>
</html>
'''

NAV = [(s, l) for s, _, l, _ in PAGES] + [(s, l) for s, l, _, _ in APP_PAGES]
JOBS = [(slug, title, h1, linkify(body)) for slug, hid, label, title in PAGES for h1, body in [parts[hid]]]
JOBS += [(slug, title, h1, (ROOT/'app-src'/f'{slug}.html').read_text(encoding='utf8')) for slug, label, title, h1 in APP_PAGES]
for slug, title, h1, body in JOBS:
    tabs = ''.join(f'<a href="../{s}/"' + (' aria-current="page"' if s == slug else '') + f'>{l}</a>' for s, l in NAV)
    out = TPL.format(title=title, tabs=tabs, h1=h1, body=body.strip())
    d = ROOT/slug; d.mkdir(exist_ok=True)
    (d/'index.html').write_text(out, encoding='utf8')
    print(slug, len(out))
