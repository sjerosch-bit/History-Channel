import Link from "next/link";
import { ChatComposer } from "@/components/ChatComposer";
import { Icon } from "@/components/Icon";
import { aiConfigured } from "@/lib/ai/client";
import { PROVIDER_LABEL, aiProvider } from "@/lib/ai/provider";
import { getDefaultModel, monthSpend } from "@/lib/ai/budget";
import { formatUsd } from "@/lib/ai/models";
import { getDb } from "@/lib/db/client";
import { listConversations } from "@/lib/repositories/conversations";
import { listSubjects } from "@/lib/repositories/subjects";
import { BudgetMeter, SetupHint } from "@/components/AiParts";

export const metadata = { title: "Fragen" };

export default async function AskPage({ searchParams }: { searchParams: Promise<{ fach?: string }> }) {
  const { fach = "" } = await searchParams;
  const db = await getDb();
  const [subjects, conversations, spend, defaultModel] = await Promise.all([listSubjects(db), listConversations(db), monthSpend(db), getDefaultModel(db)]);
  const active = subjects.filter((s) => !s.archived);
  const ready = aiConfigured();
  const exhausted = spend.remaining <= 0.001;

  return (
    <div className="page page--chat">
      <header className="page-head">
        <div>
          <p className="eyebrow">{PROVIDER_LABEL[aiProvider() ?? "anthropic"]} · mit Quellen aus deinen Unterlagen</p>
          <h1 className="h1">Fragen</h1>
        </div>
        <BudgetMeter spend={spend} />
      </header>

      {!ready ? (
        <SetupHint />
      ) : exhausted ? (
        <p className="notice notice--warn">
          Monatslimit erreicht ({formatUsd(spend.spent)} von {formatUsd(spend.budget)}). Neue Fragen sind erst im nächsten Monat möglich – oder du erhöhst das Limit in den <Link href="/einstellungen#kosten" className="link">Einstellungen</Link>.
        </p>
      ) : (
        <ChatComposer defaultModel={defaultModel} aiName={PROVIDER_LABEL[aiProvider() ?? "anthropic"]} subjects={active.map((s) => ({ id: s.id, name: s.name }))} defaultSubjectId={active.some((s) => s.id === fach) ? fach : ""} />
      )}

      <section className="card principle">
        <Icon name="info" size={20} />
        <p className="small">
          <strong>So antwortet die KI:</strong> Zuerst werden passende Stellen in deinen Unterlagen gesucht. Was daraus stammt, ist mit einer Quellennummer belegt.
          Ergänzungen aus Allgemeinwissen sind gelb als <span className="origin-tag origin-tag--general">Allgemeinwissen</span> markiert.
          Bilder und Scans ohne erkannten Text kann die KI noch nicht lesen (Texterkennung kommt später).
        </p>
      </section>

      <section className="section">
        <div className="section-head"><h2 className="h2">Bisherige Gespräche</h2></div>
        {conversations.length === 0 ? (
          <p className="muted small">Noch keine Gespräche.</p>
        ) : (
          <ul className="card list">
            {conversations.map((c) => (
              <li key={c.id}>
                <Link href={`/fragen/${c.id}`} className="list-row conv-row">
                  <Icon name="sparkles" size={18} />
                  <span className="list-row__text">
                    <span className="truncate conv-row__title">{c.title}</span>
                    <span className="small muted">
                      {c.subjectName || "Alle Fächer"} · {Math.ceil(c.messageCount / 2)} {Math.ceil(c.messageCount / 2) === 1 ? "Frage" : "Fragen"} · {formatUsd(c.costUsd)} · {new Date(c.updatedAt).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" })}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
