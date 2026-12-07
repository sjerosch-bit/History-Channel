import { AppShell } from "@/components/AppShell";
import { requireSession } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { listSubjects } from "@/lib/repositories/subjects";

// Persönliche Daten: immer pro Anfrage rendern, nie zwischenspeichern.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  const subjects = await listSubjects(await getDb());
  return (
    <AppShell subjects={subjects.map(({ id, name, color, icon }) => ({ id, name, color, icon }))}>
      {children}
    </AppShell>
  );
}
