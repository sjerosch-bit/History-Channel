import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { Icon } from "@/components/Icon";
import { QuizRunner } from "@/components/QuizRunner";
import { deleteQuizAction } from "@/lib/actions/learn";
import { formatUsd, modelName } from "@/lib/ai/models";
import { getDb } from "@/lib/db/client";
import { getQuiz } from "@/lib/repositories/learn";
import { getSubject } from "@/lib/repositories/subjects";

export const metadata = { title: "Abfrage" };

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  const q = await getQuiz(db, id);
  if (!q) notFound();
  const subject = await getSubject(db, q.subjectId);
  return (
    <div className="page page--narrow">
      <Link href={`/lernen/${q.subjectId}`} className="back-link"><Icon name="chevron-left" size={18} />{subject?.name ?? "Lernen"}</Link>
      <header className="page-head">
        <div>
          <p className="eyebrow">{q.questions.length} Fragen · {modelName(q.model)} · {formatUsd(q.costUsd)}{q.attempts > 0 && ` · bisher ${q.attempts}× gemacht, bestes Ergebnis ${q.bestScore}/${q.questions.length}`}</p>
          <h1 className="h1 conv-title">{q.title}</h1>
        </div>
        <form action={deleteQuizAction}>
          <input type="hidden" name="id" value={q.id} />
          <ConfirmSubmit message="Diese Abfrage löschen?" className="btn btn--danger" label="Abfrage löschen"><Icon name="trash" size={18} />Löschen</ConfirmSubmit>
        </form>
      </header>
      <QuizRunner quizId={q.id} questions={q.questions} />
    </div>
  );
}
