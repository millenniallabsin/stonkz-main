/* Stonkzz School: every "Join the waitlist" link goes to the waitlist site, with UTM tags.
   - A visitor who arrives with utm_* tags (YouTube, Instagram, a QR code...) keeps them: they are saved for 30 days
     and passed on to the waitlist, so the signup is credited to the post or video that brought them.
   - No tags: the source js/stz-track.js reads from the referrer (YouTube, Instagram...) if it found one, else utm_source=stonkzzschool, utm_medium=website, utm_campaign=school_launch.
   - utm_content says which page and button they clicked (e.g. pf_hero), unless the original link set its own.
   Links: <a href="https://join.stonkzzschool.com/" data-waitlist="hero">. Change WAITLIST here only. */
(function(){
  var WAITLIST = 'https://join.stonkzzschool.com/';
  var KEY = 'sz_utm', DAYS = 30;
  var KEYS = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch(e){}
  if(saved && (Date.now() - saved.t) > DAYS * 864e5) saved = null;
  try {
    var q = new URLSearchParams(location.search), got = {}, any = false;
    KEYS.forEach(function(k){ var v = q.get(k); if(v){ got[k] = v.slice(0, 120); any = true; } });
    if(any){ saved = {u: got, t: Date.now()}; localStorage.setItem(KEY, JSON.stringify(saved)); }
  } catch(e){}
  var path = location.pathname;
  var page = /personal-finance/.test(path) ? 'pf' : /stock-market/.test(path) ? 'stock' : 'home';
  function link(cta){
    var u; try { u = new URL(WAITLIST); } catch(e){ return WAITLIST; }
    var ref = null; try { ref = window.stzSource && window.stzSource(); } catch(e){}
    // saved tags first, then the untagged source stz-track.js read from the referrer, then our own fallback
    var p = saved ? saved.u : (ref && ref.utm_source) ? ref : {utm_source: 'stonkzzschool', utm_medium: 'website', utm_campaign: 'school_launch'};
    KEYS.forEach(function(k){ if(p[k]) u.searchParams.set(k, p[k]); });
    if(!p.utm_content) u.searchParams.set('utm_content', page + '_' + (cta || 'cta'));
    return u.toString();
  }
  function wire(){
    var as = document.querySelectorAll('a[data-waitlist]');
    for(var i = 0; i < as.length; i++) as[i].href = link(as[i].getAttribute('data-waitlist'));
  }
  window.SZWaitlist = {url: link, wire: wire};
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
