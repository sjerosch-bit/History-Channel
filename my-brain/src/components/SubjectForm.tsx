"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { COLOR_KEYS, LEVELS, SUBJECT_COLORS, SUBJECT_ICONS, type SubjectColor } from "@/lib/catalog";
import type { FormState } from "@/lib/actions/types";
import type { Subject } from "@/lib/repositories/subjects";
import { FieldError } from "./FieldError";
import { Icon } from "./Icon";
import { SubmitButton } from "./ConfirmSubmit";

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  subject?: Subject;
  cancelHref: string;
};

export function SubjectForm({ action, subject, cancelHref }: Props) {
  const [state, formAction] = useActionState(action, undefined);
  const [color, setColor] = useState<SubjectColor>(subject?.color ?? "indigo");
  const e = state?.errors ?? {};
  return (
    <form action={formAction} className="card form" noValidate>
      {subject && <input type="hidden" name="id" value={subject.id} />}

      <div className="form-row form-row--2">
        <label className="field">
          <span className="field__label">Name des Fachs *</span>
          <input name="name" defaultValue={subject?.name} required maxLength={60} placeholder="z. B. Mathematik" aria-invalid={!!e.name} autoComplete="off" />
          <FieldError msg={e.name} />
        </label>
        <label className="field">
          <span className="field__label">Kürzel</span>
          <input name="shortName" defaultValue={subject?.shortName} maxLength={6} placeholder="automatisch" autoComplete="off" />
          <FieldError msg={e.shortName} />
        </label>
      </div>

      <div className="form-row form-row--3">
        <label className="field">
          <span className="field__label">Kursart</span>
          <select name="level" defaultValue={subject?.level ?? "none"}>
            {Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="field__label">Abiturprüfungsfach</span>
          <select name="examNumber" defaultValue={subject?.examNumber ?? ""}>
            <option value="">Kein Prüfungsfach</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}. Prüfungsfach</option>)}
          </select>
          <FieldError msg={e.examNumber} />
        </label>
        <label className="field">
          <span className="field__label">Lehrkraft</span>
          <input name="teacher" defaultValue={subject?.teacher} maxLength={80} placeholder="optional" autoComplete="off" />
          <FieldError msg={e.teacher} />
        </label>
      </div>

      <fieldset className="field">
        <legend className="field__label">Farbe</legend>
        <div className="swatches">
          {COLOR_KEYS.map((c) => (
            <label key={c} className="swatch" style={{ ["--swatch" as string]: SUBJECT_COLORS[c] }} title={c}>
              <input type="radio" name="color" value={c} checked={color === c} onChange={() => setColor(c)} aria-label={`Farbe ${c}`} />
              <span />
            </label>
          ))}
        </div>
        <FieldError msg={e.color} />
      </fieldset>

      <fieldset className="field">
        <legend className="field__label">Symbol</legend>
        <div className="icon-picker" style={{ ["--pick" as string]: SUBJECT_COLORS[color] }}>
          {SUBJECT_ICONS.map((i) => (
            <label key={i} className="icon-pick" title={i}>
              <input type="radio" name="icon" value={i} defaultChecked={(subject?.icon ?? "book") === i} aria-label={`Symbol ${i}`} />
              <span><Icon name={i} size={22} /></span>
            </label>
          ))}
        </div>
        <FieldError msg={e.icon} />
      </fieldset>

      <label className="field">
        <span className="field__label">Beschreibung / Notizen</span>
        <textarea name="description" defaultValue={subject?.description} maxLength={500} rows={3} placeholder="optional, z. B. Schwerpunkte oder Klausurtermine" />
        <FieldError msg={e.description} />
      </label>

      <div className="form-actions">
        <Link href={cancelHref} className="btn btn--ghost">Abbrechen</Link>
        <SubmitButton>{subject ? "Änderungen speichern" : "Fach anlegen"}</SubmitButton>
      </div>
    </form>
  );
}
