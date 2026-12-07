/**
 * Lernkartei nach Leitner: 5 Fächer. Gewusst → ein Fach weiter, längere Pause.
 * Nicht gewusst → zurück in Fach 1, heute noch einmal.
 */
export const BOX_DAYS = [0, 1, 2, 5, 10, 21] as const; // Index = Fach
export const MAX_BOX = 5;

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function nextReview(box: number, known: boolean, today: string): { box: number; dueOn: string } {
  if (!known) return { box: 1, dueOn: today };
  const next = Math.min(MAX_BOX, Math.max(1, box) + 1);
  return { box: next, dueOn: addDays(today, BOX_DAYS[next]) };
}
