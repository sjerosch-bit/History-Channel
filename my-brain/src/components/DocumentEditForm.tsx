"use client";

import { useActionState, useState } from "react";
import { updateDocumentAction } from "@/lib/actions/documents";
import { FieldError, FormMessage } from "./FieldError";
import { SubmitButton } from "./ConfirmSubmit";

type Option = { id: string; name: string; topics: { id: string; title: string }[] };

export function DocumentEditForm({ doc, subjects }: { doc: { id: string; title: string; subjectId: string; topicId: string | null }; subjects: Option[] }) {
  const [state, action] = useActionState(updateDocumentAction, undefined);
  const [subjectId, setSubjectId] = useState(doc.subjectId);
  const topics = subjects.find((s) => s.id === subjectId)?.topics ?? [];
  const e = state?.errors ?? {};
  return (
    <form action={action} className="form">
      <input type="hidden" name="id" value={doc.id} />
      <label className="field">
        <span className="field__label">Titel</span>
        <input name="title" defaultValue={doc.title} maxLength={120} aria-invalid={!!e.title} autoComplete="off" />
        <FieldError msg={e.title} />
      </label>
      <div className="form-row form-row--even">
        <label className="field">
          <span className="field__label">Fach</span>
          <select name="subjectId" value={subjectId} onChange={(ev) => setSubjectId(ev.target.value)}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Thema</span>
          <select name="topicId" defaultValue={doc.topicId ?? ""} key={subjectId}>
            <option value="">Ohne Thema</option>
            {topics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
          <FieldError msg={e.topicId} />
        </label>
      </div>
      <div className="form-actions">
        <FormMessage state={state} />
        <SubmitButton>Speichern</SubmitButton>
      </div>
    </form>
  );
}
