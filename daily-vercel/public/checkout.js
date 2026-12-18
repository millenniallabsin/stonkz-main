/* Stonkzz Daily checkout (Razorpay).
   Flow: plan button → details sheet → POST /api/checkout/create → Razorpay Checkout
   → POST /api/checkout/verify (server checks the signature and the payment)
   → subscriber channel link. The amount and the link come only from the server. */
(function () {
  "use strict";
  var cfg = null, cfgP = null, sdkP = null, plan = null, busy = false, lastFocus = null;

  function api(path, body) {
    return fetch(path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {})
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { d._status = r.status; return d; }); });
  }
  function loadConfig() {
    if (!cfgP) cfgP = api("/api/config").then(function (d) { cfg = d; applyModeCopy(); return d; }).catch(function () { cfgP = null; return null; });
    return cfgP;
  }
  function loadSdk() {
    if (window.Razorpay) return Promise.resolve();
    if (!sdkP) sdkP = new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.async = true;
      s.onload = ok; s.onerror = function () { sdkP = null; no(new Error("sdk")); };
      document.head.appendChild(s);
    });
    return sdkP;
  }
  var rupee = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };
  var fmtDate = function (ms) {
    return new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  };

  /* ---------- the sheet ---------- */
  var el = document.createElement("div");
  el.id = "sd-co";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-labelledby", "sd-co-h");
  el.innerHTML =
    '<div class="co-dim" data-close></div>' +
    '<div class="co-card">' +
      '<button class="co-x" type="button" aria-label="Close" data-close>&times;</button>' +
      '<form class="co-form" novalidate>' +
        '<h2 id="sd-co-h"></h2>' +
        '<p class="co-price"></p>' +
        '<label class="co-f"><span>Your name</span><span class="co-in"><input type="text" name="name" autocomplete="name" required maxlength="80"></span></label>' +
        '<label class="co-f"><span>Email</span><span class="co-in"><input type="email" name="email" autocomplete="email" inputmode="email" required maxlength="120"></span></label>' +
        '<label class="co-f"><span>Mobile number</span><span class="co-in"><i>+91</i><input type="tel" name="phone" autocomplete="tel-national" inputmode="numeric" required maxlength="14" placeholder="10-digit number"></span></label>' +
        '<label class="co-agree"><input type="checkbox" name="agree" required><span>I agree to the <a href="/legal/terms-conditions/" target="_blank" rel="noopener">Terms</a> and <a href="/legal/refund-policy/" target="_blank" rel="noopener">Refund Policy</a>.</span></label>' +
        '<p class="co-err" role="alert"></p>' +
        '<button class="co-btn" type="submit"></button>' +
        '<p class="co-small">Secure payment by Razorpay. UPI, cards and netbanking.</p>' +
      '</form>' +
      '<div class="co-wait" hidden><div class="co-spin" aria-hidden="true"></div><p></p></div>' +
      '<div class="co-done" hidden>' +
        '<div class="co-tick" aria-hidden="true">&#10003;</div>' +
        '<h2>You\'re in.</h2>' +
        '<p class="co-done-t"></p>' +
        '<a class="co-btn co-join" target="_blank" rel="noopener">Join the subscriber channel <span class="arw" aria-hidden="true">→</span></a>' +
        '<p class="co-small co-done-s"></p>' +
      '</div>' +
    '</div>';
  document.body.appendChild(el);

  var form = el.querySelector(".co-form"), wait = el.querySelector(".co-wait"), done = el.querySelector(".co-done");
  function fld(n) { return form.elements.namedItem(n); }
  var errEl = el.querySelector(".co-err"), payBtn = el.querySelector(".co-form .co-btn");

  function view(which, msg) {
    form.hidden = which !== "form"; wait.hidden = which !== "wait"; done.hidden = which !== "done";
    if (which === "wait") wait.querySelector("p").textContent = msg || "";
  }
  function error(msg, field) {
    errEl.textContent = msg || "";
    el.querySelectorAll(".co-in").forEach(function (b) { b.classList.remove("bad"); });
    if (field && fld(field)) { fld(field).closest(".co-in").classList.add("bad"); fld(field).focus(); }
  }
  function track(ev, label) { try { if (window.stzTrack) window.stzTrack(ev, label); } catch (e) {} }
  function open(planId) {
    track("checkout_open", planId);
    var p = cfg && cfg.plans && cfg.plans.filter(function (x) { return x.id === planId; })[0];
    if (!p) return;
    plan = p;
    var subMode = cfg.mode === "subscription";
    el.querySelector("#sd-co-h").textContent = p.label + " plan";
    el.querySelector(".co-price").innerHTML = "<b>" + rupee(p.rupees) + "</b> " +
      (subMode ? (p.months === 12 ? "a year, renews yearly. Cancel any time." : "a month, renews monthly. Cancel any time.")
               : (p.months === 12 ? "for 12 months. Nothing renews on its own." : "for one month. Nothing renews on its own."));
    payBtn.innerHTML = "Pay " + rupee(p.rupees) + ' <span class="arw" aria-hidden="true">→</span>';
    error(""); view("form");
    lastFocus = document.activeElement;
    el.classList.add("open");
    requestAnimationFrame(function () { el.classList.add("show"); (fld('name').value ? payBtn : fld('name')).focus({ preventScroll: true }); });
    loadSdk().catch(function () {});
  }
  function close() {
    if (busy) return;
    el.classList.remove("show");
    setTimeout(function () { el.classList.remove("open"); }, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  el.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) close(); });
  form.addEventListener("input", function (e) {
    var box = e.target.closest(".co-in");
    if (box && box.classList.contains("bad")) { box.classList.remove("bad"); errEl.textContent = ""; }
    if (e.target.name === "agree" && errEl.textContent.indexOf("agree") > -1) errEl.textContent = "";
  });
  document.addEventListener("keydown", function (e) {
    if (!el.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "Tab") { /* keep focus inside the sheet */
      var f = [].filter.call(el.querySelectorAll("button,input,a[href]"), function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  /* the page behind must not scroll while the sheet is open (without touching the page's own layout) */
  ["wheel", "touchmove"].forEach(function (t) {
    el.addEventListener(t, function (e) { if (!e.target.closest(".co-card")) e.preventDefault(); }, { passive: false });
  });

  /* ---------- pay ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    var data = { plan: plan.id, name: fld('name').value, email: fld('email').value, phone: fld('phone').value, source: (window.stzSource && window.stzSource()) || {} };
    if (data.name.trim().length < 2) return error("Please enter your name.", "name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) return error("Please enter a valid email.", "email");
    var digits = data.phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(digits)) return error("Please enter a 10-digit Indian mobile number.", "phone");
    if (!fld('agree').checked) return error("Please agree to the Terms and Refund Policy.");
    error(""); busy = true; payBtn.disabled = true; view("wait", "Opening secure payment…");

    Promise.all([api("/api/checkout/create", data), loadSdk()]).then(function (r) {
      var o = r[0];
      if (!o.ok) throw { msg: o.error, field: o.field };
      var opts = {
        key: o.keyId,
        name: cfg.brand || "Stonkzz Daily",
        description: o.plan + " plan",
        image: location.origin + "/shared/logo.png",
        prefill: { name: o.prefill.name, email: o.prefill.email, contact: "+91" + o.prefill.phone },
        notes: { plan: plan.id },
        theme: { color: "#25E065", backdrop_color: "#070708" },
        handler: function (resp) { verify(resp, 0); },
        modal: {
          ondismiss: function () { busy = false; payBtn.disabled = false; view("form"); error("Payment cancelled. You have not been charged."); },
          confirm_close: true,
        },
      };
      if (o.mode === "subscription") opts.subscription_id = o.subscriptionId;
      else { opts.order_id = o.orderId; opts.amount = o.amount; opts.currency = o.currency; }
      var rzp = new window.Razorpay(opts);
      rzp.on("payment.failed", function (f) {
        error((f && f.error && f.error.description ? f.error.description + " " : "") + "You can try again.");
      });
      track("pay_start", plan.id);
      view("wait", "Complete the payment in the Razorpay window.");
      rzp.open();
    }).catch(function (err) {
      busy = false; payBtn.disabled = false; view("form");
      if (err && err.msg) error(err.msg, err.field);
      else error("We couldn't open the payment window. Check your connection and try again.");
    });
  });

  function verify(resp, tries) {
    view("wait", "Confirming your payment…");
    api("/api/checkout/verify", resp).then(function (d) {
      if (d.ok) return success(d);
      if (d.pending && tries < 6) return setTimeout(function () { verify(resp, tries + 1); }, 2500);
      throw d;
    }).catch(function (d) {
      busy = false;
      view("done");
      el.querySelector(".co-done h2").textContent = "Payment received.";
      el.querySelector(".co-done-t").innerHTML = "We're still confirming it with the bank. Your channel link will reach <b></b> within a few minutes. If it doesn't, write to us with this reference and we'll sort it out.";
      el.querySelector(".co-done-t b").textContent = fld('email').value.trim();
      el.querySelector(".co-join").hidden = true;
      el.querySelector(".co-done-s").textContent = "Reference: " + (resp.razorpay_payment_id || "") + " · " + ((cfg && cfg.supportEmail) || "");
    });
  }
  function success(d) {
    busy = false;
    track("paid", d.plan);
    try { localStorage.setItem("sd-access", JSON.stringify({ plan: d.plan, until: d.accessEndsAt, ref: d.paymentId })); } catch (e) {}
    view("done");
    el.querySelector(".co-done h2").textContent = "You're in.";
    var t = el.querySelector(".co-done-t");
    t.innerHTML = d.kind === "subscription"
      ? "Your <b></b> plan is active. The report arrives in the subscriber channel by 8:00 AM IST on every trading day."
      : "Your <b></b> plan runs until <b></b>. The report arrives in the subscriber channel by 8:00 AM IST on every trading day.";
    var bs = t.querySelectorAll("b"); bs[0].textContent = d.plan; if (bs[1]) bs[1].textContent = fmtDate(d.accessEndsAt);
    var j = el.querySelector(".co-join"); j.hidden = false; j.href = d.joinLink;
    el.querySelector(".co-done-s").textContent = d.emailed
      ? "We've also emailed this link to you."
      : "Keep this link handy. Lost it? Write to " + ((cfg && cfg.supportEmail) || "us") + " with reference " + d.paymentId + ".";
    j.focus({ preventScroll: true });
  }

  /* In auto-renew mode, the lines below the paper that promise "no auto-renewal" are switched.
     (The same line printed on the paper itself is baked into the hero art; see README.) */
  function applyModeCopy() {
    if (!cfg || cfg.mode !== "subscription") return;
    var swaps = [
      ["Pay once for the period you choose. Nothing renews on its own, and we remind you before your plan ends.",
       "Your plan renews automatically through UPI AutoPay or card. We remind you before every renewal, and you can cancel any time."],
      ["No auto-renewal", "Cancel any time"],
      ["No. You pay once for the period you choose. We send you a reminder before your plan ends, and you can renew in a couple of taps if you want to continue.",
       "Yes. Your plan renews through the UPI AutoPay or card mandate you approve at checkout. We remind you at least 24 hours before each renewal, and you can cancel from your UPI app or by writing to us."],
      ["Your access to the subscriber channel ends on the last day of your plan. Renew any time and you're back in straight away.",
       "If you cancel, you keep access until the end of the period you've paid for. Subscribe again any time and you're back in straight away."],
    ];
    var w = document.createTreeWalker(document.getElementById("below") || document.body, NodeFilter.SHOW_TEXT);
    var n; while ((n = w.nextNode())) {
      for (var i = 0; i < swaps.length; i++) if (n.nodeValue.trim() === swaps[i][0]) n.nodeValue = n.nodeValue.replace(swaps[i][0], swaps[i][1]);
    }
  }

  window.StonkzzCheckout = {
    open: function (planId) {
      return loadConfig().then(function (c) {
        if (!c) return "offline";
        if (!c.ready) return "not-ready";
        open(planId);
        return "open";
      });
    },
  };
  loadConfig();
})();
