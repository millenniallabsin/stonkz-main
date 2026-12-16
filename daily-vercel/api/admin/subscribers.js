// GET /api/admin/subscribers — the team's subscriber list.
// Auth: header "Authorization: Bearer <ADMIN_TOKEN>" or ?token=<ADMIN_TOKEN>.
//   ?expiring=3   only plans that end in the next 3 days (for reminders)
//   ?format=csv   download as a spreadsheet
import { config } from "../../lib/env.js";
import { hasStore, listActive } from "../../lib/store.js";
import { json, fail, safeEqual } from "../../lib/http.js";

const ist = (ms) => (ms ? new Date(ms + 5.5 * 3600e3).toISOString().slice(0, 16).replace("T", " ") : "");
const COLS = ["name", "email", "phone", "planLabel", "kind", "accessEndsAt", "cancelled", "paidAt", "paymentId", "id"];

export function GET(request) {
  const url = new URL(request.url);
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "") || url.searchParams.get("token");
  if (!config.adminToken() || !safeEqual(token, config.adminToken())) return fail(401, "Not allowed.");
  if (!hasStore()) return fail(501, "Connect Upstash Redis to keep a subscriber list (see README).");
  return list(url);
}

async function list(url) {
  const days = Number(url.searchParams.get("expiring") || 0);
  const to = days > 0 ? Date.now() + days * 86400e3 : "+inf";
  const rows = (await listActive(Date.now(), to)).sort((a, b) => a.accessEndsAt - b.accessEndsAt);

  if (url.searchParams.get("format") === "csv") {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const fmt = (r, c) => (c.endsWith("At") ? ist(r[c]) : r[c]);
    const csv = [COLS.join(","), ...rows.map((r) => COLS.map((c) => esc(fmt(r, c))).join(","))].join("\n");
    return new Response(csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="stonkzz-daily-subscribers.csv"`,
        "cache-control": "no-store",
      },
    });
  }
  return json({ count: rows.length, subscribers: rows });
}
