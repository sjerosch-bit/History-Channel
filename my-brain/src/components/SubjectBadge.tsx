import { SUBJECT_COLORS, type SubjectColor } from "@/lib/catalog";
import { Icon } from "./Icon";

/** Farbiges Fach-Symbol. */
export function SubjectBadge({ color, icon, size = 40 }: { color: SubjectColor; icon: string; size?: number }) {
  const hex = SUBJECT_COLORS[color] ?? SUBJECT_COLORS.slate;
  return (
    <span
      className="subject-badge"
      style={{ width: size, height: size, borderRadius: size * 0.3, background: `${hex}1f`, color: hex }}
    >
      <Icon name={icon} size={Math.round(size * 0.52)} />
    </span>
  );
}
