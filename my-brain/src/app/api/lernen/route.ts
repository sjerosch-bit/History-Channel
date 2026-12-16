import { z } from "zod";
import { isLoggedIn } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { aiConfigured, anthropic } from "@/lib/ai/client";
import { streamAnswer, type AnswerResult } from "@/lib/ai/answer";
import { budgetProblem, monthSpend, recordUsage } from "@/lib/ai/budget";
import type { SourceRef, StoredAnswer, StreamEvent } from "@/lib/ai/format";
import { CHOICE_TIER, TIERS, emptyUsage, worstCaseUsd, type Tier, type Usage } from "@/lib/ai/models";
import { SUMMARY_SYSTEM, buildSummaryRequest, generateCards, generateCardsGemini, generateQuiz, generateQuizGemini } from "@/lib/learn/generate";
import { buildGeminiTextRequest, geminiErrorMessage, geminiModel, streamGemini } from "@/lib/ai/gemini";
import { aiProvider } from "@/lib/ai/provider";
import { collectMaterial } from "@/lib/learn/material";
import { todayIso } from "@/lib/dates";
import { addCards, saveQuiz, saveSummary } from "@/lib/repositories/learn";
import { getSubject } from "@/lib/repositories/subjects";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const BodySchema = z.object({
  kind: z.enum(["summary", "cards", "quiz"]),
  subjectId: z.string().min(1).max(64),
  topicId: z.string().max(64).optional(),
  documentId: z.string().max(64).optional(),
  count: z.coerce.number().int().min(3).max(30).default(10),
  model: z.enum(["auto", "haiku", "sonnet", "opus"]).default("auto"),
});

const fail = (message: string, status: number) => Response.json({ error: message }, { status });

/**
 * Lernwerkzeuge aus den eigenen Unterlagen: Lernzettel (Strom wie /api/fragen), Karteikarten und Abfragen (JSON).
 * "Automatisch" heißt hier immer Opus – diese Aufgaben sind anspruchsvoll.
 */
