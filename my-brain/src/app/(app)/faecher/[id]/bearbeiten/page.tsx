import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { SubjectForm } from "@/components/SubjectForm";
import { updateSubjectAction } from "@/lib/actions/subjects";
import { getDb } from "@/lib/db/client";
import { getSubject } from "@/lib/repositories/subjects";

export const metadata = { title: "Fach bearbeiten" };

export default async function EditSubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const subject = await getSubject(await getDb(), id);
  if (!subject) notFound();
  return (
    <div className="page page--narrow">
      <Link href={`/faecher/${id}`} className="back-link"><Icon name="chevron-left" size={18} />{subject.name}</Link>
      <h1 className="h1">Fach bearbeiten</h1>
      <SubjectForm action={updateSubjectAction} subject={subject} cancelHref={`/faecher/${id}`} />
    </div>
  );
}
