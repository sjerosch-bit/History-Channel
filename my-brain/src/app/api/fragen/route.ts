import { z } from "zod";
import { isLoggedIn } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { aiConfigured, anthropic } from "@/lib/ai/client";
import { ANSWER_SYSTEM, buildAnswerRequest, cleanHistory, streamAnswer, type AnswerResult } from "@/lib/ai/answer";
import { buildGeminiTextRequest, geminiErrorMessage, geminiModel, streamGemini } from "@/lib/ai/gemini";
import { aiProvider } from "@/lib/ai/provider";
import { monthSpend, recordUsage } from "@/lib/ai/budget";
import type { SourceRef, StoredAnswer, StreamEvent } from "@/lib/ai/format";
import { CHOICE_TIER, TIERS, formatUsd, worstCaseUsd, type Tier } from "@/lib/ai/models";
import { findSources, naiveTerms } from "@/lib/ai/retrieval";
import { routeQuestion } from "@/lib/ai/router";
import { addAssistantMessage, addUserMessage, createConversation, getConversation, listMessages } from "@/lib/repositories/conversations";
import { getSubject } from "@/lib/repositories/subjects";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const BodySchema = z.object({
  question: z.string().trim().min(2, "Bitte eine Frage eingeben.").max(4000, "Die Frage ist zu lang (höchstens 4000 Zeichen)."),
  conversationId: z.string().max(64).optional(),
  subjectId: z.string().max(64).optional(),
  model: z.enum(["auto", "haiku", "sonnet", "opus"]).default("auto"),
});