export async function POST(request: Request) {
  if (!(await isLoggedIn())) return fail("Nicht angemeldet.", 401);
  if (!request.headers.get("content-type")?.includes("application/json")) return fail("Erwarte JSON.", 415);
  if (!aiConfigured()) return fail("Keine KI eingerichtet: GEMINI_API_KEY oder ANTHROPIC_API_KEY fehlt in der Server-Umgebung.", 503);
  const provider = aiProvider()!;
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Ungültige Anfrage.", 400);
  const b = parsed.data;
  const db = await getDb();
  if (!(await getSubject(db, b.subjectId))) return fail("Fach nicht gefunden.", 404);

  const material = await collectMaterial(db, { subjectId: b.subjectId, topicId: b.topicId || null, documentId: b.documentId || null });
  if (material.sources.length === 0) {
    return fail("Für diese Auswahl gibt es keine Unterlagen mit erkanntem Text. Lade zuerst Unterlagen hoch (PDF, PowerPoint, Word, Text).", 422);
  }
  const tier: Tier = b.model === "auto" ? "complex" : CHOICE_TIER[b.model];
  const chars = material.sources.reduce((s, x) => s + x.text.length, 0);
  const what = b.kind === "summary" ? "einen Lernzettel" : b.kind === "cards" ? "Karteikarten" : "eine Abfrage";
  const problem = provider === "gemini" ? null : budgetProblem(await monthSpend(db), worstCaseUsd(tier, chars), `${what} mit ${TIERS[tier].name}`);
  if (problem) return fail(problem, 402);

  const scope = { subjectId: b.subjectId, topicId: b.topicId || null, documentId: b.documentId || null };
  const refs: SourceRef[] = material.sources.map(({ text: _t, kind: _k, ...r }) => r);

  if (b.kind === "summary") {
    const run = provider === "anthropic"
      ? (() => { const req = buildSummaryRequest(tier, material); return { model: req.model, go: (emit: (e: StreamEvent) => void) => streamAnswer(anthropic(), req, emit) }; })()
      : { model: geminiModel(), go: (emit: (e: StreamEvent) => void) => streamGemini(buildGeminiTextRequest(SUMMARY_SYSTEM, material.sources, [], `Erstelle einen Lernzettel zu „${material.label}“ aus diesen ${material.sources.length} Seiten meiner Unterlagen.`), material.sources.length, emit) };
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let open = true;
        const emit = (e: StreamEvent) => {
          if (!open) return;
          try { controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`)); } catch { open = false; }
        };
        emit({ type: "meta", conversationId: "", tier, model: run.model, routed: false, routeOk: true, sources: refs });
        let result: AnswerResult;
        let error: string | null = null;
        try {
          result = await run.go(emit);
        } catch (err) {
          console.error("Lernzettel fehlgeschlagen:", err instanceof Error ? err.message : err);
          result = (err as { partial?: AnswerResult }).partial ?? { blocks: [], model: run.model, usage: emptyUsage(), costUsd: 0, stop: "error" };
          error = provider === "gemini" ? geminiErrorMessage(err) : "Der Lernzettel konnte nicht vollständig erstellt werden. Bitte erneut versuchen.";
        }
        if (result.usage.input || result.usage.output) await recordUsage(db, "answer", result.model, result.usage);
        if (!error && result.blocks.some((x) => x.text.trim())) {
          const answer: StoredAnswer = { blocks: result.blocks, sources: refs, stop: result.stop, routeOk: true };
          const id = await saveSummary(db, { ...scope, title: `Lernzettel: ${material.label}`, answer, model: result.model, costUsd: result.costUsd });
          emit({ type: "done", messageId: id, model: result.model, costUsd: result.costUsd, stop: result.stop });
        } else {
          emit({ type: "error", message: error ?? (result.stop === "refusal" ? "Die KI hat die Anfrage abgelehnt." : "Es kam kein Text zurück.") });
        }
        if (open) controller.close();
      },
    });
    return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
  }

  try {
    if (b.kind === "cards") {
      const r = provider === "gemini" ? await generateCardsGemini(material, b.count) : await generateCards(anthropic(), tier, material, b.count);
      const cost = await recordUsage(db, "answer", r.model, r.usage);
      const n = await addCards(db, b.subjectId, scope.topicId, r.items, "ai", todayIso());
      return Response.json({ ok: true, count: n, costUsd: Math.max(cost, r.costUsd), model: r.model, unverified: r.items.filter((c) => c.source && !c.source.verified).length, truncated: material.truncated });
    }
    const r = provider === "gemini" ? await generateQuizGemini(material, b.count) : await generateQuiz(anthropic(), tier, material, b.count);
    const cost = await recordUsage(db, "answer", r.model, r.usage);
    if (r.items.length === 0) return fail("Die KI hat keine gültigen Fragen geliefert. Bitte erneut versuchen.", 502);
    const id = await saveQuiz(db, { ...scope, title: `Abfrage: ${material.label}`, questions: r.items, model: r.model, costUsd: Math.max(cost, r.costUsd) });
    return Response.json({ ok: true, id, count: r.items.length, model: r.model, truncated: material.truncated });
  } catch (err) {
    const e = err as { usage?: Usage; model?: string; status?: number; message?: string };
    if (e.usage && (e.usage.input || e.usage.output)) await recordUsage(db, "answer", e.model ?? TIERS[tier].model, e.usage);
    console.error("Lernwerkzeug fehlgeschlagen:", e.message);
    if (provider === "gemini") return fail(e.message?.startsWith("Gemini hat") ? e.message : geminiErrorMessage(err), e.status === 429 ? 503 : 502);
    if (e.status === 401) return fail("Der API-Schlüssel wurde abgelehnt. Bitte ANTHROPIC_API_KEY prüfen.", 502);
    if (e.status === 429 || e.status === 529) return fail("Claude ist gerade ausgelastet. Bitte gleich noch einmal versuchen.", 503);
    return fail(e.message?.startsWith("Claude hat") ? e.message : "Die Erstellung ist fehlgeschlagen. Bitte erneut versuchen.", 502);
  }
}
