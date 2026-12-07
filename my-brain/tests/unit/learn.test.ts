import { describe, expect, it } from "vitest";
import { addDays, nextReview } from "@/lib/learn/leitner";
import { collectMaterial, quoteFound, MATERIAL_LIMIT_CHARS } from "@/lib/learn/material";
import { buildSummaryRequest, numberedMaterial, resolveSource } from "@/lib/learn/generate";
import * as L from "@/lib/repositories/learn";
import * as D from "@/lib/repositories/documents";
import * as S from "@/lib/repositories/subjects";
import * as T from "@/lib/repositories/topics";
import { subj, testDb, topic } from "./helpers";

async function setup() {
  const db = await testDb();
  const g = await S.createSubject(db, subj({ name: "Geschichte", color: "red", icon: "landmark" }));
  const t = await T.createTopic(db, g.id, topic({ title: "Weimar" }));
  const mk = async (title: string, pages: string[], topicId: string | null) => {
    const d = await D.createPendingDocument(db, { subjectId: g.id, topicId, title, originalName: `${title}.pdf`, mimeType: "application/pdf", kind: "pdf", sizeBytes: 1, storageDriver: "local" });
    await D.completeDocument(db, d.id, { status: "extracted", pages: pages.map((text, i) => ({ page: i + 1, text })), pageCount: pages.length, note: "" });
    return d.id;
  };
  const d1 = await mk("Skript Weimar", ["Die Verfassung trat am 11. August 1919 in Kraft.", "Krisenjahr 1923: Hyperinflation."], t.id);
  const d2 = await mk("Industrialisierung", ["Dampfmaschine von James Watt."], null);
  return { db, g, t, d1, d2 };
}

