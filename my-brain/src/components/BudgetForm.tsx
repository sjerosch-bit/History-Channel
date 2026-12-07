"use client";

import { useActionState } from "react";
import { saveBudgetAction } from "@/lib/actions/conversations";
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
