/* Main page: the combo and the two programmes, with buy buttons. Loads after js/offer.js, which owns every price, date and link.
   Prices in the HTML are the offer prices; from the deadline on, this file writes the regular ones. */
(function(){
  'use strict';
  var D = window.szOffer && window.szOffer.data; if(!D) return;
  var P = D.pages, pf = P['personal-finance'], sm = P['stock-market'], items = {both: D.both, 'personal-finance': pf, 'stock-market': sm};
  function rs(n){ return '\u20b9' + n.toLocaleString('en-IN'); }
  function each(sel, fn){ Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  var was = null;
  function paint(){
    var on = window.szOffer.live(); if(on === was) return; was = on;
    var k = on ? 'now' : 'was', apart = pf[k] + sm[k];
    each('[data-hm-now]', function(el){ el.textContent = rs(items[el.getAttribute('data-hm-now')][k]); });
    each('[data-hm-was]', function(el){ el.textContent = rs(items[el.getAttribute('data-hm-was')].was); });
    each('[data-hm-apart]', function(el){ el.textContent = rs(apart); });
    each('[data-hm-save]', function(el){ el.textContent = rs(apart - D.both[k]); });
    each('[data-hm-buy]', function(a){ var o = items[a.getAttribute('data-hm-buy')]; a.href = (on ? o.url : o.regularUrl) || '#courses'; });
    if(!on) each('[data-of-only]', function(el){ el.parentNode.removeChild(el); });
  }
  each('[data-hm-buy]', function(a){
    a.addEventListener('click', function(e){
      paint(); // the deadline may have just passed
      var key = a.getAttribute('data-hm-buy'), o = items[key], on = window.szOffer.live();
      if(!(on ? o.url : o.regularUrl)){ // no payment link yet
        e.preventDefault();
        var m = a.closest('[data-hm-box]').querySelector('.hm-msg'), mail = window.SZ.supportEmail;
        m.innerHTML = 'Checkout opens soon. For anything now, write to <a href="mailto:' + mail + '">' + mail + '</a>.';
        return;
      }
      var p = {content_name: key === 'both' ? 'Both together' : o.name, currency: 'INR', value: o[on ? 'now' : 'was']};
      try{ if(window.fbq) fbq('track', 'InitiateCheckout', p); if(window.gtag) gtag('event', 'InitiateCheckout', p); }catch(err){}
    });
  });
  paint(); setInterval(paint, 1000);
})();
