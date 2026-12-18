"""Put the shared Stonkzz footer on the School pages.
Run from the repo root: python3 footer/apply.py
It replaces each page's <footer>...</footer> block only, and adds footer/footer.css once."""
import re,html
TAP='<svg class="sf-tap" viewBox="0 0 24 24" fill="none" stroke="#dfe6dc" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M8 5c2.5 4 2.5 10 0 14"/><path d="M12 3c3.5 5.5 3.5 12.5 0 18"/><path d="M4 8c1.2 2.5 1.2 5.5 0 8"/></svg>'
# Dec 18 (user): Follow links show each platform's own icon next to its name
YT='<svg class="sf-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF0000" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8Z"/><path fill="#fff" d="m9.6 15.6 6.2-3.6-6.2-3.6z"/></svg>'
IG='<svg class="sf-ic" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="sfig" cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#FDF497"/><stop offset=".05" stop-color="#FDF497"/><stop offset=".45" stop-color="#FD5949"/><stop offset=".6" stop-color="#D6249F"/><stop offset=".9" stop-color="#285AEB"/></radialGradient></defs><rect width="24" height="24" rx="6" fill="url(#sfig)"/><rect x="5" y="5" width="14" height="14" rx="4.2" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.4" cy="7.6" r="1.1" fill="#fff"/></svg>'
XI='<svg class="sf-ic" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#000" stroke="rgba(255,255,255,.35)"/><path fill="#fff" d="M13.6 10.9 18.9 5h-1.3l-4.6 5.1L9.4 5H5.2l5.5 7.7L5.2 19h1.3l4.8-5.4 3.8 5.4h4.2l-5.7-8.1Zm-1.7 1.9-.6-.8-4.4-6.1h1.9l3.6 5 .6.8 4.6 6.4h-1.9l-3.8-5.3Z"/></svg>'
def footer(r,home,pf,sm,disc,bar=False,brand='School',daily=None,copy='Stonkzz School',mark='pile'):
    a=lambda href,t,ext=False:f'<a href="{href}"'+(' target="_blank" rel="noopener"' if ext else '')+f'>{t}</a>'
    return f'''<footer class="sfx{" sf-hasbar" if bar else ""}" aria-label="Site footer">
  <div class="sf-note"><figure class="sf-slip"><blockquote><p>The best time to start investing was years ago. The second best time is today. <em>Time is your biggest asset.</em></p></blockquote></figure></div>
  <div class="sf-card">
    <div class="sf-top"><a class="sf-logo" href="{home}"><img src="{r}footer/logo.svg" alt="" width="22" height="28">Stonkzz <span>{brand}</span></a>{TAP}</div>
    <div class="sf-chip" aria-hidden="true"></div>
    <div class="sf-cols">
      <nav aria-label="Learn"><h2>Learn</h2><ul><li>{pf}</li><li>{sm}</li><li><span>Mutual Funds Mastery (soon)</span></li><li><span>Options Trading 101 (soon)</span></li></ul></nav>
      <nav aria-label="Stonkzz"><h2>Stonkzz</h2><ul><li>{a(daily if daily else "https://daily.stonkzz.com/","The Stonkzz Daily")}</li><li>{a("mailto:contact@stonkzzschool.com","contact@<wbr>stonkzzschool.com")}</li><li>{a("tel:+919994569271","+91 99945 69271")}</li></ul></nav>
      <nav aria-label="Follow" class="sf-follow"><h2>Follow</h2><ul><li>{a("https://www.youtube.com/@stonkzz-bg",YT+"YouTube",1)}</li><li>{a("https://www.instagram.com/stonkzz._/",IG+"Instagram",1)}</li><li>{a("https://x.com/stonkz_daily",XI+"X",1)}</li></ul></nav>
      <nav aria-label="Legal"><h2>Legal</h2><ul><li>{a(r+"legal/terms-conditions/","Terms &amp; Conditions")}</li><li>{a(r+"legal/privacy-policy/","Privacy Policy")}</li><li>{a(r+"legal/refund-policy/","Refund Policy")}</li><li>{a(r+"legal/terms-conditions/#education-only-not-investment-advice","Disclaimer")}</li></ul></nav>
    </div>
    <div class="sf-bot"><span class="sf-num" aria-hidden="true">•••• •••• •••• 2026</span><img src="{r}footer/logo.svg" alt="" width="44" height="56"></div>
  </div>
  {MARK(r) if mark=='pile' else '<div class="sf-candles"></div>'}
  <div class="sf-fine"><p>{disc}</p><p class="sf-c">© 2026 {copy}</p>{REG if copy=='Stonkzz School' else ''}</div>
</footer>'''
# Dec 18 (client feedback): company name and registered office from the Terms
REG='<p class="sf-reg">Stonkzz School Private Limited · Registered office: 106/120, Varnapuram, 5th Street, Bhavani, Erode, Tamil Nadu 638301 · CIN U85499TZ2026PTC040325 · GSTIN 33ABUCS6671F1ZU</p>'
# Dec 18 (launch): School pages are back on STONKZZ with the money pile in front; Daily keeps the candles (apply_daily passes mark='candles')
MARK=lambda r:f'<div class="sf-mark" aria-hidden="true"><div class="sf-wm">STONKZZ</div><picture class="sf-pile"><source media="(max-width:760px)" srcset="{r}footer/pile-phone.webp"><img src="{r}footer/pile-desk.webp" alt="" width="3200" height="740" loading="lazy" decoding="async"></picture></div>'
def disc_of(s):
    m=re.search(r'<p class="disc">(.*?)©',s,re.S)
    if m: return m.group(1).strip()
    m=re.search(r'<div class="sf-fine"><p>(.*?)</p>',s,re.S)  # already on the shared footer: keep the page's own text
    if m: return m.group(1).strip()
    return "Educational content only. Nothing on this site is investment advice. No claims of guaranteed financial outcomes."
pages={
 'index.html':dict(r='',home='./',pf='<a href="#join" data-waitlist="footer_pf">Personal Finance Mastery</a>',sm='<a href="#join" data-waitlist="footer_stock">A to Z of the Stock Market</a>'),  # Dec 18: course pages not launched yet, these go to the waitlist
 'personal-finance/index.html':dict(r='../',home='../',pf='<a href="#top">Personal Finance Mastery</a>',sm='<a href="../stock-market/">A to Z of the Stock Market</a>',bar=True),
 'stock-market/index.html':dict(r='../',home='../',pf='<a href="../personal-finance/">Personal Finance Mastery</a>',sm='<a href="#top">A to Z of the Stock Market</a>',bar=True),
}
def run():
  for f,c in pages.items():
      s=open(f).read()
      i=s.index('<footer');j=s.index('</footer>',i)+len('</footer>')
      disc=disc_of(s[i:j])
      s=s[:i]+footer(c['r'],c['home'],c['pf'],c['sm'],disc,c.get('bar',False))+s[j:]
      link=f'<link rel="stylesheet" href="{c["r"]}footer/footer.css">'
      if 'footer/footer.css' not in s: s=s.replace('</head>',link+'\n</head>',1)
      s=s.replace(f'<script src="{c["r"]}footer/candles.js" defer></script>\n','')  # pile, not candles, on the School pages
      open(f,'w').write(s);print(f,'ok',disc[:60])

if __name__=='__main__': run()
