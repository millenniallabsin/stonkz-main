// Turns a verified Razorpay payment into subscriber access, and takes it away
// on refund or cancellation. Called from both the browser confirm step and the
// webhook, so every function here is safe to run twice for the same payment.
import { getPlan, accessEnd } from "./plans.js";
import { getRecord, saveRecord, linkPayment, recordForPayment } from "./store.js";
import { welcomeEmail, teamEmail } from "./notify.js";

function customer(notes = {}) {
  return { name: notes.name || "", email: notes.email || "", phone: notes.phone || "" };
}

async function activate(rec, isNew) {
  await saveRecord(rec);
  await linkPayment(rec.paymentId, rec.id);
  if (isNew) {
    rec.emailed = await welcomeEmail(rec);
    await teamEmail(`New ${rec.planLabel} subscriber`, rec);
  }
  return rec;
}

// One-time payment for an order. `payment` must be captured and belong to `order`.
export async function grantOrder(order, payment) {
  if (payment.order_id !== order.id) throw new Error("Payment does not belong to this order");
  if (payment.status !== "captured") throw new Error(`Payment is ${payment.status}, not captured`);
  if (Number(payment.amount) !== Number(order.amount)) throw new Error("Paid amount does not match the order");

  const plan = getPlan(order.notes?.plan);
  if (!plan) throw new Error("Order has no valid plan");

  const existing = await getRecord(order.id);
  if (existing && existing.paymentId === payment.id && existing.status !== "created") return existing;

  const paidAt = (payment.created_at || Math.floor(Date.now() / 1000)) * 1000;
  const rec = {
    ...(existing || {}),
    id: order.id,
    kind: "onetime",
    plan: plan.id,
    planLabel: plan.label,
    ...customer(order.notes),
    amountPaise: payment.amount,
    currency: payment.currency,
    paymentId: payment.id,
    method: payment.method,
    status: "active",
    paidAt,
    accessEndsAt: accessEnd(paidAt, plan.months),
    createdAt: existing?.createdAt || (order.created_at || 0) * 1000,
  };
  return activate(rec, !existing || existing.status === "created");
}

// Subscription: called on the first payment and on every renewal charge.
export async function grantSubscription(sub, payment) {
  const plan = getPlan(sub.notes?.plan);
  if (!plan) throw new Error("Subscription has no valid plan");
  const existing = await getRecord(sub.id);
  const paidAt = (payment?.created_at || Math.floor(Date.now() / 1000)) * 1000;
  const end = sub.current_end ? sub.current_end * 1000 : accessEnd(paidAt, plan.months);
  if (existing && existing.status === "active" && existing.accessEndsAt >= end && (!payment || existing.paymentId === payment.id)) return existing;

  const rec = {
    ...(existing || {}),
    id: sub.id,
    kind: "subscription",
    plan: plan.id,
    planLabel: plan.label,
    ...customer(sub.notes),
    amountPaise: payment?.amount ?? existing?.amountPaise,
    paymentId: payment?.id || existing?.paymentId || "",
    method: payment?.method || existing?.method || "",
    status: "active",
    paidAt: existing?.paidAt || paidAt,
    lastChargedAt: paidAt,
    accessEndsAt: end,
    createdAt: existing?.createdAt || (sub.created_at || 0) * 1000,
  };
  return activate(rec, !existing || existing.status === "created");
}

// Refund or chargeback: access stops now.
// Subscription cancelled: access continues until the paid period ends, then simply expires.
export async function revoke(recId, reason, { atPeriodEnd = false } = {}) {
  const rec = await getRecord(recId);
  if (!rec) {
    console.log("[subscriber] revoke for unknown record", recId, reason);
    return null;
  }
  if (rec.status === "revoked" || (atPeriodEnd && rec.cancelled)) return rec;
  const next = atPeriodEnd
    ? { ...rec, cancelled: true, cancelledAt: Date.now() }
    : { ...rec, status: "revoked", revokedAt: Date.now(), revokeReason: reason, accessEndsAt: Date.now() };
  await saveRecord(next);
  await teamEmail(atPeriodEnd ? "Subscription cancelled (access runs to period end)" : `Access removed (${reason})`, next);
  return next;
}

export async function revokeByPayment(paymentId, reason) {
  const id = await recordForPayment(paymentId);
  if (!id) {
    console.log("[subscriber] refund for unknown payment", paymentId);
    return null;
  }
  return revoke(id, reason);
}

export async function saveCreated(rec) {
  return saveRecord({ ...rec, status: "created" });
}
