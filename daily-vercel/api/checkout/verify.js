// POST /api/checkout/verify
// { razorpay_payment_id, razorpay_signature, razorpay_order_id | razorpay_subscription_id }
// Called by the browser right after Razorpay Checkout succeeds. Checks the
// signature with the secret key, confirms the payment with Razorpay, and only
// then returns the subscriber channel link. The webhook does the same work in
// the background, so access is granted even if the buyer closes the tab.
import { config } from "../../lib/env.js";
import { verifyCheckoutSignature, fetchOrder, fetchPayment, capturePayment, fetchSubscription } from "../../lib/razorpay.js";
import { grantOrder, grantSubscription } from "../../lib/access.js";
import { json, fail, readJson } from "../../lib/http.js";

function result(rec) {
  return json({
    ok: true,
    joinLink: config.joinLink(),
    plan: rec.planLabel,
    kind: rec.kind,
    accessEndsAt: rec.accessEndsAt,
    paymentId: rec.paymentId,
    emailed: Boolean(rec.emailed),
  });
}

export async function POST(request) {
  const b = await readJson(request);
  const paymentId = String(b?.razorpay_payment_id || "");
  const orderId = String(b?.razorpay_order_id || "");
  const subscriptionId = String(b?.razorpay_subscription_id || "");
  const signature = String(b?.razorpay_signature || "");
  if (!paymentId || !signature || !(orderId || subscriptionId)) return fail(400, "Missing payment details.");

  if (!verifyCheckoutSignature({ orderId, subscriptionId, paymentId, signature })) {
    console.warn("[checkout/verify] bad signature", { orderId, subscriptionId, paymentId });
    return fail(400, "We couldn't verify this payment.");
  }

  try {
    let payment = await fetchPayment(paymentId);

    if (subscriptionId) {
      const sub = await fetchSubscription(subscriptionId);
      if (payment.status !== "captured" && sub.status !== "active") {
        return json({ ok: false, pending: true, error: "Payment received. Confirming with the bank…" }, 202);
      }
      return result(await grantSubscription(sub, payment));
    }

    const order = await fetchOrder(orderId);
    if (payment.order_id !== order.id) return fail(400, "We couldn't verify this payment.");
    // If auto-capture is off in Razorpay settings, capture here so the money is actually collected.
    if (payment.status === "authorized") payment = await capturePayment(payment.id, payment.amount, payment.currency);
    if (payment.status !== "captured") {
      return json({ ok: false, pending: true, error: "Payment received. Confirming with the bank…" }, 202);
    }
    return result(await grantOrder(order, payment));
  } catch (err) {
    console.error("[checkout/verify]", err);
    return json({ ok: false, pending: true, error: "Payment received. Confirming with Razorpay…" }, 202);
  }
}