function fail(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/** Frage stellen. Antwort als NDJSON-Strom (siehe StreamEvent). Der API-Schlüssel bleibt auf dem Server. */
export async function POST(request: Request) {
  if (!(await isLoggedIn())) return fail("Nicht angemeldet.", 401);
  if (!request.headers.get("content-type")?.includes("application/json")) return fail("Erwarte JSON.", 415);
  if (!aiConfigured()) return fail("Keine KI eingerichtet: GEMINI_API_KEY oder ANTHROPIC_API_KEY fehlt in der Server-Umgebung.", 503);
  const provider = aiProvider()!;
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Ungültige Anfrage.", 400);
  const body = parsed.data;
  const db = await getDb();

  // Gespräch und Suchbereich
  let conversationId = body.conversationId ?? null;
  let subjectId = body.subjectId || null;
  if (conversationId) {
    const conv = await getConversation(db, conversationId);
    if (!conv) return fail("Gespräch nicht gefunden.", 404);
    subjectId = conv.subjectId;
  }
  const subject = subjectId ? await getSubject(db, subjectId) : null;
  if (subjectId && !subject) return fail("Fach nicht gefunden.", 404);
  const scope = subject ? `nur Unterlagen im Fach ${subject.name}` : "Unterlagen aller Fächer";

  // Monatslimit
  const spend = await monthSpend(db);
  if (provider === "anthropic" && spend.remaining <= 0.001) {
    return fail(`Monatslimit erreicht: ${formatUsd(spend.spent)} von ${formatUsd(spend.budget)} verbraucht. Du kannst das Limit in den Einstellungen ändern.`, 402);
  }

  const history = conversationId ? cleanHistory(await listMessages(db, conversationId)) : [];

  const routeContext = history.slice(-2).map((h) => `${h.role === "user" ? "Frage" : "Antwort"}: ${h.text.slice(0, 600)}`).join("\n");
  // Gemini: keine Einordnung (spart Anfragen im kostenlosen Kontingent); gesucht wird nach den Wörtern der Frage und der letzten Rückfrage.
  const route = provider === "anthropic"
    ? await routeQuestion(anthropic(), body.question, routeContext)
    : { tier: "simple" as Tier, terms: [...naiveTerms(body.question), ...naiveTerms(history.filter((h) => h.role === "user").slice(-1)[0]?.text ?? "")], usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, model: geminiModel(), ok: true };
  const routeCost = route.usage.input || route.usage.output ? await recordUsage(db, "route", route.model, route.usage) : 0;
  const routed = provider === "anthropic" && body.model === "auto";
  const tier: Tier = provider === "gemini" ? "simple" : routed ? route.tier : CHOICE_TIER[body.model as Exclude<typeof body.model, "auto">];

  const sources = await findSources(db, route.terms, subjectId);
  const inputChars = sources.reduce((s, x) => s + x.text.length, 0) + history.reduce((s, h) => s + h.text.length, 0) + body.question.length;
  const worst = provider === "gemini" ? 0 : worstCaseUsd(tier, inputChars);
  if (provider === "anthropic" && worst > spend.remaining - routeCost) {
    return fail(
      `Das Restbudget dieses Monats (${formatUsd(Math.max(0, spend.remaining - routeCost))}) reicht für eine ${TIERS[tier].name}-Antwort im ungünstigsten Fall (bis ${formatUsd(worst)}) nicht aus. Wähle ein günstigeres Modell oder erhöhe das Limit in den Einstellungen.`,
      402,
    );
  }

  if (!conversationId) conversationId = await createConversation(db, subjectId, body.question);
  await addUserMessage(db, conversationId, body.question, routeCost);
  const convId = conversationId;
  const refs: SourceRef[] = sources.map(({ text: _text, kind: _kind, ...ref }) => ref);
  const note = sources.length
    ? `Suchbereich: ${scope}. Oben stehen ${sources.length} passende Stellen aus meinen Unterlagen.`
    : `Suchbereich: ${scope}. In meinen Unterlagen wurde zu dieser Frage nichts Passendes gefunden.`;
  const run = provider === "anthropic"
    ? (() => { const req = buildAnswerRequest(tier, body.question, history, sources, scope); return { model: req.model, go: (emit: (e: StreamEvent) => void) => streamAnswer(anthropic(), req, emit) }; })()
    : { model: geminiModel(), go: (emit: (e: StreamEvent) => void) => streamGemini(buildGeminiTextRequest(ANSWER_SYSTEM, sources, history, `${note}\n\nFrage: ${body.question}`), sources.length, emit) };

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let open = true;
      const emit = (e: StreamEvent) => {
        if (!open) return;
        try { controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`)); } catch { open = false; }
      };
      emit({ type: "meta", conversationId: convId, tier, model: run.model, routed, routeOk: route.ok, sources: refs });
      let result: AnswerResult;
      let errorMessage: string | null = null;
      try {
        result = await run.go(emit);
      } catch (err) {
        console.error("Antwort fehlgeschlagen:", err instanceof Error ? err.message : err);
        result = (err as { partial?: AnswerResult }).partial ?? { blocks: [], model: run.model, usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, costUsd: 0, stop: "error" };
        errorMessage = provider === "gemini" ? geminiErrorMessage(err) : apiErrorMessage(err);
      }
      // Kosten immer erfassen, auch bei Fehlern oder Abbruch.
      if (result.usage.input || result.usage.output) await recordUsage(db, "answer", result.model, result.usage);
      const answer: StoredAnswer = { blocks: result.blocks, sources: refs, stop: result.stop, routeOk: route.ok };
      const hasText = result.blocks.some((b) => b.text.trim());
      if (hasText || result.stop === "refusal") {
        const messageId = await addAssistantMessage(db, convId, { answer, tier, model: result.model, routed, costUsd: result.costUsd });
        if (!errorMessage) emit({ type: "done", messageId, model: result.model, costUsd: result.costUsd, stop: result.stop });
      }
      if (errorMessage) emit({ type: "error", message: errorMessage });
      if (open) controller.close();
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}

function apiErrorMessage(err: unknown): string {
  const status = (err as { status?: number }).status;
  if (status === 401) return "Der API-Schlüssel wurde abgelehnt. Bitte ANTHROPIC_API_KEY prüfen.";
  if (status === 402 || status === 403) return "Die Anthropic-API hat die Anfrage abgelehnt (Guthaben oder Berechtigung prüfen).";
  if (status === 429) return "Zu viele Anfragen – bitte kurz warten und erneut versuchen.";
  if (status === 529 || status === 503) return "Claude ist gerade überlastet. Bitte gleich noch einmal versuchen.";
  return "Die Antwort konnte nicht vollständig erzeugt werden. Bitte erneut versuchen.";
}
