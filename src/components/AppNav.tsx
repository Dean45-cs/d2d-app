"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useState, type ReactNode } from "react";
import { IconLogout, IconPlay, IconSidebar } from "./icons";
import { Logo } from "./Logo";
import { Avatar } from "./ui";
import { NAV_ICONS } from "./nav-icons";
import { activeArea, type Area, type NavItem } from "@/lib/nav";
import { forgetPushDevice } from "@/lib/push-client";
import { fetchWithTimeout, flush } from "@/lib/offline-queue";
import { clearOfflinePages } from "@/lib/offline-pages";
import { useToast } from "./Toast";

export interface NavUser {
  id: number;
  name: string;
  email: string;
  roleLabel: string;
  avatar: string | null;
}

/**
 * Abmelden und zurueck zur Anmeldung - von ueberall gleich. Ohne Netz geht
 * das nicht: die Sitzung bliebe auf dem Server bestehen, obwohl die App
 * "abgemeldet" zeigt. Dann lieber ehrlich sagen und angemeldet bleiben.
 */
export function useLogout(userId: number) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const logout = useCallback(async () => {
    setBusy(true);
    try {
      // Wartende Eintraege noch mit dieser Anmeldung senden - danach fehlt sie dafuer.
      await flush(userId).catch(() => undefined);
      // Erst das Geraet fuer Push abmelden - danach fehlt dafuer die Anmeldung.
      await forgetPushDevice().catch(() => undefined);
      const response = await fetchWithTimeout("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error(`Abmelden: ${response.status}`);
    } catch {
      setBusy(false);
      toast("Abmelden braucht Verbindung – bitte bei Empfang erneut tippen");
      return;
    }
    await clearOfflinePages();
    router.push("/login");
    router.refresh();
  }, [router, toast, userId]);
  return { logout, busy };
}

/* ------------------------------------------------------------------------ */
/*            Seitenleiste: fuenf Bereiche, einklappbar zur Zeichenleiste     */
/* ------------------------------------------------------------------------ */

const SIDEBAR_COOKIE = "cs_sidebar";

