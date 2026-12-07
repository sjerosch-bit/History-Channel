import { describe, expect, it } from "vitest";
import { answerOrigin, joinBlocks, parseAnswer, plainText } from "@/lib/ai/format";
import { ANSWER_MAX_TOKENS, costUsd, formatUsd, modelName, priceFor, worstCaseUsd, TIERS } from "@/lib/ai/models";
import { bestWindows, buildFtsQuery, findSources, locatorFor, naiveTerms } from "@/lib/ai/retrieval";
import { DEFAULT_BUDGET_USD, getBudget, monthKey, monthSpend, recordUsage, setBudget } from "@/lib/ai/budget";
import { ANSWER_SYSTEM, buildAnswerRequest, cleanHistory } from "@/lib/ai/answer";
import * as C from "@/lib/repositories/conversations";
import * as D from "@/lib/repositories/documents";
import * as S from "@/lib/repositories/subjects";
import { subj, testDb } from "./helpers";

describe("Antwortformat", () => {
  it("setzt Belegmarker hinter den belegten Text, vor Zeilenumbrüche", () => {
    const nodes = parseAnswer(joinBlocks([
      { text: "Die Verfassung trat 1919 in Kraft.\n\n", cites: [{ n: 2, quote: "x" }, { n: 2, quote: "y" }] },
      { text: "[Allgemeinwissen] Sie wurde in Weimar beschlossen.", cites: [] },
    ]));
    expect(nodes).toHaveLength(2);
    expect(nodes[0]).toEqual({ t: "p", general: false, inl: [{ t: "text", v: "Die Verfassung trat 1919 in Kraft." }, { t: "cite", n: 2 }] });
    expect(nodes[1]).toMatchObject({ t: "p", general: true, inl: [{ t: "text", v: "Sie wurde in Weimar beschlossen." }] });
  });
  it("Listen, Überschriften, Fettdruck, Allgemeinwissen in Listenpunkten", () => {
    const nodes = parseAnswer("## Ursachen\n- **Inflation** 1923\n- [Allgemeinwissen]: Weltwirtschaftskrise\n  ab 1929\n\n1. Erstens\n2. Zweitens");
    expect(nodes[0]).toMatchObject({ t: "h", inl: [{ t: "text", v: "Ursachen" }] });
    expect(nodes[1]).toMatchObject({ t: "ul", items: [{ general: false, inl: [{ t: "bold", v: "Inflation" }, { t: "text", v: " 1923" }] }, { general: true }] });
    expect(JSON.stringify(nodes[1])).toContain("ab 1929");
    expect(nodes[2]).toMatchObject({ t: "ol", items: [{}, {}] });
    expect(answerOrigin(nodes)).toEqual({ general: 1, total: 4 });
  });
  it("Klartext für den Verlauf enthält keine Marker", () => {
    expect(plainText([{ text: "A", cites: [{ n: 1, quote: "q" }] }, { text: " B", cites: [] }])).toBe("A B");
  });
});

describe("Modelle und Kosten", () => {
  it("Stufen: Haiku / Sonnet / Opus, Ausweichmodell nur bei Sonnet und Opus", () => {
    expect(TIERS.easy.model).toBe("claude-haiku-5-5");
    expect(TIERS.simple.model).toBe("claude-sonnet-5-5");
    expect(TIERS.complex.model).toBe("claude-opus-5-5");
    expect([TIERS.easy.fallbacks, TIERS.simple.fallbacks, TIERS.complex.fallbacks]).toEqual([false, true, true]);
  });
  it("berechnet Kosten aus Tokens; unbekannte Modelle zum Höchstpreis", () => {
    expect(costUsd("claude-opus-5-5", { input: 1_000_000, output: 100_000, cacheRead: 0, cacheWrite: 0 })).toBeCloseTo(6);
    expect(costUsd("claude-haiku-5-5", { input: 10_000, output: 1_000, cacheRead: 0, cacheWrite: 0 })).toBeCloseTo(0.0015);
    expect(priceFor("claude-sonnet-5-5-20261001").input).toBe(2);
    expect(priceFor("irgendwas").output).toBe(25);
    expect(modelName("claude-opus-5-5")).toBe("Opus 5.5");
    expect(modelName("claude-opus-4-8")).toBe("Opus 4.8");
    expect(formatUsd(0.004)).toBe("< 0,01 $");
    expect(formatUsd(10)).toBe("10,00 $");
  });
  it("ungünstigster Fall: Opus ≈ 0,4 $, Haiku unter 1 Cent", () => {
    expect(worstCaseUsd("complex", 0)).toBeGreaterThan((ANSWER_MAX_TOKENS * 20) / 1e6);
    expect(worstCaseUsd("easy", 10_000)).toBeLessThan(0.01);
  });
});

