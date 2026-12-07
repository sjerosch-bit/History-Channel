"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Submit-Button mit Sicherheitsabfrage (für Löschen u. Ä.). */
export function ConfirmSubmit({ message, className, children, label }: { message: string; className?: string; children: ReactNode; label?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      disabled={pending}
      aria-label={label}
      title={label}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function SubmitButton({ children, className = "btn btn--primary", label }: { children: ReactNode; className?: string; label?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending} aria-label={label} title={label}>
      {children}
    </button>
  );
}
