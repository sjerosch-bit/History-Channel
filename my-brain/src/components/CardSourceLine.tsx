import Link from "next/link";
import type { CardSource } from "@/lib/learn/generate";

/** Quelle einer Karteikarte oder Abfrage-Frage. Nicht wörtlich gefundene Zitate werden offen markiert. */
export function CardSourceLine({ source }: { source: CardSource | null }) {
  if (!source) return null;
  return (
    <p className="small muted card-source">
      Quelle:{" "}
      <Link href={`/dokumente/${source.documentId}${source.locator === "Text" ? "" : `#seite-${source.page}`}`} className="link">
        {source.documentTitle} – {source.locator}
      </Link>
      {source.quote && <> · „{source.quote}“</>}
      {!source.verified && <span className="origin-tag origin-tag--warn" title="Das Zitat wurde nicht wörtlich in der Quelle gefunden – bitte dort nachprüfen.">Zitat ungeprüft</span>}
    </p>
  );
}