describe("Quellensuche", () => {
  it("FTS-Abfrage: Präfixe, ohne Füllwörter, ohne Sonderzeichen", () => {
    expect(buildFtsQuery(["Warum scheiterte die Weimarer Republik?", "1923"])).toBe('"scheiterte"* OR "weimarer"* OR "republik"* OR "1923"*');
    expect(buildFtsQuery(['"; DROP', "und die"])).toBe('"drop"*');
    expect(buildFtsQuery(["und", "?"])).toBeNull();
    expect(naiveTerms("Was ist Artikel 48?")).toEqual(["Artikel"]);
  });
  it("lange Texte: nur die Abschnitte mit den meisten Treffern", () => {
    const text = Array.from({ length: 30 }, (_, i) => (i === 17 ? "Hier steht Stresemann und nochmal Stresemann." : `Absatz ${i} `.repeat(40))).join("\n");
    const w = bestWindows(text, ["stresemann"], 2000, 1000);
    expect(w.excerpt).toBe(true);
    expect(w.text).toContain("Stresemann");
    expect(w.text.length).toBeLessThanOrEqual(2000 + 10);
    expect(bestWindows("kurz", ["x"], 2000, 1000)).toEqual({ text: "kurz", excerpt: false });
  });
  it("findet Seiten nach Relevanz, auf ein Fach beschränkbar, Index folgt Löschungen", async () => {
    const db = await testDb();
    const g = await S.createSubject(db, subj({ name: "Geschichte", color: "red", icon: "landmark" }));
    const p = await S.createSubject(db, subj({ name: "Politik", color: "green", icon: "scale" }));
    const mk = async (subjectId: string, title: string, pages: string[], kind: "pdf" | "presentation" = "pdf") => {
      const d = await D.createPendingDocument(db, { subjectId, topicId: null, title, originalName: `${title}.pdf`, mimeType: "application/pdf", kind, sizeBytes: 1, storageDriver: "local" });
      await D.completeDocument(db, d.id, { status: "extracted", pages: pages.map((text, i) => ({ page: i + 1, text })), pageCount: pages.length, note: "" });
      return d.id;
    };
    const weimar = await mk(g.id, "Skript Weimar", ["Verfassung 1919, Artikel 48", "Hyperinflation 1923 und Ruhrbesetzung, Inflation überall"]);
    await mk(p.id, "Wirtschaft", ["Inflation heute"], "presentation");
    const all = await findSources(db, ["Inflation"], null);
    expect(all.map((s) => s.locator)).toEqual(expect.arrayContaining(["Seite 2", "Folie 1"]));
    expect(all.map((s) => s.n)).toEqual([1, 2]);
    const scoped = await findSources(db, ["Inflationen"], g.id);
    expect(scoped).toHaveLength(0); // Präfix "inflationen" passt nicht auf "Inflation"
    const scoped2 = await findSources(db, ["inflation"], g.id);
    expect(scoped2).toMatchObject([{ documentTitle: "Skript Weimar", page: 2, subjectName: "Geschichte", excerpt: false }]);
    expect(await findSources(db, ["Ueberall"], null)).toHaveLength(0);
    expect(await findSources(db, ["überall"], null)).toHaveLength(1); // Umlaute
    await D.deleteDocumentRows(db, [weimar]);
    expect((await findSources(db, ["Inflation"], null)).map((s) => s.documentTitle)).toEqual(["Wirtschaft"]);
    await S.deleteSubject(db, p.id);
    expect(await findSources(db, ["Inflation"], null)).toHaveLength(0);
    expect(locatorFor("word", 1)).toBe("Text");
  });
});

