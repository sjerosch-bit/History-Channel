"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { SubjectColor } from "@/lib/catalog";
import { logoutAction } from "@/lib/actions/auth";
import { Icon } from "./Icon";
import { SubjectBadge } from "./SubjectBadge";

export type NavSubject = { id: string; name: string; color: SubjectColor; icon: string };

const NAV: { href: string; label: string; icon: string; short?: string }[] = [
  { href: "/", label: "Dashboard", icon: "home" },
  { href: "/faecher", label: "Fächer", icon: "grid" },
  { href: "/fragen", label: "Fragen", icon: "sparkles" },
  { href: "/lernen", label: "Lernen", icon: "book" },
  { href: "/unterlagen", label: "Unterlagen", icon: "folder" },
  { href: "/einstellungen", label: "Einstellungen", short: "Optionen", icon: "settings" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ subjects, children }: { subjects: NavSubject[]; children: ReactNode }) {
  const pathname = usePathname();
  const onSubjectPage = subjects.some((s) => isActive(pathname, `/faecher/${s.id}`));
  const navActive = (href: string) => isActive(pathname, href) && !(href === "/faecher" && onSubjectPage);
  return (
    <div className="shell">
      <aside className="sidebar" aria-label="Hauptnavigation">
        <Link href="/" className="brand">
          <span className="brand__mark"><Icon name="brain" size={22} /></span>
          <span className="brand__text">MY BRAIN</span>
        </Link>
        <nav className="sidebar__nav">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="navlink" aria-current={navActive(n.href) ? "page" : undefined}>
              <Icon name={n.icon} />
              <span>{n.label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar__section">
          <div className="sidebar__heading">
            <span>Meine Fächer</span>
            <Link href="/faecher/neu" className="icon-btn icon-btn--sm" aria-label="Neues Fach" title="Neues Fach"><Icon name="plus" size={16} /></Link>
          </div>
          <div className="sidebar__subjects">
            {subjects.length === 0 && <p className="muted small sidebar__empty">Noch keine Fächer.</p>}
            {subjects.map((s) => (
              <Link key={s.id} href={`/faecher/${s.id}`} className="navlink navlink--subject" aria-current={isActive(pathname, `/faecher/${s.id}`) ? "page" : undefined}>
                <SubjectBadge color={s.color} icon={s.icon} size={28} />
                <span className="truncate">{s.name}</span>
              </Link>
            ))}
          </div>
        </div>
        <form action={logoutAction} className="sidebar__footer">
          <button type="submit" className="navlink navlink--button"><Icon name="logout" /><span>Abmelden</span></button>
        </form>
      </aside>

      <header className="topbar">
        <Link href="/" className="brand">
          <span className="brand__mark"><Icon name="brain" size={20} /></span>
          <span className="brand__text">MY BRAIN</span>
        </Link>
      </header>

      <main className="main" id="main">{children}</main>

      <nav className="tabbar" aria-label="Hauptnavigation (mobil)">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="tab" aria-current={isActive(pathname, n.href) ? "page" : undefined}>
            <Icon name={n.icon} size={22} />
            {n.short ? (
              <>
                <span className="tab__long">{n.label}</span>
                <span className="tab__short" aria-hidden="true">{n.short}</span>
              </>
            ) : <span>{n.label}</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
}
