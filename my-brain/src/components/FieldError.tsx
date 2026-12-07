export function FieldError({ msg, id }: { msg?: string; id?: string }) {
  if (!msg) return null;
  return <p className="field-error" id={id} role="alert">{msg}</p>;
}

export function FormMessage({ state }: { state?: { ok?: boolean; message?: string } }) {
  if (!state?.message) return null;
  return <p className={state.ok ? "form-msg form-msg--ok" : "form-msg"} role="status">{state.message}</p>;
}
