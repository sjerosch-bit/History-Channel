"use client";

import { useActionState, useEffect, useRef } from "react";
import { SEMESTERS, TOPIC_STATUS } from "@/lib/catalog";
import { createTopicAction, updateTopicAction } from "@/lib/actions/topics";
import type { Topic } from "@/lib/repositories/topics";
import { FieldError, FormMessage } from "./FieldError";
import { SubmitButton } from "./ConfirmSubmit";

/** Neues Thema anlegen oder bestehendes bearbeiten. */
export function TopicForm({ subjectId, topic, onDone }: { subjectId: string; topic?: Topic; onDone?: () => void }) {
  const [state, action] = useActionState(topic ? updateTopicAction : createTopicAction, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) {
      if (!topic) ref.current?.reset();
      onDone?.();
    }
  }, [state, topic, onDone]);
  const e = state?.errors ?? {};
  return (
    <form ref={ref} action={action} className="form topic-form" noValidate>
      <input type="hidden" name="subjectId" value={subjectId} />
      {topic && <input type="hidden" name="id" value={topic.id} />}
      <div className="form-row form-row--topic">
        <label className="field">
          <span className="field__label">Thema *</span>
          <input name="title" defaultValue={topic?.title} maxLength={120} placeholder="z. B. Analysis: Ableitungen" aria-invalid={!!e.title} autoComplete="off" />
          <FieldError msg={e.title} />
        </label>
        <label className="field">
          <span className="field__label">Halbjahr</span>
          <select name="semester" defaultValue={topic?.semester ?? ""}>
            <option value="">Ohne Zuordnung</option>
            {Object.entries(SEMESTERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Status</span>
          <select name="status" defaultValue={topic?.status ?? "open"}>
            {Object.entries(TOPIC_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <label className="field">
        <span className="field__label">Notiz</span>
        <textarea name="description" defaultValue={topic?.description} maxLength={1000} rows={2} placeholder="optional" />
        <FieldError msg={e.description} />
      </label>
      <div className="form-actions">
        {!topic && <FormMessage state={state} />}
        {topic && onDone && <button type="button" className="btn btn--ghost" onClick={onDone}>Abbrechen</button>}
        <SubmitButton>{topic ? "Speichern" : "Thema hinzufügen"}</SubmitButton>
      </div>
    </form>
  );
}
