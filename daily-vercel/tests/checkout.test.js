// Offline tests for the payment flow. Razorpay and Redis are faked, so no keys
// or network are needed:  npm test
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";

process.env.RAZORPAY_KEY_ID = "rzp_test_dummy";
process.env.RAZORPAY_KEY_SECRET = "test_secret";
process.env.RAZORPAY_WEBHOOK_SECRET = "hook_secret";
process.env.SUBSCRIBER_JOIN_LINK = "https://t.me/+example";
process.env.KV_REST_API_URL = "https://redis.test";
process.env.KV_REST_API_TOKEN = "t";
process.env.ADMIN_TOKEN = "admin123";

const { POST: create } = await import("../api/checkout/create.js");
const { POST: verify } = await import("../api/checkout/verify.js");
const { POST: webhook } = await import("../api/webhooks/razorpay.js");
const { GET: admin } = await import("../api/admin/subscribers.js");
const { GET: cfg } = await import("../api/config.js");

// ---- fakes ----
let redis, orders, payments, calls;
beforeEach(() => { redis = new Map(); orders = new Map(); payments = new Map(); calls = []; });
const zset = () => redis.get("z") || new Map();

globalThis.fetch = async (url, init = {}) => {
  const body = init.body ? JSON.parse(init.body) : null;
  calls.push([init.method || "GET", String(url), body]);
  const ok = (data) => new Response(JSON.stringify(data), { status: 200 });
  if (String(url) === "https://redis.test") {
    const [cmd, ...a] = body;
    if (cmd === "SET") { redis.set(a[0], a[1]); return ok({ result: "OK" }); }
    if (cmd === "GET") return ok({ result: redis.get(a[0]) ?? null });
    if (cmd === "MGET") return ok({ result: a.map((k) => redis.get(k) ?? null) });
    if (cmd === "ZADD") { const z = zset(); z.set(a[2], Number(a[1])); redis.set("z", z); return ok({ result: 1 }); }
    if (cmd === "ZREM") { zset().delete(a[1]); return ok({ result: 1 }); }
    if (cmd === "ZRANGE") {
      const lo = Number(a[1]), hi = a[2] === "+inf" ? Infinity : Number(a[2]);
      return ok({ result: [...zset()].filter(([, s]) => s >= lo && s <= hi).map(([m]) => m) });
    }
  }
  const u = new URL(url);
  if (u.host === "api.razorpay.com") {
    if (u.pathname === "/v1/orders" && init.method === "POST") {
      const o = { id: "order_" + (orders.size + 1), entity: "order", amount: body.amount, currency: body.currency, notes: body.notes, status: "created", created_at: NOW };
      orders.set(o.id, o); return ok(o);
    }
    let m;
    if ((m = u.pathname.match(/^\/v1\/orders\/(.+)$/))) return ok(orders.get(m[1]));
    if ((m = u.pathname.match(/^\/v1\/payments\/([^/]+)\/capture$/))) { const p = payments.get(m[1]); p.status = "captured"; return ok(p); }
    if ((m = u.pathname.match(/^\/v1\/payments\/(.+)$/))) return ok(payments.get(m[1]));
  }
  if (u.host === "api.resend.com") return ok({ id: "e" });
  return new Response("{}", { status: 404 });
};

