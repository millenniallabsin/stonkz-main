/* Stonkzz School: every "Join the waitlist" link opens the waitlist form on this page.
   Signups go to the same Supabase table as the old waitlist site (public.waitlist), in two steps:
   step 1 saves name / mobile / email (so the lead is kept even if they stop there),
   step 2 fills city, age, interests, experience and a note through rpc complete_waitlist_profile.
   Source tags on each row:
   - A visitor who arrived with utm_* tags (YouTube, Instagram, a QR code...) keeps them for 30 days (localStorage sz_utm).
   - No tags: the source js/stz-track.js read from the referrer, if any; else utm_source=stonkzzschool, utm_medium=website, utm_campaign=school_launch.
   - utm_content says which page and button opened the form (e.g. home_hero), unless the original link set its own.
   Links: <a href="#join" data-waitlist="hero">. A link to /#join opens the form on load. */
(function(){
  var SUPA_URL = 'https://fabjysszprofllcvjtzd.supabase.co';
  var SUPA_KEY = 'sb_publishable_oK7mdzLzT-tKe7E-wlI-VQ_BxbVkKd7';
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
  var page = /personal-finance/.test(path) ? 'pf' : /stock-market/.test(path) ? 'stock' : /coming-soon/.test(path) || document.documentElement.hasAttribute('data-soon') ? 'soon' : 'home';

  function tags(cta){
    var ref = null; try { ref = window.stzSource && window.stzSource(); } catch(e){}
    var p = saved ? saved.u : (ref && ref.utm_source) ? ref : {utm_source: 'stonkzzschool', utm_medium: 'website', utm_campaign: 'school_launch'};
    var o = {}; KEYS.forEach(function(k){ if(p[k]) o[k] = p[k]; });
    if(!o.utm_content) o.utm_content = page + '_' + (cta || 'cta');
    return o;
  }
  function track(ev, label){ try { window.stzTrack && window.stzTrack(ev, label); } catch(e){} }

  var CSS = '' +
  '.szw{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:max(24px,env(safe-area-inset-top)) 16px 32px;background:rgba(3,6,4,.72);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);opacity:0;visibility:hidden;transition:opacity .25s,visibility 0s .25s;font-family:"Hanken Grotesk",system-ui,-apple-system,"Segoe UI",sans-serif;color:#F3F3EF}' +
  '.szw.on{opacity:1;visibility:visible;transition:opacity .25s}' +
  '.szw *{box-sizing:border-box}' +
  '.szw-card{position:relative;width:100%;max-width:460px;margin:auto 0;background:linear-gradient(180deg,#0E1410,#080A09);border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:30px 26px 26px;box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 0 1px rgba(37,224,101,.06) inset;transform:translateY(18px) scale(.98);transition:transform .3s cubic-bezier(.2,.8,.2,1)}' +
  '.szw.on .szw-card{transform:none}' +
  '.szw-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#C9C9C1;font-size:26px;line-height:1;cursor:pointer}' +
  '.szw-x:hover{background:rgba(255,255,255,.08);color:#fff}' +
  '.szw h2{margin:0 0 6px;font:700 clamp(1.5rem,5vw,1.85rem)/1.1 "Bricolage Grotesque","Hanken Grotesk",sans-serif;letter-spacing:-.01em;padding-right:36px}' +
  '.szw h2 em{font-style:normal;color:#43F27C}' +
  '.szw-sub{margin:0 0 20px;color:#C9C9C1;font-size:1rem;line-height:1.45}' +
  '.szw-step{display:flex;align-items:center;gap:10px;margin:0 0 18px;font:500 .78rem/1 "IBM Plex Mono",ui-monospace,monospace;color:#B6B6AE}' +
  '.szw-step i{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.12);position:relative;overflow:hidden}' +
  '.szw-step i:after{content:"";position:absolute;inset:0;width:50%;background:#25E065;border-radius:3px;transition:width .4s}' +
  '.szw.s2 .szw-step i:after{width:100%}' +
  '.szw-f{margin:0 0 14px}' +
  '.szw label,.szw .szw-l{display:block;margin:0 0 7px;font-size:.92rem;font-weight:600;color:#E9E9E2}' +
  '.szw input,.szw textarea{width:100%;font:500 16px/1.3 "Hanken Grotesk",system-ui,sans-serif;color:#F3F3EF;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:13px 14px;min-height:48px;outline:none;transition:border-color .2s,background .2s}' +
  '.szw textarea{min-height:88px;resize:vertical}' +
  '.szw input::placeholder,.szw textarea::placeholder{color:#8E8E87}' +
  '.szw input:focus,.szw textarea:focus{border-color:#25E065;background:rgba(37,224,101,.06)}' +
  '.szw-f.bad input{border-color:#FF6B6B}' +
  '.szw-e{display:none;margin:6px 0 0;color:#FF8A8A;font-size:.85rem}' +
  '.szw-f.bad .szw-e{display:block}' +
  '.szw-pills{display:flex;flex-wrap:wrap;gap:8px}' +
  '.szw-pill{font:500 .92rem/1 "Hanken Grotesk",system-ui,sans-serif;color:#E9E9E2;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:11px 15px;min-height:42px;cursor:pointer;transition:background .2s,border-color .2s,color .2s}' +
  '.szw-pill.on{background:rgba(37,224,101,.16);border-color:#25E065;color:#fff}' +
  '.szw-go{display:flex;width:100%;align-items:center;justify-content:center;gap:.5em;margin-top:6px;font:600 1.05rem/1 "Hanken Grotesk",system-ui,sans-serif;color:#03170B;background:linear-gradient(180deg,#43F27C,#12A845);border:0;border-radius:999px;padding:1em 1.4em;min-height:52px;cursor:pointer;box-shadow:0 10px 28px rgba(37,224,101,.28);transition:filter .2s,transform .2s}' +
  '.szw-go:hover{filter:brightness(1.08)}.szw-go:active{transform:scale(.98)}.szw-go:disabled{opacity:.6;cursor:default}' +
  '.szw-micro{margin:12px 0 0;text-align:center;color:#B6B6AE;font-size:.85rem}' +
  '.szw-err{display:none;margin:10px 0 0;color:#FF8A8A;font-size:.9rem;text-align:center}.szw-err.on{display:block}' +
  '.szw-done{text-align:center;padding:12px 0 4px}' +
  '.szw-done b{display:grid;place-items:center;width:64px;height:64px;margin:0 auto 16px;border-radius:50%;background:rgba(37,224,101,.14);color:#43F27C;font-size:32px}' +
  '.szw-done .szw-go{margin-top:20px}' +
  '.szw [hidden]{display:none!important}' +
  '@media (max-width:480px){.szw{padding:12px 10px 24px}.szw-card{padding:26px 18px 20px;border-radius:18px}}' +
  '@media (prefers-reduced-motion:reduce){.szw,.szw-card{transition:none}}';

  function pills(id, mode, labelId, items){
    return '<div class="szw-pills" id="' + id + '" data-mode="' + mode + '" role="group" aria-labelledby="' + labelId + '">' +
      items.map(function(v){ var a = v.split('|'); return '<button type="button" class="szw-pill" data-v="' + a[0] + '" aria-pressed="false">' + (a[1] || a[0]) + '</button>'; }).join('') + '</div>';
  }
  var HTML = '' +
  '<div class="szw-card">' +
    '<button type="button" class="szw-x" aria-label="Close">&times;</button>' +
    '<form id="szwForm" novalidate>' +
      '<div id="szw1">' +
        '<h2 id="szwT">Join the <em>waitlist</em></h2>' +
        '<p class="szw-sub">Stonkzz School opens in January 2027. Waitlist members hear first.</p>' +
        '<div class="szw-step"><span>Step 1 of 2</span><i></i></div>' +
        '<div class="szw-f" id="szwf-name"><label for="szw-name">Full name</label><input id="szw-name" name="name" type="text" autocomplete="name" placeholder="Your name"><p class="szw-e">Please enter your name.</p></div>' +
        '<div class="szw-f" id="szwf-mobile"><label for="szw-mobile">Mobile number</label><input id="szw-mobile" name="mobile" type="tel" inputmode="tel" autocomplete="tel" placeholder="10-digit mobile number"><p class="szw-e">Please enter a valid mobile number.</p></div>' +
        '<div class="szw-f" id="szwf-email"><label for="szw-email">Email address</label><input id="szw-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com"><p class="szw-e">Please enter a valid email address.</p></div>' +
        '<button type="submit" class="szw-go">Continue <span aria-hidden="true">&rarr;</span></button>' +
        '<p class="szw-err" role="alert"></p>' +
        '<p class="szw-micro">Free to join. No payment now. No spam.</p>' +
      '</div>' +
      '<div id="szw2" hidden>' +
        '<h2>You&rsquo;re on the list.</h2>' +
        '<p class="szw-sub">Two more minutes helps us build this properly for you. All optional.</p>' +
        '<div class="szw-step"><span>Step 2 of 2</span><i></i></div>' +
        '<div class="szw-f"><label for="szw-city">Which city are you in?</label><input id="szw-city" type="text" autocomplete="address-level2" placeholder="Your city"></div>' +
        '<div class="szw-f"><span class="szw-l" id="szwl-age">Age</span>' + pills('szwAge', 'single', 'szwl-age', ['18-24','25-34','35-44','45+']) + '</div>' +
        '<div class="szw-f"><span class="szw-l" id="szwl-int">What do you want to learn? (pick any)</span>' + pills('szwInt', 'multi', 'szwl-int', ['Personal Finance','Stock Market','Mutual Funds','Options Trading','all|All of them']) + '</div>' +
        '<div class="szw-f"><span class="szw-l" id="szwl-exp">Your experience with investing</span>' + pills('szwExp', 'single', 'szwl-exp', ['Never invested','Just started','Investing a while','Experienced']) + '</div>' +
        '<div class="szw-f"><label for="szw-wish">Anything you want us to cover?</label><textarea id="szw-wish" rows="3" placeholder="Tell us what you&rsquo;d love to learn"></textarea></div>' +
        '<button type="submit" class="szw-go">Finish <span aria-hidden="true">&rarr;</span></button>' +
      '</div>' +
    '</form>' +
    '<div class="szw-done" id="szwDone" hidden tabindex="-1" role="status" aria-live="polite">' +
      '<b aria-hidden="true">&#10003;</b><h2 style="padding:0">All set. Thank you!</h2>' +
      '<p class="szw-sub" style="margin:0">WeWe&rsquo;ll message you the day Stonkzz School opens. Keep an eye on your inbox and WhatsApp.rsquo;ll let you know the day Stonkzz School opens.</p>' +
      '<button type="button" class="szw-go szw-close">Back to the site</button>' +
    '</div>' +
  '</div>';

  var root = null, lastFocus = null, cta = 'cta', stage = 1, entryId = null, done = false, utm = null;
  function $(id){ return document.getElementById(id); }

  function build(){
    if(root) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div');
    root.className = 'szw'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'szwT');
    root.innerHTML = HTML;
    document.body.appendChild(root);
    root.addEventListener('click', function(e){
      if(e.target === root || e.target.closest('.szw-x') || e.target.closest('.szw-close')) close();
      var b = e.target.closest('.szw-pill'); if(b) pill(b);
    });
    // keep wheel/touch scrolling inside the form so the page behind doesn't move
    root.addEventListener('wheel', function(e){ if(root.scrollHeight <= root.clientHeight + 1 && !e.target.closest('textarea')) e.preventDefault(); e.stopPropagation(); }, {passive: false});
    root.addEventListener('touchmove', function(e){ if(root.scrollHeight <= root.clientHeight + 1 && !e.target.closest('textarea')) e.preventDefault(); e.stopPropagation(); }, {passive: false});
    root.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){ e.preventDefault(); close(); return; }
      if(e.key === 'Tab'){
        var f = [].slice.call(root.querySelectorAll('button,input,textarea')).filter(function(x){ return x.offsetParent !== null && !x.disabled; });
        if(!f.length) return;
        if(e.shiftKey && document.activeElement === f[0]){ e.preventDefault(); f[f.length - 1].focus(); }
        else if(!e.shiftKey && document.activeElement === f[f.length - 1]){ e.preventDefault(); f[0].focus(); }
      }
    });
    ['name','mobile','email'].forEach(function(id){
      var i = $('szw-' + id);
      i.addEventListener('blur', function(){ if(i.value.trim()) validate(id); });
      i.addEventListener('input', function(){ if($('szwf-' + id).classList.contains('bad')) validate(id); });
    });
    $('szwForm').addEventListener('submit', submit);
  }

  function pill(b){
    var g = b.parentNode, multi = g.getAttribute('data-mode') === 'multi';
    var all = [].slice.call(g.querySelectorAll('.szw-pill'));
    if(multi){
      if(b.getAttribute('data-v') === 'all'){ var on = !b.classList.contains('on'); all.forEach(function(p){ p.classList.toggle('on', on); }); }
      else {
        b.classList.toggle('on');
        var a = g.querySelector('[data-v="all"]'), others = all.filter(function(p){ return p !== a; });
        if(a) a.classList.toggle('on', others.every(function(p){ return p.classList.contains('on'); }));
      }
    } else { all.forEach(function(p){ p.classList.toggle('on', p === b); }); }
    all.forEach(function(p){ p.setAttribute('aria-pressed', p.classList.contains('on') ? 'true' : 'false'); });
  }
  function vals(id){ var o = []; root.querySelectorAll('#' + id + ' .szw-pill.on').forEach(function(p){ var v = p.getAttribute('data-v'); if(v !== 'all') o.push(v); }); return o; }

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function digits(s){ return (s.match(/\d/g) || []).length; }
  function validate(only){
    var ok = true;
    ['name','mobile','email'].forEach(function(id){
      if(only && only !== id) return;
      var v = $('szw-' + id).value.trim(), bad;
      if(id === 'name') bad = v.length < 2;
      else if(id === 'mobile') bad = digits(v) < 10 || digits(v) > 13;
      else bad = !emailRe.test(v);
      $('szwf-' + id).classList.toggle('bad', bad);
      if(bad) { $('szw-' + id).setAttribute('aria-invalid', 'true'); ok = false; } else $('szw-' + id).removeAttribute('aria-invalid');
    });
    return ok;
  }

  function headers(extra){ var h = {apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json'}; for(var k in extra || {}) h[k] = extra[k]; return h; }
  function makeId(){
    try { return crypto.randomUUID(); }
    catch(e){ return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){ var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8); return v.toString(16); }); }
  }
  // utm_content only exists once the dashboard's supabase-setup.sql has run; on a 400, save again without it.
  function step1(d, noContent){
    var vid = null; try { vid = localStorage.getItem('stz_vid'); } catch(e){}
    var body = {id: d.id, name: d.name, mobile: d.mobile, email: d.email,
      utm_source: utm.utm_source || null, utm_medium: utm.utm_medium || null, utm_campaign: utm.utm_campaign || null, visitor_id: vid};
    if(!noContent) body.utm_content = utm.utm_content || null;
    return fetch(SUPA_URL + '/rest/v1/waitlist', {method: 'POST', headers: headers({Prefer: 'return=minimal'}), body: JSON.stringify(body)})
      .then(function(r){
        if(r.status === 400 && !noContent) return step1(d, true);
        if(r.ok) return {ok: true};
        if(r.status === 409) return {ok: true, dup: true};   // already on the list
        return {ok: false};
      }).catch(function(){ return {ok: false}; });
  }
  function step2(d){
    return fetch(SUPA_URL + '/rest/v1/rpc/complete_waitlist_profile', {method: 'POST', headers: headers(),
      body: JSON.stringify({row_id: d.id, p_city: d.city, p_age: d.age, p_interests: d.interests, p_experience: d.experience, p_note: d.note})
    }).catch(function(){});
  }

  function submit(ev){
    ev.preventDefault();
    var err = root.querySelector('.szw-err');
    if(stage === 1){
      if(!validate()){ var bad = root.querySelector('.szw-f.bad input'); if(bad) bad.focus(); return; }
      err.classList.remove('on');
      var b = $('szw1').querySelector('.szw-go'), lbl = b.innerHTML;
      b.disabled = true; b.textContent = 'Saving…';
      entryId = makeId();
      step1({id: entryId, name: $('szw-name').value.trim(), mobile: $('szw-mobile').value.trim(), email: $('szw-email').value.trim()}).then(function(res){
        b.disabled = false; b.innerHTML = lbl;
        if(res.ok){
          track('signup', utm.utm_content);
          stage = 2; $('szw1').hidden = true; $('szw2').hidden = false; root.classList.add('s2');
          root.scrollTop = 0; try { $('szw-city').focus({preventScroll: true}); } catch(e){}
        } else { err.textContent = 'Couldn’t save just now. Please check your connection and try again.'; err.classList.add('on'); }
      });
    } else {
      var b2 = $('szw2').querySelector('.szw-go'); b2.disabled = true;
      try { step2({id: entryId, city: $('szw-city').value.trim(), age: vals('szwAge')[0] || '', interests: vals('szwInt'), experience: vals('szwExp')[0] || '', note: $('szw-wish').value.trim()}); } catch(e){}
      track('signup_profile', utm.utm_content);
      setTimeout(function(){ done = true; $('szwForm').hidden = true; $('szwDone').hidden = false; root.scrollTop = 0; try { $('szwDone').focus(); } catch(e){} }, 300);
    }
  }

  function open(which){
    build();
    cta = which || 'cta';
    if(stage === 1) utm = tags(cta);   // the button that opened the form gets the credit
    lastFocus = document.activeElement;
    root.classList.add('on');
    track('signup_form_open', utm.utm_content);
    setTimeout(function(){
      try { (done ? $('szwDone') : stage === 1 ? $('szw-name') : $('szw-city')).focus({preventScroll: true}); } catch(e){}
    }, 60);
  }
  function close(){
    if(!root || !root.classList.contains('on')) return;
    root.classList.remove('on');
    if(location.hash === '#join') try { history.replaceState(null, '', location.pathname + location.search); } catch(e){}
    try { lastFocus && lastFocus.focus({preventScroll: true}); } catch(e){}
  }

  // capture phase, so page scripts that handle the same link (the main site's nav scroll) don't also run
  window.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('[data-waitlist]');
    if(!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation();
    open(a.getAttribute('data-waitlist'));
  }, true);
  window.addEventListener('hashchange', function(){ if(location.hash === '#join') open('link'); });
  function boot(){
    var as = document.querySelectorAll('a[data-waitlist]');
    for(var i = 0; i < as.length; i++){ as[i].setAttribute('href', '#join'); as[i].setAttribute('aria-haspopup', 'dialog'); }
    if(location.hash === '#join') open('link');
  }
  window.SZWaitlist = {open: open, close: close, tags: tags};
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
