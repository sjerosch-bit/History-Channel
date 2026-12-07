import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerView } from "@/components/AnswerView";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { Icon } from "@/components/Icon";
import { deleteSummaryAction } from "@/lib/actions/learn";
import { getDb } from "@/lib/db/client";
import { getSummary } from "@/lib/repositories/learn";
import { getSubject } from "@/lib/repositories/subjects";

export const metadata = { title: "Lernzettel" };

export default async function SummaryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  const s = await getSummary(db, id);
  if (!s) notFound();
  const subject = await getSubject(db, s.subjectId);
  return (
    <div className="page page--chat">
      <Link href={`/lernen/${s.subjectId}`} className="back-link"><Icon name="chevron-left" size={18} />{subject?.name ?? "Lernen"}</Link>
      <header className="page-head">
        <div>
          <p className="eyebrow">{new Date(s.createdAt).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "long" })}</p>
          <h1 className="h1 conv-title">{s.title}</h1>
        </div>
        <form action={deleteSummaryAction}>
          <input type="hidden" name="id" value={s.id} />
          <ConfirmSubmit message="Diesen Lernzettel löschen?" className="btn btn--danger" label="Lernzettel löschen"><Icon name="trash" size={18} />Löschen</ConfirmSubmit>
        </form>
      </header>
      <AnswerView id={s.id.slice(0, 8)} blocks={s.answer.blocks} sources={s.answer.sources}
        meta={{ tier: "complex", model: s.model, routed: false, routeOk: true, costUsd: s.costUsd, stop: s.answer.stop }} />
    </div>
  );
}
