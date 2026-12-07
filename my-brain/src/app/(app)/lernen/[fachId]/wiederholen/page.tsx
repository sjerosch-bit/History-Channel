import Link from "next/link";
import { notFound } from "next/navigation";
import { FlashcardReview } from "@/components/FlashcardReview";
import { Icon } from "@/components/Icon";
import { getDb } from "@/lib/db/client";
import { todayIso } from "@/lib/dates";
import { dueCards } from "@/lib/repositories/learn";
import { getSubject } from "@/lib/repositories/subjects";

export const metadata = { title: "Wiederholen" };

export default async function ReviewPage({ params }: { params: Promise<{ fachId: string }> }) {
  const { fachId } = await params;
  const db = await getDb();
  const subject = await getSubject(db, fachId);
  if (!subject) notFound();
  const cards = await dueCards(db, fachId, todayIso());
  return (
    <div className="page page--narrow">
      <Link href={`/lernen/${fachId}`} className="back-link"><Icon name="chevron-left" size={18} />{subject.name}</Link>
      <header className="page-head"><div><p className="eyebrow">Karteikarten</p><h1 className="h1">Wiederholen</h1></div></header>
      <FlashcardReview cards={cards} backHref={`/lernen/${fachId}`} />
    </div>
  );
}
