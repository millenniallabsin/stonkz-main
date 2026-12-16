// All configuration comes from environment variables (set them in Vercel →
// Project → Settings → Environment Variables). Nothing secret lives in code.

const env = (name, fallback = "") => (process.env[name] ?? fallback).toString().trim();

export const config = {
  // Razorpay API keys (Dashboard → Account & Settings → API Keys)
  keyId: () => env("RAZORPAY_KEY_ID"),
  keySecret: () => env("RAZORPAY_KEY_SECRET"),
  webhookSecret: () => env("RAZORPAY_WEBHOOK_SECRET"),

  // "onetime"      = pay once for 1 or 12 months, nothing renews (what the page says today)
  // "subscription" = Razorpay Subscriptions with UPI AutoPay / card mandate, renews until cancelled
  billingMode: () => (env("BILLING_MODE", "onetime") === "subscription" ? "subscription" : "onetime"),
  planIdMonthly: () => env("RAZORPAY_PLAN_ID_MONTHLY"), // only for subscription mode
  planIdAnnual: () => env("RAZORPAY_PLAN_ID_ANNUAL"),   // only for subscription mode

  // Prices in rupees, GST included. The browser never decides the amount.
  priceMonthly: () => Number(env("PRICE_MONTHLY_INR", "199")),
  priceAnnual: () => Number(env("PRICE_ANNUAL_INR", "999")),

  // The private subscriber channel invite link, shown only after a verified payment.
  joinLink: () => env("SUBSCRIBER_JOIN_LINK"),

  brandName: () => env("BRAND_NAME", "Stonkzz Daily"),
  supportEmail: () => env("SUPPORT_EMAIL", "contact@stonkzzschool.com"),

  // Subscriber records (recommended): Upstash Redis from the Vercel Marketplace.
  // The integration sets KV_REST_API_URL / KV_REST_API_TOKEN automatically.
  redisUrl: () => env("KV_REST_API_URL") || env("UPSTASH_REDIS_REST_URL"),
  redisToken: () => env("KV_REST_API_TOKEN") || env("UPSTASH_REDIS_REST_TOKEN"),

  // Optional emails through Resend (resend.com). Leave blank to skip emails.
  resendKey: () => env("RESEND_API_KEY"),
  emailFrom: () => env("EMAIL_FROM"),
  teamEmail: () => env("TEAM_EMAIL"),

  // Protects /api/admin/subscribers. Use a long random string.
  adminToken: () => env("ADMIN_TOKEN"),
};

export function checkoutReady() {
  const missing = [];
  if (!config.keyId()) missing.push("RAZORPAY_KEY_ID");
  if (!config.keySecret()) missing.push("RAZORPAY_KEY_SECRET");
  if (!config.joinLink()) missing.push("SUBSCRIBER_JOIN_LINK");
  if (config.billingMode() === "subscription") {
    if (!config.planIdMonthly()) missing.push("RAZORPAY_PLAN_ID_MONTHLY");
    if (!config.planIdAnnual()) missing.push("RAZORPAY_PLAN_ID_ANNUAL");
  }
  return missing;
}
