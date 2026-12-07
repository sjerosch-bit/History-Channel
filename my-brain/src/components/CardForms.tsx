"use client";

import { useActionState, useEffect, useRef } from "react";
import { addCardAction, updateCardAction } from "@/lib/actions/learn";
import { FieldError, FormMessage } from "./FieldError";
import { SubmitButton } from "./ConfirmSubmit";

export function AddCardForm({ subjectId, topics }: { subjectId: string; topics: { id: string; title: string }[] }) {
  const [state, action] = useActionState(addCardAction, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok) ref.current?.reset(); }, [state]);
  const e = state?.errors ?? {};
  return (
    <form ref={ref} action={action} className="form card-form">
      <input type="hidden" name="subjectId" value={subjectId} />
      <div className="form-row form-row--2">
        <label className="field">
          <span className="field__label">Vorderseite (Frage/Begriff)</span>
          <textarea name="front" rows={2} maxLength={500} required />
          <FieldError msg={e.front} />
        </label>
        <label className="field">
          <span className="field__label">Rückseite (Antwort)</span>
          <textarea name="back" rows={2} maxLength={2000} required />
          <FieldError msg={e.back} />
        </label>
      </div>
      <div className="form-actions">
        {topics.length > 0 && (
          <label className="field field--inline">
            <span className="sr-only">Thema</span>
            <select name="topicId" defaultValue="">
              <option value="">Ohne Thema</option>
              {topics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
          </label>
        )}
        <FormMessage state={state} />
        <SubmitButton>Karte anlegen</SubmitButton>
      </div>
    </form>
  );
}

export function EditCardForm({ id, front, back }: { id: string; front: string; back: string }) {
  const [state, action] = useActionState(updateCardAction, undefined);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="form card-form">
      <input type="hidden" name="id" value={id} />
      <label className="field">
        <span className="field__label">Vorderseite</span>
        <textarea name="front" rows={2} maxLength={500} defaultValue={front} required />
        <FieldError msg={e.front} />
      </label>
      <label className="field">
        <span className="field__label">Rückseite</span>
        <textarea name="back" rows={3} maxLength={2000} defaultValue={back} required />
        <FieldError msg={e.back} />
      </label>
      <div className="form-actions">
        <FormMessage state={state} />
        <SubmitButton>Speichern</SubmitButton>
      </div>
    </form>
  );
}