describe("Lernkartei", () => {
  it("gewusst → nächstes Fach mit wachsender Pause, nicht gewusst → Fach 1, heute", () => {
    expect(nextReview(1, true, "2026-12-07")).toEqual({ box: 2, dueOn: "2026-12-09" });
    expect(nextReview(4, true, "2026-12-07")).toEqual({ box: 5, dueOn: "2026-12-28" });
    expect(nextReview(5, true, "2026-12-07")).toEqual({ box: 5, dueOn: "2026-12-28" });
    expect(nextReview(3, false, "2026-12-07")).toEqual({ box: 1, dueOn: "2026-12-07" });
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("Material und Quellen", () => {
  it("sammelt Seiten je Dokument, Thema oder Fach in Reihenfolge", async () => {
    const { db, g, t, d1 } = await setup();
    const byDoc = await collectMaterial(db, { subjectId: g.id, documentId: d1 });
    expect(byDoc.label).toBe("Skript Weimar");
    expect(byDoc.sources.map((s) => [s.n, s.locator])).toEqual([[1, "Seite 1"], [2, "Seite 2"]]);
    const byTopic = await collectMaterial(db, { subjectId: g.id, topicId: t.id });
    expect(byTopic).toMatchObject({ label: "Weimar", usedPages: 2, truncated: false });
    const all = await collectMaterial(db, { subjectId: g.id });
    expect(all.sources).toHaveLength(3);
    expect(all.label).toBe("Geschichte");
    // Dokument aus fremdem Fach wird nicht geliefert
    const other = await S.createSubject(db, subj({ name: "Politik", color: "green", icon: "scale" }));
    expect((await collectMaterial(db, { subjectId: other.id, documentId: d1 })).sources).toHaveLength(0);
  });
  it("kürzt über dem Zeichenlimit und meldet das", async () => {
    const { db, g } = await setup();
    const d = await D.createPendingDocument(db, { subjectId: g.id, topicId: null, title: "Lang", originalName: "l.txt", mimeType: "text/plain", kind: "text", sizeBytes: 1, storageDriver: "local" });
    await D.completeDocument(db, d.id, { status: "extracted", pages: [{ page: 1, text: "x".repeat(MATERIAL_LIMIT_CHARS + 50) }], pageCount: null, note: "" });
    const m = await collectMaterial(db, { subjectId: g.id, documentId: d.id });
    expect(m.sources[0].text.length).toBe(MATERIAL_LIMIT_CHARS);
    expect(m.truncated).toBe(true);
  });
  it("prüft Quellennummer und Zitat", async () => {
    const { db, g, d1 } = await setup();
    const m = await collectMaterial(db, { subjectId: g.id, documentId: d1 });
    expect(resolveSource(m.sources, 1, "die Verfassung trat am 11.  August 1919")).toMatchObject({ general: false, source: { page: 1, verified: true } });
    expect(resolveSource(m.sources, 2, "Die Verfassung trat am 11. August 1919")).toMatchObject({ source: { page: 2, verified: false } });
    expect(resolveSource(m.sources, 0, "")).toEqual({ source: null, general: true });
    expect(resolveSource(m.sources, 9, "x")).toEqual({ source: null, general: true });
    expect(quoteFound("kurz", "kurz")).toBe(false); // zu kurz für einen Beleg
    expect(numberedMaterial(m.sources)).toContain("[Quelle 2] Skript Weimar – Seite 2 (Fach: Geschichte, Thema: Weimar)");
    const req = buildSummaryRequest("complex", m);
    expect(req.model).toBe("claude-opus-5-5");
    expect(req.messages[0].content.filter((b) => b.type === "document")).toHaveLength(2);
  });
});

describe("Karteikarten, Abfragen, Lernzettel", () => {
  it("Karten anlegen, wiederholen, fällig zählen, bearbeiten, löschen", async () => {
    const { db, g, t } = await setup();
    await L.addCards(db, g.id, t.id, [
      { front: "A?", back: "a", source: null, general: false },
      { front: "B?", back: "b", source: null, general: true },
    ], "ai", "2026-12-07");
    let due = await L.dueCards(db, g.id, "2026-12-07");
    expect(due.map((c) => c.front)).toEqual(["A?", "B?"]);
    expect(due[0].topicTitle).toBe("Weimar");
    await L.reviewCard(db, due[0].id, true, "2026-12-07");
    await L.reviewCard(db, due[1].id, false, "2026-12-07");
    due = await L.dueCards(db, g.id, "2026-12-07");
    expect(due.map((c) => [c.front, c.box, c.lapses])).toEqual([["B?", 1, 1]]);
    expect((await L.dueCards(db, g.id, "2026-12-09")).length).toBe(2);
    await L.updateCard(db, due[0].id, "B neu?", "b2");
    expect((await L.getCard(db, due[0].id))!.front).toBe("B neu?");
    const stats = (await L.learnStats(db, "2026-12-07")).get(g.id)!;
    expect(stats).toMatchObject({ cards: 2, due: 1 });
    await L.deleteCard(db, due[0].id);
    expect(await L.listCards(db, g.id)).toHaveLength(1);
  });
  it("Abfrage: Auswertung auf dem Server, bestes und letztes Ergebnis", async () => {
    const { db, g } = await setup();
    const q = (correct: number) => ({ question: "?", options: ["a", "b", "c", "d"], correct, explanation: "", source: null, general: false });
    const id = await L.saveQuiz(db, { subjectId: g.id, topicId: null, documentId: null, title: "Abfrage: X", questions: [q(0), q(3)], model: "claude-opus-5-5", costUsd: 0.1 });
    expect(await L.recordAttempt(db, id, [0, 3])).toEqual({ score: 2, total: 2 });
    expect(await L.recordAttempt(db, id, [1, 99 as number])).toEqual({ score: 0, total: 2 });
    const quiz = (await L.getQuiz(db, id))!;
    expect(quiz).toMatchObject({ attempts: 2, bestScore: 2 });
    expect(quiz.lastScore).not.toBeNull();
  });
  it("Löschen: Thema → Zuordnung entfernt; Fach → alles Lernmaterial entfernt", async () => {
    const { db, g, t, d1 } = await setup();
    await L.addCards(db, g.id, t.id, [{ front: "A?", back: "a", source: null, general: false }], "ai", "2026-12-07");
    const sid = await L.saveSummary(db, { subjectId: g.id, topicId: t.id, documentId: d1, title: "Lernzettel", answer: { blocks: [], sources: [], stop: "end", routeOk: true }, model: "m", costUsd: 0 });
    const qid = await L.saveQuiz(db, { subjectId: g.id, topicId: t.id, documentId: d1, title: "Q", questions: [], model: "m", costUsd: 0 });
    await L.recordAttempt(db, qid, []);
    await D.deleteDocumentRows(db, [d1]);
    expect((await L.getSummary(db, sid))!.documentId).toBeNull();
    await T.deleteTopic(db, t.id);
    expect((await L.listCards(db, g.id))[0].topicId).toBeNull();
    await S.deleteSubject(db, g.id);
    expect(await L.getSummary(db, sid)).toBeNull();
    expect(await L.getQuiz(db, qid)).toBeNull();
    expect(await L.listCards(db, g.id)).toHaveLength(0);
    expect((await db.execute("SELECT COUNT(*) AS n FROM quiz_attempts")).rows[0].n).toBe(0);
  });
});
