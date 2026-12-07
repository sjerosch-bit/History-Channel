import { describe, expect, it } from "vitest";
import { createSessionToken, passwordMatches, SESSION_MAX_AGE_S, verifySessionToken } from "@/lib/auth/token";

const SECRET = "x".repeat(40);

describe("Sitzungs-Token", () => {
  it("gültiges Token wird akzeptiert", () => {
    expect(verifySessionToken(SECRET, createSessionToken(SECRET))).toBe(true);
  });
  it("falsches Secret / manipuliert / leer wird abgelehnt", () => {
    const t = createSessionToken(SECRET);
    expect(verifySessionToken("y".repeat(40), t)).toBe(false);
    expect(verifySessionToken(SECRET, t.slice(0, -2) + "AA")).toBe(false);
    const fakePayload = Buffer.from(JSON.stringify({ exp: 9e15 })).toString("base64url");
    expect(verifySessionToken(SECRET, `${fakePayload}.${t.split(".")[1]}`)).toBe(false);
    expect(verifySessionToken(SECRET, undefined)).toBe(false);
    expect(verifySessionToken(SECRET, "garbage")).toBe(false);
  });
  it("läuft nach 30 Tagen ab", () => {
    const now = Date.now();
    const t = createSessionToken(SECRET, now);
    expect(verifySessionToken(SECRET, t, now + (SESSION_MAX_AGE_S - 1) * 1000)).toBe(true);
    expect(verifySessionToken(SECRET, t, now + (SESSION_MAX_AGE_S + 1) * 1000)).toBe(false);
  });
});

describe("Passwort", () => {
  it("vergleicht exakt", () => {
    expect(passwordMatches("geheim", "geheim")).toBe(true);
    expect(passwordMatches("geheim", "Geheim")).toBe(false);
    expect(passwordMatches("geheim", "")).toBe(false);
  });
});
