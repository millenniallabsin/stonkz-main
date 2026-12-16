// Optional emails through Resend (https://resend.com). If RESEND_API_KEY or
// EMAIL_FROM is blank, nothing is sent and the site still works.
import { config } from "./env.js";

async function send(to, subject, text) {
  if (!config.resendKey() || !config.emailFrom() || !to) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${config.resendKey()}`, "content-type": "application/json" },
      body: JSON.stringify({ from: config.emailFrom(), to: [to], subject, text, reply_to: config.supportEmail() }),
      // Razorpay wants a webhook reply within 5 seconds, so an email never holds things up.
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) console.error("[email] failed", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("[email] failed", err);
    return false;
  }
}

const fmtDate = (ms) =>
  new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export async function welcomeEmail(rec) {
  const brand = config.brandName();
  const renews = rec.kind === "subscription";
  const text = [
    `Hi ${rec.name || "there"},`,
    "",
    `Thank you for subscribing to ${brand}. Your ${rec.planLabel} plan is active.`,
    "",
    `Join the private subscriber channel here:`,
    config.joinLink(),
    "",
    "The daily report arrives there by 8:00 AM IST on every trading day.",
    renews
      ? `Your plan renews automatically. We'll remind you before each renewal, and you can cancel any time.`
      : `Your access runs until ${fmtDate(rec.accessEndsAt)}. Nothing renews on its own; we'll remind you before it ends.`,
    "",
    `Payment reference: ${rec.paymentId}`,
    `Questions? Write to ${config.supportEmail()}.`,
    "",
    `Team ${brand}`,
  ].join("\n");
  return send(rec.email, `You're in: ${brand}`, text);
}

export async function teamEmail(subject, rec) {
  const lines = Object.entries(rec).map(([k, v]) => `${k}: ${k.endsWith("At") && v ? fmtDate(v) : v}`);
  return send(config.teamEmail(), `[${config.brandName()}] ${subject}`, lines.join("\n"));
}