describe("Monatslimit", () => {
  it("Standard 10 $, zählt Kosten je Monat und Modell", async () => {
    const db = await testDb();
    expect(DEFAULT_BUDGET_USD).toBe(10);
    expect(await getBudget(db)).toBe(10);
    await setBudget(db, 2.5);
    expect(await getBudget(db)).toBe(2.5);
    await recordUsage(db, "route", "claude-haiku-5-5", { input: 1000, output: 100, cacheRead: 0, cacheWrite: 0 });
    const c = await recordUsage(db, "answer", "claude-opus-5-5", { input: 10_000, output: 2_000, cacheRead: 0, cacheWrite: 0 });
    expect(c).toBeCloseTo(0.08);
    const s = await monthSpend(db);
    expect(s.requests).toBe(1);
    expect(s.byModel[0].model).toBe("claude-opus-5-5");
    expect(s.spent).toBeCloseTo(0.08015);
    expect(s.remaining).toBeCloseTo(2.5 - 0.08015);
    expect((await monthSpend(db, "1999-01")).spent).toBe(0);
  });
  it("Monat nach deutscher Zeit", () => {
    expect(monthKey(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01");
    expect(monthKey(new Date("2026-06-30T21:30:00Z"))).toBe("2026-06");
  });
});

describe("Anfrage an Claude", () => {
  const src = { n: 1, documentId: "d", documentTitle: "Skript", kind: "pdf" as const, page: 3, locator: "Seite 3", subjectName: "Geschichte", topicTitle: "Weimar", text: "Artikel 48", excerpt: false };
  it("Dokumente mit Belegen nur in der letzten Nachricht, Verlauf als Klartext", () => {
    const req = buildAnswerRequest("complex", "Warum?", [{ role: "user", text: "Wann?" }, { role: "assistant", text: "1919." }], [src], "alle");
    expect(req.model).toBe("claude-opus-5-5");
    expect(req.fallbacks).toBe("default");
    expect(req.betas).toEqual(["server-side-fallback-2026-07-01"]);
    expect(req.output_config).toEqual({ effort: "high" });
    expect(req.messages.slice(0, 2)).toEqual([{ role: "user", content: "Wann?" }, { role: "assistant", content: "1919." }]);
    const last = req.messages[2].content as { type: string }[];
    expect(last[0]).toMatchObject({ type: "document", title: "Skript – Seite 3", context: "Fach: Geschichte · Thema: Weimar", citations: { enabled: true } });
    expect(last[1]).toMatchObject({ type: "text" });
    expect(req).not.toHaveProperty("temperature");
    expect(ANSWER_SYSTEM).toContain("[Allgemeinwissen]");
  });
  it("Haiku ohne Ausweichmodell; ohne Treffer ein ehrlicher Hinweis", () => {
    const req = buildAnswerRequest("easy", "Wann?", [], [], "alle");
    expect(req).not.toHaveProperty("fallbacks");
    expect(req).not.toHaveProperty("betas");
    expect(JSON.stringify(req.messages)).toContain("nichts Passendes gefunden");
  });
  it("Verlauf: nur vollständige Paare, gekürzt", () => {
    const h = cleanHistory([
      { role: "user", content: "ohne Antwort" },
      { role: "user", content: "Frage" },
      { role: "assistant", content: "x".repeat(5000) },
      { role: "user", content: "offen" },
    ]);
    expect(h.map((t) => t.role)).toEqual(["user", "assistant"]);
    expect(h[1].text.length).toBeLessThan(4100);
  });
});

describe("Gespräche", () => {
  it("anlegen, Nachrichten, Kosten, Fach löschen behält Gespräch, Gespräch löschen", async () => {
    const db = await testDb();
    const g = await S.createSubject(db, subj({ name: "Geschichte", color: "red", icon: "landmark" }));
    const id = await C.createConversation(db, g.id, `  Warum   ${"lang ".repeat(30)}`);
    expect((await C.getConversation(db, id))!.title.length).toBeLessThanOrEqual(80);
    await C.addUserMessage(db, id, "Warum?", 0.001);
    await C.addAssistantMessage(db, id, {
      answer: { blocks: [{ text: "Darum.", cites: [{ n: 1, quote: "q" }] }], sources: [], stop: "end", routeOk: true },
      tier: "complex", model: "claude-opus-5-5", routed: true, costUsd: 0.05,
    });
    const msgs = await C.listMessages(db, id);
    expect(msgs.map((m) => m.role)).toEqual(["user", "assistant"]);
    expect(msgs[1]).toMatchObject({ content: "Darum.", tier: "complex", routed: true });
    expect(msgs[1].answer!.blocks[0].cites[0].n).toBe(1);
    const [item] = await C.listConversations(db);
    expect(item).toMatchObject({ subjectName: "Geschichte", messageCount: 2 });
    expect(item.costUsd).toBeCloseTo(0.051);
    await S.deleteSubject(db, g.id);
    expect((await C.getConversation(db, id))!.subjectId).toBeNull();
    await C.deleteConversation(db, id);
    expect(await C.getConversation(db, id)).toBeNull();
    expect(await C.listMessages(db, id)).toEqual([]);
  });
});
