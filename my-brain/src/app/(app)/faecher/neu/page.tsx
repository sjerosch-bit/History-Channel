import Link from "next/link";
import { Icon } from "@/components/Icon";
import { SubjectForm } from "@/components/SubjectForm";
import { createSubjectAction } from "@/lib/actions/subjects";

export const metadata = { title: "Neues Fach" };

export default function NewSubjectPage() {
  return (
    <div className="page page--narrow">
      <Link href="/faecher" className="back-link"><Icon name="chevron-left" size={18} />Fächer</Link>
      <h1 className="h1">Neues Fach</h1>
      <SubjectForm action={createSubjectAction} cancelHref="/faecher" />
    </div>
  );
}
