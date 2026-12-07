"use client";

import { useActionState } from "react";
import { loginAction } from "@/lib/actions/auth";
import { SubmitButton } from "@/components/ConfirmSubmit";

export function LoginForm() {
  const [state, action] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="form">
      <label className="field">
        <span className="field__label">Passwort</span>
        <input type="password" name="password" required autoComplete="current-password" autoFocus aria-invalid={!!state?.error} />
      </label>
      {state?.error && <p className="field-error" role="alert">{state.error}</p>}
      <SubmitButton className="btn btn--primary btn--block">Anmelden</SubmitButton>
    </form>
  );
}
