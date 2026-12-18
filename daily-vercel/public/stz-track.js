/* Stonkzz traffic tracker (Daily, School, waitlist).
   <script src="/stz-track.js" data-site="daily" defer></script>

   - Logs one "landing" per browser session to Supabase public.site_events
     (insert-only for the browser, read only through the dashboard).
   - Logs every link / button click as "click" with a short label.
     Give a button a clear name with data-track="subscribe_monthly".
   - Works out where the visit came from: UTM tags first, then the referring
     site (YouTube, Instagram, Facebook, Google, WhatsApp...), else "direct".
     The last known source is kept for 30 days, so a reader who comes back
     later and signs up still counts for the video or post that brought them.
   - Adds that source to links between Stonkzz sites, so a School visitor who
     clicks "Join the waitlist" keeps their YouTube / Instagram source.
   - Collects no names, emails or numbers. Turn it off for your own browser
     by opening any page once with ?stz_off=1 (and back on with ?stz_off=0).
   - Other code can log its own events: window.stzTrack('paid', 'monthly'). */
(function () {
  'use strict';
  var SUPA_URL = 'https://fabjysszprofllcvjtzd.supabase.co';
  var SUPA_KEY = 'sb_publishable_oK7mdzLzT-tKe7E-wlI-VQ_BxbVkKd7'; // publishable (public) key: insert-only
  var KEEP_DAYS = 30;
  var me = document.currentScript;
  var SITE = (me && me.getAttribute('data-site')) || 'daily';
  var OWN = /(^|\.)(stonkzz\.com|stonkzzschool\.com|stonkzz-daily\.vercel\.app)$/i;
  var TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function put(store, k, v) { try { window[store].setItem(k, v); } catch (e) {} }
  function uid() {
    return (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  }
  function cut(v, n) { return v == null || v === '' ? null : String(v).trim().slice(0, n).toLowerCase(); }

  var q = new URLSearchParams(location.search);
  if (q.get('stz_off') === '1') put('localStorage', 'stz_off', '1');
  if (q.get('stz_off') === '0') put('localStorage', 'stz_off', '');
  var off = get('localStorage', 'stz_off') === '1' || (navigator.webdriver && !window.STZ_FORCE);

  var vid = get('localStorage', 'stz_vid');
  if (!vid) { vid = uid(); put('localStorage', 'stz_vid', vid); }
  var sid = get('sessionStorage', 'stz_sid');
  if (!sid) { sid = uid(); put('sessionStorage', 'stz_sid', sid); }

  /* ---- where did this visit come from ---- */
  var refHost = '';
  try { refHost = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (e) {}
  if (OWN.test(refHost)) refHost = '';
  function channelOf(h) {
    if (!h) return null;
    if (/(^|\.)(youtube\.com|youtu\.be)$/.test(h)) return 'youtube';
    if (/(^|\.)instagram\.com$/.test(h)) return 'instagram';
    if (/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/.test(h)) return 'facebook';
    if (/(^|\.)(whatsapp\.com|wa\.me)$/.test(h)) return 'whatsapp';
    if (/(^|\.)(t\.me|telegram\.org)$/.test(h)) return 'telegram';
    if (/(^|\.)(t\.co|twitter\.com|x\.com)$/.test(h)) return 'x';
    if (/(^|\.)linkedin\.com$|^lnkd\.in$/.test(h)) return 'linkedin';
    if (/(^|\.)google\.[a-z.]+$/.test(h)) return 'google';
    if (/(^|\.)(bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(h)) return 'search';
    if (/(^|\.)(chatgpt\.com|perplexity\.ai|gemini\.google\.com)$/.test(h)) return 'ai';
    return h;
  }

  var touch = null;
  if (q.get('utm_source')) {
    touch = {};
    TAGS.forEach(function (t) { touch[t] = cut(q.get(t), 80); });
  } else if (refHost) {
    touch = { utm_source: channelOf(refHost), utm_medium: 'referral' };
  } else if (q.get('fbclid')) {
    touch = { utm_source: 'meta', utm_medium: 'referral' }; // Instagram / Facebook app browsers often hide the referrer
  }
  if (touch) put('localStorage', 'stz_touch', JSON.stringify({ t: Date.now(), v: touch }));
  else {
    try {
      var saved = JSON.parse(get('localStorage', 'stz_touch') || 'null');
      if (saved && Date.now() - saved.t < KEEP_DAYS * 864e5) touch = saved.v;
    } catch (e) {}
  }
  touch = touch || {};

  var ua = navigator.userAgent;
  var device = /iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'tablet'
    : /Mobi|Android|iPhone/i.test(ua) ? 'phone' : 'desktop';

  function send(event, label, extra) {
    if (off) return;
    var row = {
      site: SITE, event: cut(event, 40), label: label == null ? null : String(label).trim().slice(0, 120),
      path: location.pathname.slice(0, 200), ref_host: refHost ? refHost.slice(0, 120) : null,
      device: device, visitor_id: vid, session_id: sid
    };
    TAGS.forEach(function (t) { row[t] = touch[t] || null; });
    if (extra) for (var k in extra) if (k in row) row[k] = extra[k];
    try {
      fetch(SUPA_URL + '/rest/v1/site_events', {
        method: 'POST', keepalive: true,
        headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify(row)
      }).catch(function () {});
    } catch (e) {}
  }
  window.stzTrack = send;

  /* ---- Google Analytics 4 (optional) ----
     Add data-ga="G-XXXXXXX" to the script tag to also send the same visits,
     clicks and checkout events to GA4. GA reads the UTM tags on its own. */
  var GA = me && me.getAttribute('data-ga');
  if (GA && /^G-[A-Z0-9]{4,}$/.test(GA) && !off) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA, { site_name: SITE });
    var g = document.createElement('script'); g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    document.head.appendChild(g);
    var GA_NAMES = { checkout_open: 'begin_checkout', pay_start: 'add_payment_info', paid: 'purchase', signup: 'generate_lead' };
    var plain = send;
    send = function (event, label, extra) {
      plain(event, label, extra);
      if (event === 'landing') return; // GA counts page views itself
      try { window.gtag('event', GA_NAMES[event] || 'stz_' + event, { label: label || undefined, site_name: SITE }); } catch (e) {}
    };
    window.stzTrack = send;
  }
  window.stzSource = function () { var o = {}; TAGS.forEach(function (t) { if (touch[t]) o[t] = touch[t]; }); return o; };

  if (!get('sessionStorage', 'stz_landed')) { put('sessionStorage', 'stz_landed', '1'); send('landing'); }

  /* ---- carry the source across Stonkzz sites ---- */
  /* A visitor with no known source is sent on as coming from this site,
     e.g. utm_source=stonkzz_daily&utm_medium=website&utm_content=<button>. */
  var SELF = { daily: 'stonkzz_daily', school: 'stonkzzschool', courses: 'stonkzzschool', waitlist: 'stonkzz_waitlist' }[SITE] || 'stonkzz_' + SITE;
  function decorate(a, label) {
    if (!a.href) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (e) { return; }
    if (!/^https?:$/.test(u.protocol) || u.host === location.host || !OWN.test(u.hostname) || u.searchParams.get('utm_source')) return;
    var tags = touch.utm_source ? touch : { utm_source: SELF, utm_medium: 'website', utm_campaign: SITE + '_crosslink', utm_content: cut(label, 60) && cut(label, 60).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') };
    TAGS.forEach(function (t) { if (tags[t]) u.searchParams.set(t, tags[t]); });
    a.href = u.toString();
  }

  /* ---- clicks ---- */
  var last = { k: '' };
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest && e.target.closest('[data-track],a[href],button,[role="button"]');
    if (!el) return;
    var label = el.getAttribute('data-track') || el.getAttribute('aria-label') ||
      (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (el.tagName === 'A') decorate(el, label);
    var href = el.tagName === 'A' ? el.getAttribute('href') || '' : '';
    if (!label) label = href || el.tagName.toLowerCase();
    if (href && /^https?:/i.test(href)) { try { label += ' → ' + new URL(href).hostname.replace(/^www\./, ''); } catch (er) {} }
    var k = label + '|' + Math.round(e.timeStamp / 600);
    if (k === last.k) return;
    last.k = k;
    send('click', label);
  }, true);
})();