const req = (path, body, headers = {}) =>
  new Request("https://site.test" + path, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
const NOW = Math.floor(Date.now() / 1000);
const sign = (secret, text) => createHmac("sha256", secret).update(text).digest("hex");
const buyer = { name: "Asha Kumar", email: "Asha@Example.com", phone: "+91 98765 43210" };

test("config is ready and exposes no secrets", async () => {
  const d = await (await cfg()).json();
  assert.equal(d.ready, true);
  assert.equal(d.keyId, "rzp_test_dummy");
  assert.ok(!JSON.stringify(d).includes("test_secret"));
  assert.deepEqual(d.plans.map((p) => p.rupees), [199, 999]);
});

test("create rejects bad input and never trusts a browser amount", async () => {
  assert.equal((await create(req("/c", { ...buyer, plan: "lifetime" }))).status, 400);
  assert.equal((await create(req("/c", { ...buyer, plan: "monthly", phone: "12345" }))).status, 400);
  const r = await (await create(req("/c", { ...buyer, plan: "annual", amount: 1 }))).json();
  assert.equal(r.ok, true);
  assert.equal(r.amount, 99900);
  assert.equal(orders.get(r.orderId).notes.phone, "9876543210");
  assert.equal(orders.get(r.orderId).notes.email, "asha@example.com");
});

test("verify: bad signature gets no link; good one returns it once captured", async () => {
  const { orderId } = await (await create(req("/c", { ...buyer, plan: "monthly" }))).json();
  payments.set("pay_1", { id: "pay_1", order_id: orderId, amount: 19900, currency: "INR", status: "authorized", method: "upi", created_at: NOW });

  const bad = await verify(req("/v", { razorpay_order_id: orderId, razorpay_payment_id: "pay_1", razorpay_signature: "nope" }));
  assert.equal(bad.status, 400);
  assert.ok(!(await bad.text()).includes("t.me"));

  const good = await (await verify(req("/v", { razorpay_order_id: orderId, razorpay_payment_id: "pay_1", razorpay_signature: sign("test_secret", `${orderId}|pay_1`) }))).json();
  assert.equal(good.ok, true);
  assert.equal(good.joinLink, "https://t.me/+example");
  assert.equal(payments.get("pay_1").status, "captured"); // captured on our side when auto-capture is off
  const rec = JSON.parse(redis.get("stonkzz:rec:" + orderId));
  assert.equal(rec.status, "active");
  assert.ok(rec.accessEndsAt > rec.paidAt + 27 * 86400e3 && rec.accessEndsAt < rec.paidAt + 32 * 86400e3);
});

test("verify refuses a payment that belongs to a different order", async () => {
  const a = await (await create(req("/c", { ...buyer, plan: "annual" }))).json();
  const b = await (await create(req("/c", { ...buyer, plan: "monthly" }))).json();
  payments.set("pay_2", { id: "pay_2", order_id: b.orderId, amount: 19900, currency: "INR", status: "captured", created_at: NOW });
  const r = await verify(req("/v", { razorpay_order_id: a.orderId, razorpay_payment_id: "pay_2", razorpay_signature: sign("test_secret", `${a.orderId}|pay_2`) }));
  assert.equal(r.status, 400);
});

test("webhook: unsigned is rejected; signed payment.captured grants; refund revokes", async () => {
  const { orderId } = await (await create(req("/c", { ...buyer, plan: "annual" }))).json();
  const pay = { id: "pay_3", order_id: orderId, amount: 99900, currency: "INR", status: "captured", method: "card", created_at: NOW };
  const evt = JSON.stringify({ event: "payment.captured", payload: { payment: { entity: pay } } });

  assert.equal((await webhook(req("/w", evt, { "x-razorpay-signature": "bad" }))).status, 401);
  assert.equal((await webhook(req("/w", evt, { "x-razorpay-signature": sign("hook_secret", evt) }))).status, 200);
  assert.equal(JSON.parse(redis.get("stonkzz:rec:" + orderId)).status, "active");
  // delivered twice: still one active record, still fine
  assert.equal((await webhook(req("/w", evt, { "x-razorpay-signature": sign("hook_secret", evt) }))).status, 200);

  const list = await (await admin(new Request("https://site.test/api/admin/subscribers?token=admin123"))).json();
  assert.equal(list.count, 1);
  assert.equal((await admin(new Request("https://site.test/api/admin/subscribers?token=wrong"))).status, 401);

  const refund = JSON.stringify({ event: "refund.processed", payload: { refund: { entity: { id: "rfnd_1", payment_id: "pay_3" } }, payment: { entity: pay } } });
  assert.equal((await webhook(req("/w", refund, { "x-razorpay-signature": sign("hook_secret", refund) }))).status, 200);
  assert.equal(JSON.parse(redis.get("stonkzz:rec:" + orderId)).status, "revoked");
  const after = await (await admin(new Request("https://site.test/api/admin/subscribers?token=admin123"))).json();
  assert.equal(after.count, 0);
});

test("auto-renew mode: subscription.charged grants until current_end; cancel keeps access to period end", async () => {
  const end = NOW + 30 * 86400;
  const sub = { id: "sub_1", status: "active", current_end: end, created_at: NOW, notes: { plan: "monthly", name: "Ravi", email: "ravi@example.com", phone: "9876500000" } };
  const pay = { id: "pay_s1", amount: 19900, currency: "INR", status: "captured", method: "upi", created_at: NOW, subscription_id: "sub_1", invoice_id: "inv_1" };
  const charged = JSON.stringify({ event: "subscription.charged", payload: { subscription: { entity: sub }, payment: { entity: pay } } });
  assert.equal((await webhook(req("/w", charged, { "x-razorpay-signature": sign("hook_secret", charged) }))).status, 200);
  let rec = JSON.parse(redis.get("stonkzz:rec:sub_1"));
  assert.equal(rec.status, "active");
  assert.equal(rec.accessEndsAt, end * 1000);

  const cancelled = JSON.stringify({ event: "subscription.cancelled", payload: { subscription: { entity: { ...sub, status: "cancelled" } } } });
  assert.equal((await webhook(req("/w", cancelled, { "x-razorpay-signature": sign("hook_secret", cancelled) }))).status, 200);
  rec = JSON.parse(redis.get("stonkzz:rec:sub_1"));
  assert.equal(rec.cancelled, true);
  assert.equal(rec.status, "active");
  assert.equal(rec.accessEndsAt, end * 1000);
});
