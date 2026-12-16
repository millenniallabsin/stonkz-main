// Subscriber records in Upstash Redis (REST API, no SDK needed).
// If Redis isn't connected, payments still work and every record is written
// to the function logs, but you lose the subscriber list and renewal reminders.
import { config } from "./env.js";

const PREFIX = "stonkzz:";
const ACTIVE = PREFIX + "active"; // sorted set: member = record id, score = access end (ms)

export const hasStore = () => Boolean(config.redisUrl() && config.redisToken());

async function redis(command) {
  const res = await fetch(config.redisUrl(), {
    method: "POST",
    headers: { authorization: `Bearer ${config.redisToken()}`, "content-type": "application/json" },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(3000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) throw new Error(`Redis ${command[0]} failed: ${data.error || res.status}`);
  return data.result;
}

export async function getRecord(id) {
  if (!hasStore()) return null;
  const raw = await redis(["GET", PREFIX + "rec:" + id]);
  return raw ? JSON.parse(raw) : null;
}

export async function saveRecord(rec) {
  console.log("[subscriber]", JSON.stringify(rec));
  if (!hasStore()) return rec;
  await redis(["SET", PREFIX + "rec:" + rec.id, JSON.stringify(rec)]);
  if (rec.status === "active" && rec.accessEndsAt) await redis(["ZADD", ACTIVE, String(rec.accessEndsAt), rec.id]);
  else await redis(["ZREM", ACTIVE, rec.id]);
  return rec;
}

// Maps a payment id to its record so refunds can find the subscriber.
export async function linkPayment(paymentId, recId) {
  if (hasStore() && paymentId) await redis(["SET", PREFIX + "pay:" + paymentId, recId]);
}
export async function recordForPayment(paymentId) {
  if (!hasStore() || !paymentId) return null;
  return redis(["GET", PREFIX + "pay:" + paymentId]);
}

// Records whose access ends between from and to (ms).
export async function listActive(fromMs = Date.now(), toMs = "+inf") {
  if (!hasStore()) return [];
  const ids = await redis(["ZRANGE", ACTIVE, String(fromMs), String(toMs), "BYSCORE"]);
  if (!ids || !ids.length) return [];
  const raws = await redis(["MGET", ...ids.map((id) => PREFIX + "rec:" + id)]);
  return raws.filter(Boolean).map((r) => JSON.parse(r));
}
