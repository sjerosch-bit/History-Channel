import { describe, expect, it } from "vitest";
import { daysUntil, greeting, todayIso } from "@/lib/dates";
import { settingsInputSchema, subjectInputSchema, topicInputSchema } from "@/lib/validation";

describe("Validierung", () => {
  it("Fach: Pflichtfelder und Grenzen", () => {
    expect(subjectInputSchema.safeParse({ name: "  ", color: "blue", icon: "book" }).success).toBe(false);
    expect(subjectInputSchema.safeParse({ name: "X", color: "neon", icon: "book" }).success).toBe(false);
    expect(subjectInputSchema.safeParse({ name: "X", color: "blue", icon: "book", examNumber: "6" }).success).toBe(false);
    const ok = subjectInputSchema.parse({ name: " Physik ", color: "blue", icon: "atom", examNumber: "" });
    expect(ok).toMatchObject({ name: "Physik", examNumber: null, level: "none", teacher: "" });
  });
  it("Thema: Halbjahr und Status", () => {
    expect(topicInputSchema.safeParse({ title: "A", semester: "Q9" }).success).toBe(false);
    expect(topicInputSchema.parse({ title: "A", semester: "" })).toMatchObject({ semester: "", status: "open" });
  });
  it("Einstellungen: Datum", () => {
    expect(settingsInputSchema.safeParse({ abiturDate: "20.04.2027" }).success).toBe(false);
    expect(settingsInputSchema.parse({ abiturDate: "2027-04-20" }).abiturDate).toBe("2027-04-20");
  });
});

describe("Datum", () => {
  it("Tage bis Abitur in deutscher Zeitzone", () => {
    const now = new Date("2026-12-07T23:30:00Z"); // in Berlin bereits 8.12.
    expect(todayIso(now)).toBe("2026-12-08");
    expect(daysUntil("2026-12-10", now)).toBe(2);
    expect(daysUntil("2026-12-08", now)).toBe(0);
    expect(daysUntil("2026-12-01", now)).toBe(-7);
  });
  it("Begrüßung nach Tageszeit", () => {
    expect(greeting(new Date("2026-12-07T07:00:00Z"))).toBe("Guten Morgen");
    expect(greeting(new Date("2026-12-07T19:00:00Z"))).toBe("Guten Abend");
  });
});
