const TZ = "Europe/Berlin";

/** Heutiges Datum (YYYY-MM-DD) in deutscher Zeitzone. */
export function todayIso(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Ganze Tage von heute bis zum Zieldatum (negativ = vergangen). */
export function daysUntil(targetIso: string, now: Date = new Date()): number {
  const a = Date.parse(`${todayIso(now)}T00:00:00Z`);
  const b = Date.parse(`${targetIso}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

export function greeting(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "numeric", hourCycle: "h23" }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
  if (hour < 5) return "Gute Nacht";
  if (hour < 11) return "Guten Morgen";
  if (hour < 18) return "Hallo";
  return "Guten Abend";
}

export function formatDateLong(iso: string): string {
  return new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

export function formatToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("de-DE", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" }).format(now);
}
