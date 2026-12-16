// POST /api/webhooks/razorpay — set this URL in Razorpay → Webhooks.
// Verifies X-Razorpay-Signature against the raw body, then grants or removes
// access. Razorpay retries on any non-2xx reply, and every handler here is
// safe to run more than once.
import { verifyWebhookSignature, fetchOrder, fetchSubscription } from "../../lib/razorpay.js";
import { grantOrder, grantSubscription, revoke, revokeByPayment } from "../../lib/access.js";
import { json } from "../../lib/http.js";

export async function POST(request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  if (!verifyWebhookSignature(raw, signature)) {
    console.warn("[webhook] bad or missing signature");
    return json({ ok: false }, 401);
  }

  let evt;
  try {
    evt = JSON.parse(raw);
  } catch {
    return json({ ok: false }, 400);
  }
  const p = evt.payload || {};
  const payment = p.payment?.entity;
  console.log("[webhook]", evt.event, request.headers.get("x-razorpay-event-id") || "");

  try {
    switch (evt.event) {
      // One-time plans
      case "payment.captured":
      case "order.paid": {
        if (!payment?.order_id) break;
        const order = p.order?.entity || (await fetchOrder(payment.order_id));
        // Subscription charges also create orders; those are handled below.
        if (!order.notes?.plan || payment.subscription_id || payment.invoice_id) break;
        await grantOrder(order, payment);
        break;
      }

      // Auto-renew plans
      case "subscription.activated":
      case "subscription.charged": {
        const sub = p.subscription?.entity;
        if (sub) await grantSubscription(sub.notes?.plan ? sub : await fetchSubscription(sub.id), payment);
        break;
      }
      case "subscription.cancelled":
      case "subscription.completed": {
        const sub = p.subscription?.entity;
        if (sub) await revoke(sub.id, evt.event, { atPeriodEnd: true });
        break;
      }
      case "subscription.halted": {
        // Renewal kept failing; Razorpay stopped retrying.
        const sub = p.subscription?.entity;
        if (sub) await revoke(sub.id, "renewal failed");
        break;
      }

      // Refunds and disputes remove access straight away
      case "refund.processed": {
        const refund = p.refund?.entity;
        if (refund?.payment_id) await revokeByPayment(refund.payment_id, "refunded");
        break;
      }
      case "payment.dispute.created": {
        const dispute = p.dispute?.entity;
        if (dispute?.payment_id) await revokeByPayment(dispute.payment_id, "dispute opened");
        break;
      }
      default:
        break; // other events are acknowledged and ignored
    }
  } catch (err) {
    console.error("[webhook]", evt.event, err);
    return json({ ok: false }, 500); // Razorpay will retry
  }
  return json({ ok: true });
}
