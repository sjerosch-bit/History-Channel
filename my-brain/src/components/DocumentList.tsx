import Link from "next/link";
import { KIND_ICONS, KIND_LABELS, formatBytes } from "@/lib/documents-catalog";
import type { DocumentListItem, TextStatus } from "@/lib/repositories/documents";
import { Icon } from "./Icon";
import { SubjectBadge } from "./SubjectBadge";

export const TEXT_STATUS: Record<TextStatus, { label: string; cls: string }> = {
  extracted: { label: "Text erkannt", cls: "pill--done" },
  no_text: { label: "Kein Text", cls: "pill--planned" },
  not_supported: { label: "Bild · ohne OCR", cls: "pill--open" },
  pending: { label: "Wird verarbeitet", cls: "pill--open" },
  error: { label: "Fehler", cls: "pill--planned" },
};

export function DocumentRow({ d, showSubject, snippet, matchPage }: { d: DocumentListItem; showSubject?: boolean; snippet?: string | null; matchPage?: number | null }) {
  const meta = [
    KIND_LABELS[d.kind],
    formatBytes(d.sizeBytes),
    d.pageCount ? `${d.pageCount} ${d.kind === "presentation" ? "Folien" : "Seiten"}` : null,
    showSubject ? d.subjectName : null,
    d.topicTitle,
  ].filter(Boolean);
  return (
    <li>
      <Link href={`/dokumente/${d.id}`} className="list-row doc-row">
        {showSubject ? (
          <SubjectBadge color={d.subjectColor} icon={d.subjectIcon} size={36} />
        ) : (
          <span className={`doc-icon doc-icon--${d.kind}`}><Icon name={KIND_ICONS[d.kind]} size={20} /></span>
        )}
        <span className="list-row__text">
          <span className="truncate doc-row__title">{d.title}</span>
          <span className="small muted truncate">{meta.join(" · ")}</span>
          {snippet && <span className="small doc-row__snippet">{matchPage ? <b>S. {matchPage}: </b> : null}{snippet}</span>}
        </span>
        <span className={`pill ${TEXT_STATUS[d.textStatus].cls}`}>{TEXT_STATUS[d.textStatus].label}</span>
      </Link>
    </li>
  );
}
