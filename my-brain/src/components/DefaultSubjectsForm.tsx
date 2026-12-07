"use client";

import { useActionState } from "react";
import { createDefaultSubjectsAction } from "@/lib/actions/subjects";
import { DEFAULT_SUBJECTS, SUBJECT_COLORS } from "@/lib/catalog";
import { FieldError } from "./FieldError";
import { Icon } from "./Icon";
import { SubmitButton } from "./ConfirmSubmit";

const PRESELECTED = new Set(["Deutsch", "Mathematik", "Englisch"]);

export function DefaultSubjectsForm({ existing }: { existing: string[] }) {
  const [state, action] = useActionState(createDefaultSubjectsAction, undefined);
  const have = new Set(existing.map((n) => n.toLowerCase()));
  return (
    <form action={action} className="card form">
      <div>
        <h2 className="h3">Schnellstart: typische Oberstufenfächer</h2>
        <p className="muted">Wähle deine Fächer aus – Farbe und Symbol kannst du danach jederzeit ändern.</p>
      </div>
      <div className="chip-grid">
        {DEFAULT_SUBJECTS.map((s) => {
          const exists = have.has(s.name.toLowerCase());
          return (
            <label key={s.name} className="chip-check" style={{ ["--chip" as string]: SUBJECT_COLORS[s.color] }}>
              <input type="checkbox" name="subject" value={s.name} defaultChecked={!exists && PRESELECTED.has(s.name)} disabled={exists} />
              <span><Icon name={s.icon} size={18} />{s.name}{exists && <em> · vorhanden</em>}</span>
            </label>
          );
        })}
      </div>
      <FieldError msg={state?.errors?.subject} />
      <div className="form-actions">
        <SubmitButton>Ausgewählte Fächer anlegen</SubmitButton>
      </div>
    </form>
  );
}
