"use client";

import { useActionState } from "react";
import { saveSettingsAction } from "@/lib/actions/settings";
import type { Settings } from "@/lib/repositories/settings";
import { FieldError, FormMessage } from "./FieldError";
import { SubmitButton } from "./ConfirmSubmit";

export function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action] = useActionState(saveSettingsAction, undefined);
  const e = state?.errors ?? {};
  return (
    <form action={action} className="card form">
      <h2 className="h3">Persönliches</h2>
      <div className="form-row form-row--2">
        <label className="field">
          <span className="field__label">Dein Vorname</span>
          <input name="studentName" defaultValue={settings.studentName} maxLength={40} placeholder="für die Begrüßung" autoComplete="given-name" />
          <FieldError msg={e.studentName} />
        </label>
        <label className="field">
          <span className="field__label">Datum der ersten Abiturprüfung</span>
          <input type="date" name="abiturDate" defaultValue={settings.abiturDate} />
          <FieldError msg={e.abiturDate} />
        </label>
      </div>
      <div className="form-actions">
        <FormMessage state={state} />
        <SubmitButton>Speichern</SubmitButton>
      </div>
    </form>
  );
}
