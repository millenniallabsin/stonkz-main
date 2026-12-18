/* Stonkzz Daily: checkout events for the traffic dashboard.
   Only watches the checkout window (#sd-co) that checkout.js draws; it never
   touches checkout.js, Razorpay or the payment itself.
   checkout_open = the plan window opened, paid = the "You're in." screen showed. */
(function () {
  'use strict';
  function track(ev, label) { try { if (window.stzTrack) window.stzTrack(ev, label); } catch (e) {} }
  function watch(el) {
    var wasOpen = false, paidLogged = false;
    new MutationObserver(function () {
      var isOpen = el.classList.contains('open');
      var plan = ((el.querySelector('#sd-co-h') || {}).textContent || '').replace(/ plan$/i, '');
      if (isOpen && !wasOpen) { paidLogged = false; track('checkout_open', plan); }
      wasOpen = isOpen;
      var done = el.querySelector('.co-done'), h = done && done.querySelector('h2');
      if (done && !done.hidden && h && /you're in/i.test(h.textContent) && !paidLogged) { paidLogged = true; track('paid', plan); }
    }).observe(el, { attributes: true, subtree: true, attributeFilter: ['class', 'hidden'] });
  }
  function find() {
    var el = document.getElementById('sd-co');
    if (el) return watch(el);
    if (document.readyState !== 'complete') setTimeout(find, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', find); else find();
})();
