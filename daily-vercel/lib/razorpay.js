// Thin Razorpay REST client (https://razorpay.com/docs/api/). No SDK needed.
import { createHmac } from "node:crypto";
import { config } from "./env.js";
import { safeEqual } from "./http.js";

const API = "https://api.razorpay.com/v1";

async function call(method, path, body) {
  const auth = Buffer.from(`${config.keyId()}:${config.keySecret()}`).toString("base64");
  const res = await fetch(API + path, {
    method,
    headers: { authorization: `Basic ${auth}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(8000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.description || `HTTP ${res.status}`;
    throw Object.assign(new Error(`Razorpay ${method} ${path}: ${msg}`), { status: res.status, data });
  }
  return data;
}

export const createOrder = (body) => call("POST", "/orders", body);
export const fetchOrder = (id) => call("GET", `/orders/${encodeURIComponent(id)}`);
export const fetchPayment = (id) => call("GET", `/payments/${encodeURIComponent(id)}`);
export const capturePayment = (id, amount, currency) =>
  call("POST", `/payments/${encodeURIComponent(id)}/capture`, { amount, currency });
export const createSubscription = (body) => call("POST", "/subscriptions", body);
export const fetchSubscription = (id) => call("GET", `/subscriptions/${encodeURIComponent(id)}`);

const hmac = (secret, text) => createHmac("sha256", secret).update(text).digest("hex");

// Checkout success signature: order_id|payment_id (orders) or payment_id|subscription_id (subscriptions).
export function verifyCheckoutSignature({ orderId, subscriptionId, paymentId, signature }) {
  const text = subscriptionId ? `${paymentId}|${subscriptionId}` : `${orderId}|${paymentId}`;
  return safeEqual(hmac(config.keySecret(), text), signature);
}

// Webhook signature: HMAC-SHA256 of the raw request body with the webhook secret.
export function verifyWebhookSignature(rawBody, signature) {
  const secret = config.webhookSecret();
  return Boolean(secret) && safeEqual(hmac(secret, rawBody), signature);
}
