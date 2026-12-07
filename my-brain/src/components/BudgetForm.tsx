"use client";

import { useActionState } from "react";
import { saveBudgetAction, saveDefaultModelAction } from "@/lib/actions/conversations";
import { FieldError, FormMessage } from "./FieldError";
import { SubmitButton } from "./ConfirmSubmit";

export function BudgetForm({ budget }: { budget: number }) {
  const [state, action] = useActionState(saveBudgetAction, undefined);
  return (
    <form action={action} className="budget-form">
      <label className="field">
        <span className="field__label">Monatslimit in US-Dollar</span>
        <input name="budget" inputMode="decimal" defaultValue={budget.toLocaleString("de-DE")} required />
        <FieldError msg={state?.errors?.budget} />
      </label>
      <div className="form-actions">
        <FormMessage state={state} />
        <SubmitButton>Limit speichern</SubmitButton>
      </div>
    </form>
  );
}

export function DefaultModelForm({ value }: { value: string }) {
  const [state, action] = useActionState(saveDefaultModelAction, undefined);
  return (
    <form action={action} className="budget-form">
      <label className="field">
        <span className="field__label">Vorauswahl beim Fragen und Lernen</span>
        <select name="defaultModel" defaultValue={value}>
          <option value="auto">Automatisch (Fragen: je nach Schwierigkeit · Lernen: Opus)</option>
          <option value="opus">Immer Opus – beste Qualität, höhere Kosten</option>
          <option value="sonnet">Immer Sonnet</option>
          <option value="haiku">Immer Haiku – am günstigsten</option>
        </select>
        <FieldError msg={state?.errors?.defaultModel} />
      </label>
      <div className="form-actions">
        <FormMessage state={state} />
        <SubmitButton>Vorauswahl speichern</SubmitButton>
      </div>
    </form>
  );
}
