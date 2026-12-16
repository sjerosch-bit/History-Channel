import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerView } from "@/components/AnswerView";
import { ChatComposer } from "@/components/ChatComposer";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { Icon } from "@/components/Icon";
import { BudgetMeter, SetupHint } from "@/components/AiParts";
import { deleteConversationAction } from "@/lib/actions/conversations";
import { aiConfigured } from "@/lib/ai/client";
import { PROVIDER_LABEL, aiProvider } from "@/lib/ai/provider";
import { getDefaultModel, monthSpend } from "@/lib/ai/budget";
import { formatUsd } from "@/lib/ai/models";
import { getDb } from "@/lib/db/client";
import { getConversation, listMessages } from "@/lib/repositories/conversations";

export const metadata = { title: "Gespräch" };

export default async function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  const conv = await getConversation(db, id);
  if (!conv) notFound();
  const [messages, spend, defaultModel] = await Promise.all([listMessages(db, id), monthSpend(db), getDefaultModel(db)]);
  const scope = conv.subjectName ? `Nur ${conv.subjectName}` : "Alle Fächer";

  return (
    <div className="page page--chat">
      <Link href="/fragen" className="back-link"><Icon name="chevron-left" size={18} />Fragen</Link>
      <header className="page-head">
        <div>
          <p className="eyebrow">{scope} · bisher {formatUsd(conv.costUsd)}</p>
          <h1 className="h1 conv-title">{conv.title}</h1>
        </div>
        <form action={deleteConversationAction}>
          <input type="hidden" name="id" value={conv.id} />
          <ConfirmSubmit message="Dieses Gespräch endgültig löschen?" className="btn btn--danger" label="Gespräch löschen">
            <Icon name="trash" size={18} />Löschen
          </ConfirmSubmit>
        </form>
      </header>

      <div className="chat">
        {messages.map((m, i) => {
          if (m.role === "user") {
            const answered = messages[i + 1]?.role === "assistant";
            return (
              <div key={m.id} className="chat-turn">
                <div className="bubble bubble--user">{m.content}</div>
                {!answered && <p className="notice notice--warn small">Auf diese Frage wurde keine Antwort gespeichert (Fehler oder Abbruch). Stelle sie einfach noch einmal.</p>}
              </div>
            );
          }
          if (!m.answer || !m.tier) return null;
          const routeCost = messages[i - 1]?.role === "user" ? messages[i - 1].costUsd : 0;
          return (
            <AnswerView
              key={m.id}
              id={m.id.slice(0, 8)}
              blocks={m.answer.blocks}
              sources={m.answer.sources}
              meta={{ tier: m.tier, model: m.model, routed: m.routed, routeOk: m.answer.routeOk, costUsd: m.costUsd + routeCost, stop: m.answer.stop }}
            />
          );
        })}
      </div>

      {!aiConfigured() ? (
        <SetupHint />
      ) : spend.remaining <= 0.001 ? (
        <p className="notice notice--warn">Monatslimit erreicht – Rückfragen sind erst wieder möglich, wenn du das Limit in den <Link href="/einstellungen#kosten" className="link">Einstellungen</Link> erhöhst oder ein neuer Monat beginnt.</p>
      ) : (
        <ChatComposer conversationId={conv.id} fixedScope={scope} defaultModel={defaultModel} aiName={PROVIDER_LABEL[aiProvider() ?? "anthropic"]} />
      )}
      <BudgetMeter spend={spend} />
    </div>
  );
}
