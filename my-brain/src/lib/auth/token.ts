import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/** Reine Funktionen (ohne Next.js) – dadurch unit-testbar. */

export const SESSION_MAX_AGE_S = 60 * 60 * 24 * 30; // 30 Tage

const b64url = (buf: Buffer) => buf.toString("base64url");

function sign(secret: string, payload: string): string {
  return b64url(createHmac("sha256", secret).update(payload).digest());
}

export function createSessionToken(secret: string, nowMs = Date.now()): string {
  const payload = b64url(Buffer.from(JSON.stringify({ exp: nowMs + SESSION_MAX_AGE_S * 1000 })));
  return `${payload}.${sign(secret, payload)}`;
}

export function verifySessionToken(secret: string, token: string | undefined, nowMs = Date.now()): boolean {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = Buffer.from(sign(secret, payload));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp: unknown };
    return typeof exp === "number" && exp > nowMs;
  } catch {
    return false;
  }
}

/** Vergleich in konstanter Zeit (Hashes haben immer gleiche Länge). */
export function passwordMatches(expected: string, given: string): boolean {
  const a = createHash("sha256").update(expected).digest();
  const b = createHash("sha256").update(given).digest();
  return timingSafeEqual(a, b);
}