export function Sidebar({ areas, user }: { areas: Area[]; user: NavUser }) {
  const pathname = usePathname();
  const { logout, busy } = useLogout(user.id);
  const current = activeArea(areas, pathname)?.area.key ?? null;

  function toggle() {
    const shell = document.querySelector<HTMLElement>(".shell");
    if (!shell) return;
    // Was gerade zu sehen ist, nicht was eingestellt ist: "auto" ist je nach Breite mal so, mal so.
    const style = getComputedStyle(shell);
    const expanded = parseFloat(style.getPropertyValue("--shell-offset")) > parseFloat(style.getPropertyValue("--rail-w"));
    const next = expanded ? "rail" : "full";
    shell.dataset.sidebar = next;
    document.cookie = `${SIDEBAR_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <aside className="sidebar glass" aria-label="Seitenleiste">
      <div className="flex h-14 shrink-0 items-center gap-2 px-3">
        <Link href="/" className="rail-hide min-w-0 flex-1 rounded-lg px-1" aria-label="Carlsson Energie – Start">
          <Logo size={36} />
        </Link>
        <button type="button" onClick={toggle} className="icon-btn" aria-label="Seitenleiste ein- oder ausklappen">
          <IconSidebar className="h-[22px] w-[22px]" />
        </button>
      </div>

      {/* Die Hauptaktion der App: raus an die Tuer. Ein Tipp, von ueberall. */}
      <div className="px-3 pb-3">
        <Link href="/arbeit" className="sidebar-go" title="Arbeitsmodus">
          <IconPlay className="h-5 w-5 shrink-0" />
          <span className="sidebar-text">Arbeitsmodus</span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 pb-4" aria-label="Hauptnavigation">
        <ul className="space-y-1">
          {areas
            .filter((area) => area.key !== "einstellungen")
            .map((area) => (
              <SidebarLink key={area.key} area={area} active={current === area.key} />
            ))}
        </ul>
      </nav>

      <div className="shrink-0 space-y-1 border-t border-separator p-3">
        {areas
          .filter((area) => area.key === "einstellungen")
          .map((area) => (
            <ul key={area.key}>
              <SidebarLink area={area} active={current === area.key} />
            </ul>
          ))}
        <div className="flex items-center gap-1">
          <Link
            href="/profil"
            className="sidebar-item min-w-0 flex-1"
            title={user.name}
            aria-label={`${user.name} – Profil`}
          >
            <span className="sidebar-avatar grid place-items-center">
              <Avatar name={user.name} src={user.avatar} size={26} />
            </span>
            <span className="sidebar-text min-w-0">
              <span className="block truncate text-subhead font-semibold">{user.name}</span>
              <span className="block truncate text-caption text-muted">{user.roleLabel}</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            disabled={busy}
            className="icon-btn rail-hide"
            aria-label="Abmelden"
            title="Abmelden"
          >
            <IconLogout className="h-5 w-5" />
          </button>
        </div>
      </div>
    </aside>
  );
}

function SidebarLink({ area, active }: { area: Area; active: boolean }) {
  const icons = NAV_ICONS[area.icon];
  const Icon = active ? icons.fill : icons.line;
  return (
    <li data-area={area.hideable}>
      <Link href={area.href} aria-current={active ? "page" : undefined} className="sidebar-item" title={area.label}>
        <Icon />
        <span className="sidebar-text">{area.label}</span>
      </Link>
    </li>
  );
}

/* ------------------------------------------------------------------------ */
/*      Bereichsrahmen: jede Seite steht im selben Rahmen ihres Bereichs     */
/* ------------------------------------------------------------------------ */

/**
 * Jeder Bereich sieht gleich aus: oben sein Name und die Unterseiten als
 * Reiter - bei den Einstellungen eine Spalte daneben, wie auf dem Mac. So
 * findet man alles an derselben Stelle, auf iPad wie auf dem MacBook.
 */
export function AreaFrame({ areas, children }: { areas: Area[]; children: ReactNode }) {
  const pathname = usePathname();
  const found = activeArea(areas, pathname);
  if (!found) return <>{children}</>;
  const { area, href } = found;

  if (area.layout === "column") {
    return (
      <div className="settings-frame">
        <SettingsColumn area={area} active={href} />
        <div className="settings-content min-w-0">{children}</div>
      </div>
    );
  }

  return (
    <>
      <div className="areabar" data-area={area.hideable}>
        <p className="areabar-title">{area.label}</p>
        {area.items.length > 1 && (
          <nav className="areabar-tabs" aria-label={area.label}>
            {area.items.map((item) => (
              <AreaTab key={item.href} item={item} active={item.href === href} />
            ))}
          </nav>
        )}
      </div>
      {children}
    </>
  );
}

function AreaTab({ item, active }: { item: NavItem; active: boolean }) {
  const icons = NAV_ICONS[item.icon];
  const Icon = active ? icons.fill : icons.line;
  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className="areabar-tab">
        <Icon className="h-[18px] w-[18px] shrink-0" />
        {item.label}
      </a>
    );
  }
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`areabar-tab ${item.href === "/arbeit" ? "areabar-tab-go" : ""}`}
    >
      <Icon className="h-[18px] w-[18px] shrink-0" />
      {item.label}
    </Link>
  );
}

/** Alle Einstellungen in einer Spalte - Ich, App, Verwaltung. */
function SettingsColumn({ area, active }: { area: Area; active: string }) {
  const groups: Array<{ title: string; items: NavItem[] }> = [];
  for (const item of area.items) {
    const title = item.group ?? "";
    const group = groups.find((entry) => entry.title === title);
    if (group) group.items.push(item);
    else groups.push({ title, items: [item] });
  }
  return (
    <nav className="settings-nav" aria-label={area.label}>
      <p className="areabar-title px-2 pb-2">{area.label}</p>
      {groups.map((group) => (
        <div key={group.title} className="settings-group">
          {group.title && <p className="settings-heading">{group.title}</p>}
          <ul>
            {group.items.map((item) => {
              const isActive = item.href === active;
              const icons = NAV_ICONS[item.icon];
              const Icon = isActive ? icons.fill : icons.line;
              return (
                <li key={item.href}>
                  <Link href={item.href} aria-current={isActive ? "page" : undefined} className="settings-item">
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
