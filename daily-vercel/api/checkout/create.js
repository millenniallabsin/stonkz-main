// POST /api/checkout/create  { plan, name, email, phone }
// Creates a Razorpay order (one-time) or subscription (auto-renew) on the
// server, with the price taken from env, never from the browser.
import { config, checkoutReady } from "../../lib/env.js";
import { getPlan, paise } from "../../lib/plans.js";
import { createOrder, createSubscription } from "../../lib/razorpay.js";
import { saveCreated } from "../../lib/access.js";
import { json, fail, readJson } from "../../lib/http.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(body) {
  const name = String(body?.name || "").trim().replace(/\s+/g, " ").slice(0, 80);
  const email = String(body?.email || "").trim().toLowerCase().slice(0, 120);
  let phone = String(body?.phone || "").replace(/[^\d]/g, "");
  if (phone.length === 12 && phone.startsWith("91")) phone = phone.slice(2);
  if (phone.length === 11 && phone.startsWith("0")) phone = phone.slice(1);
  return { name, email, phone };
}

// Where the buyer came from (UTM tags or referring site, from stz-track.js),
// saved in the Razorpay notes so payments can be counted per video / post.
function source(body) {
  const out = {};
  const s = body && typeof body.source === "object" && body.source ? body.source : {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) {
    const v = String(s[k] || "").trim().toLowerCase().replace(/[^\w .:@/-]/g, "").slice(0, 80);
    if (v) out[k] = v;
  }
  return out;
}

export async function POST(request) {
  const missing = checkoutReady();
  if (missing.length) return fail(503, "Checkout is not set up yet.", { missing });

  const body = await readJson(request);
  const plan = getPlan(body?.plan);
  if (!plan) return fail(400, "Please choose a plan.");
  const c = clean(body);
  if (c.name.length < 2) return fail(400, "Please enter your name.", { field: "name" });
  if (!EMAIL.test(c.email)) return fail(400, "Please enter a valid email.", { field: "email" });
  if (!/^[6-9]\d{9}$/.test(c.phone)) return fail(400, "Please enter a 10-digit Indian mobile number.", { field: "phone" });

  const notes = { plan: plan.id, name: c.name, email: c.email, phone: c.phone, product: config.brandName(), ...source(body) };

  try {
    if (config.billingMode() === "subscription") {
      const sub = await createSubscription({
        plan_id: plan.razorpayPlanId,
        // How many renewals the mandate allows: 10 years either way.
        total_count: plan.months === 12 ? 10 : 120,
        quantity: 1,
        customer_notify: 1,
        notes,
      });
      await saveCreated({ id: sub.id, kind: "subscription", plan: plan.id, planLabel: plan.label, ...c, createdAt: Date.now() });
      return json({ ok: true, mode: "subscription", subscriptionId: sub.id, keyId: config.keyId(), plan: plan.label, prefill: c });
    }

    const order = await createOrder({
      amount: paise(plan.rupees),
      currency: "INR",
      receipt: `sd_${plan.id}_${Date.now().toString(36)}`,
      notes,
    });
    await saveCreated({ id: order.id, kind: "onetime", plan: plan.id, planLabel: plan.label, ...c, amountPaise: order.amount, createdAt: Date.now() });
    return json({
      ok: true,
      mode: "onetime",
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: config.keyId(),
      plan: plan.label,
      prefill: c,
    });
  } catch (err) {
    console.error("[checkout/create]", err);
    return fail(502, "We couldn't start the payment. Please try again in a minute.");
  }
}
