/* Pre-launch offer for the Personal Finance and Stock Market pages (26 Dec, user).
   Edit prices, dates and payment links here; both pages read this file.
   - Until `ends` the pages show the offer price, the countdown, the three extras and the "one or both" pop-up.
   - After `ends` the pages and the pop-up switch themselves to the regular (`was`) prices, without the countdown,
     extras or pre-launch wording, and the offer payment links are no longer used.
     Put the three regular payment links in `regularUrl` before then; while one is empty, its button says checkout opens soon. */
(function(){
  'use strict';
  var OFFER = {
    ends: '2027-01-15T00:00:00+05:30', // midnight at the end of Jan 14, India time
    both: {now: 5000, was: 6000, url: 'https://rzp.io/rzp/stonkzzschoolcombo', regularUrl: ''},
    pages: {
      'personal-finance': {
        name: 'Personal Finance Mastery', short: 'Personal Finance', lessons: 62, now: 2500, was: 3000, compare: 5475,
        url: 'https://rzp.io/rzp/personalfinancemasteryoffer', regularUrl: '', href: '../personal-finance/'
      },
      'stock-market': {
        name: 'A to Z of the Stock Market', short: 'Stock Market', lessons: 79, now: 7000, was: 8000, compare: 13000,
        url: 'https://rzp.io/rzp/atozofstockmarketoffer', regularUrl: '', href: '../stock-market/'
      }
    }
  };
  var key = document.body.classList.contains('stock-market') ? 'stock-market' : 'personal-finance';
  var me = OFFER.pages[key], other = OFFER.pages[key === 'stock-market' ? 'personal-finance' : 'stock-market'];
  var end = Date.parse(OFFER.ends), timer = 0;
  function rs(n){ return '\u20b9' + n.toLocaleString('en-IN'); }
  function each(sel, fn){ Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function live(){ return Date.now() < end; }

  function clock(cls){
    return '<div class="of-clock ' + (cls || '') + '"><p>Offer ends <span>Jan 14,</span> midnight!</p><div class="of-t" aria-hidden="true">' +
      ['days', 'hours', 'mins', 'secs'].map(function(u){ return '<span><b data-of-t="' + u + '">00</b>' + u + '</span>'; }).join('') + '</div></div>';
  }
  function tick(){
    var s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    var v = {days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, mins: Math.floor(s / 60) % 60, secs: s % 60};
    each('[data-of-t]', function(el){ var t = ('0' + v[el.getAttribute('data-of-t')]).slice(-2); if(el.textContent !== t) el.textContent = t; });
    if(!live()) finish();
  }
  function finish(){
    clearInterval(timer);
    each('[data-of-only]', function(el){ el.parentNode.removeChild(el); });
    each('[data-of="now"]', function(el){ el.textContent = rs(me.was); });
    each('[data-of="day"]', function(el){ el.textContent = rs(Math.round(me.was / 365)) + ' a day'; });
    each('[data-of="bar"]', function(el){ el.style.setProperty('--w', (me.was / me.compare * 100).toFixed(1) + '%'); });
    each('[data-of="faq"]', function(el){ el.textContent = 'It\u2019s ' + rs(me.was) + ' once, with GST included.'; });
    window.SZ.price = rs(me.was); window.SZ.checkoutUrl = me.regularUrl;
    var x = document.querySelector('.modal-box.offer .modal-x'); if(x) x.click();
  }

  function html(){
    var on = live(), price = on ? 'now' : 'was';
    function prices(o){ return '<p class="of-p">' + (on ? '<s>' + rs(o.was) + '</s> ' : '') + '<b>' + rs(o[price]) + '</b></p>'; }
    function buy(o, kind, cls, label, name){
      var url = on ? o.url : o.regularUrl, rest = ' class="btn ' + cls + '" data-pay="' + kind + '" data-track="' + name + key + '">' + label;
      return url ? '<a href="' + url + '"' + rest + '</a>' : '<button type="button"' + rest + '</button>';
    }
    return '<h3>Buy ' + me.short + ' alone, or pair it with ' + other.short + '?</h3>' + (on ? clock('sm') : '') +
      '<div class="of-two">' +
        '<div class="of-opt"><h4>' + me.name + '</h4>' + prices(me) +
          '<p class="of-d">' + me.lessons + ' lessons, yours for a lifetime.</p>' +
          buy(me, 'alone', 'btn-white', 'Buy this alone', 'buy_alone_') + '</div>' +
        '<div class="of-opt best"><span class="of-tag">Great deal</span><h4>' + me.short + ' + ' + other.short + '</h4>' + prices(OFFER.both) +
          '<p class="of-d">All ' + (me.lessons + other.lessons) + ' lessons. One by one, they cost ' + rs(me[price] + other[price]) + '.</p>' +
          buy(OFFER.both, 'both', 'btn-green', 'Get both', 'buy_both_from_') + '</div>' +
      '</div>' +
      '<p class="of-msg" role="status"></p>' +
      '<a class="of-view" href="' + other.href + '" data-track="view_other_from_' + key + '">View ' + other.name + ' first <span aria-hidden="true">\u2192</span></a>';
  }
  /* wires the pop-up once the page has put html() in its dialog */
  function bind(box, track){
    box.classList.add('offer'); if(live()) tick();
    Array.prototype.forEach.call(box.querySelectorAll('[data-pay]'), function(b){
      b.addEventListener('click', function(){
        var both = b.getAttribute('data-pay') === 'both';
        if(b.tagName === 'BUTTON'){ // no payment link yet
          box.querySelector('.of-msg').innerHTML = 'Checkout opens soon. For anything now, write to <a href="mailto:' + window.SZ.supportEmail + '">' + window.SZ.supportEmail + '</a>.';
          box.querySelector('.of-msg').scrollIntoView({block: 'nearest'});
          return;
        }
        track('InitiateCheckout', {content_name: both ? 'Both together' : me.name, currency: 'INR', value: (both ? OFFER.both : me)[live() ? 'now' : 'was']});
      });
    });
  }

  window.szOffer = {data: OFFER, live: live, html: html, bind: bind};
  each('[data-of-clock]', function(el){ el.innerHTML = clock(); });
  tick();
  if(live()) timer = setInterval(tick, 1000);
})();
