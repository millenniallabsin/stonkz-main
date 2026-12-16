import { config } from "./env.js";

// The two plans on the page. Amounts are read from env so a price change
// needs no code change (update the page copy too).
export function getPlans() {
  return {
    monthly: { id: "monthly", label: "Monthly", rupees: config.priceMonthly(), months: 1, razorpayPlanId: config.planIdMonthly() },
    annual: { id: "annual", label: "Annual", rupees: config.priceAnnual(), months: 12, razorpayPlanId: config.planIdAnnual() },
  };
}

export function getPlan(id) {
  return getPlans()[id] || null;
}

export const paise = (rupees) => Math.round(rupees * 100);

// Access end date for a one-time payment: same day next month / next year, end of day IST.
export function accessEnd(fromMs, months) {
  const d = new Date(fromMs + 5.5 * 3600e3); // shift to IST for calendar maths
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + months, day = d.getUTCDate();
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const end = Date.UTC(y, m, Math.min(day, lastDay), 23, 59, 59);
  return end - 5.5 * 3600e3;
}
