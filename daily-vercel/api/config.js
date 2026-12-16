// GET /api/config — public settings the checkout needs in the browser.
// Only the publishable key id is sent; the secret never leaves the server.
import { config, checkoutReady } from "../lib/env.js";
import { getPlans } from "../lib/plans.js";
import { json } from "../lib/http.js";

export function GET() {
  const plans = Object.values(getPlans()).map(({ id, label, rupees, months }) => ({ id, label, rupees, months }));
  const missing = checkoutReady();
  return json({
    ready: missing.length === 0,
    // Tells you what is missing without exposing values. Safe to show.
    missing,
    keyId: config.keyId(),
    mode: config.billingMode(),
    brand: config.brandName(),
    supportEmail: config.supportEmail(),
    plans,
  });
}
