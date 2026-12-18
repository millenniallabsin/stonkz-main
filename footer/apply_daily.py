"""Put the shared Stonkzz footer (card + candlestick STONKZZ) on the Stonkzz Daily v3 pages.
Run from the repo root after every daily-v3 rebuild: python3 footer/apply_daily.py
Replaces the <footer id="footer"> block only and keeps the Daily's own disclaimer."""
import re,sys,os
sys.path.insert(0,os.path.dirname(__file__))
from apply import footer
pages={'daily-v3/index.html':'../','daily-v3/night/index.html':'../../','daily-v3/paper/index.html':'../../'}
for f,r in pages.items():
    s=open(f).read()
    i=s.index('<footer');j=s.index('</footer>',i)+len('</footer>')
    blk=s[i:j]
    m=re.search(r'<span class="disc">(.*?)</span>\s*<span class="legal">',blk,re.S)
    disc=m.group(1).strip() if m else re.search(r'<div class="sf-fine"><p>(.*?)</p>',blk,re.S).group(1).strip()
    new=footer(r,'#',f'<a href="{r}personal-finance/">Personal Finance Mastery</a>',f'<a href="{r}stock-market/">A to Z of the Stock Market</a>',
               disc,bar=True,brand='Daily',daily='#top',copy='Stonkzz',mark='candles')
    new=new.replace(f'href="{r}footer/','href="'+r+'footer/')
    s=s[:i]+new+s[j:]
    if 'footer/footer.css' not in s: s=s.replace('</head>',f'<link rel="stylesheet" href="{r}footer/footer.css">\n</head>',1)
    if 'footer/candles.js' not in s: s=s.replace('</body>',f'<script src="{r}footer/candles.js" defer></script>\n</body>',1)
    open(f,'w').write(s);print(f,'ok',disc[:50])
