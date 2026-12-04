import type { PermissionSet } from "./permission-definitions";
import type { AreaId } from "./preferences";
import type { Role } from "./types";

/*
 * Informationsarchitektur der App - an einer Stelle.
 *
 * Fuenf Ziele, nach Rolle und Rechten zugeschnitten:
 *   Uebersicht (Zahlen, Termine, Team)  - nur mit "reports.team"
 *   Klinken    (die Tuer; Termine fuer den Vertrieb)
 *   Karte      (Gebiete und Energiepreise als zwei Ansichten)
 *   Team       (Feed, Rangliste, Erfolge, Stufen, Profile der Kollegen)
 *   Profil     (Konto, Benachrichtigungen, Verwaltung)
 *
 * Bewusst ohne "use client": die Navigation entsteht auf dem Server und
 * geht als Prop an die Leisten.
 */

export type IconName =
  | "chart"
  | "door"
  | "map"
  | "team"
  | "profile"
  | "calendar"
  | "contacts"
  | "bolt"
  | "comment"
  | "trophy"
  | "sparkles"
  | "pyramid"
  | "users"
  | "invite"
  | "shield"
  | "list"
  | "cog"
  | "euro"
  | "calculator"
  | "qr"
  | "academy"
  | "play"
  | "trash";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Weitere Pfade, die zu diesem Punkt gehoeren (Reiter-Markierung). */
  match?: string[];
  /** Bereich, der sich in den Einstellungen ausblenden laesst (data-area). */
  area?: AreaId;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
  /** Der ganze Abschnitt laesst sich ausblenden (Einstellungen -> Bereiche). */
  area?: AreaId;
}

export interface Navigation {
  /** Reiterleiste auf dem Handy - hoechstens fuenf. */
  tabs: NavItem[];
  /** Seitenleiste auf iPad und Rechner, in Abschnitten. */
  sidebar: NavSection[];
  /** Verwaltung - gesammelt auf einer Seite (/verwaltung), dorthin fuehrt ein Eintrag. */
  admin: NavItem[];
  /** Alles Erreichbare, flach. */
  items: NavItem[];
}

export function navigation(role: Role, rights: PermissionSet, userId?: number): Navigation {
  const reports = rights["reports.team"];
  // Eigenes Profil, eigene Visitenkarte und die Einfuehrung gehoeren zum Reiter "Profil" - fremde Profile zum Team.
  const own = ["/profil/visitenkarte", "/profil/einfuehrung"];
  const me = userId ? [`/profil/${userId}`, ...own] : own;

  const start: NavItem = {
    href: "/start",
    label: reports ? "Übersicht" : "Meine Zahlen",
    icon: "chart",
    match: reports ? ["/termine"] : [],
    // Ohne Teamrecht ist es "Meine Zahlen" im Profil - kein eigener Bereich.
    area: reports ? "start" : undefined,
  };
  const tour: NavItem = { href: "/tour", label: "Klinken", icon: "door", match: reports ? [] : ["/termine"] };
  // Arbeitsmodus: die Schicht im Vollbild - Tuer, eigener Stand und Team, sonst nichts.
  const arbeit: NavItem = { href: "/arbeit", label: "Arbeitsmodus", icon: "play" };
  const termine: NavItem = {
    href: "/termine",
    label: rights["appointments.team"] ? "Termine" : "Meine Termine",
    icon: "calendar",
  };
  // Kundenliste: wer hinter den Abschluessen steht, fuer den Anruf nach Vertragsende.
  const kunden: NavItem[] = rights["customers.manage"] ? [{ href: "/kunden", label: "Kunden", icon: "contacts" }] : [];
  // Provisionsliste: welcher Tarif wie viel bringt - jede Person sieht ihre eigene.
  // Die Geschaeftsfuehrung bekommt die Admin-Provision; eine Liste hat sie nur mit dem Verwaltungsrecht.
  const provisionen: NavItem[] =
    role !== "LEADER" || rights["commissions.manage"] ? [{ href: "/provisionen", label: "Provisionen", icon: "euro" }] : [];
  // Tarifvergleich ueber die Laufzeit - beim Klinken als Blatt, hier als eigene Seite.
  const vergleich: NavItem = { href: "/tarifvergleich", label: "Tarifvergleich", icon: "calculator" };
  // Akademie: Verhaltensstandards lernen, mit Quiz je Modul - fuer alle.
  const akademie: NavItem = { href: "/akademie", label: "Akademie", icon: "academy" };
  const gebiete: NavItem = {
    href: "/gebiete",
    label: rights["territories.view_all"] ? "Gebiete" : "Meine Gebiete",
    icon: "map",
  };
  const preise: NavItem = { href: "/karte", label: "Preise", icon: "bolt" };
  const feed: NavItem = { href: "/team", label: "Feed", icon: "comment", match: ["/profil/"] };
  const rangliste: NavItem = { href: "/team/rangliste", label: "Rangliste", icon: "trophy" };
  const erfolge: NavItem = { href: "/team/erfolge", label: "Erfolge", icon: "sparkles" };
  // Die Karriereleiter: wer auf welchem Rang steht und was zum naechsten fehlt.
  const stufen: NavItem = { href: "/team/stufen", label: "Karriere", icon: "pyramid" };

  const admin: NavItem[] = [
    ...(rights["team.manage"] || rights["structure.manage"] || rights["team.roles"]
      ? [{ href: "/einstellungen/mitglieder", label: "Mitglieder", icon: "users" as const }]
      : []),
    // Die Kartenlinks des Teams auf einen Blick - zum Drucken oder Verteilen.
    ...(rights["team.manage"]
      ? [{ href: "/einstellungen/visitenkarten", label: "Visitenkarten", icon: "qr" as const }]
      : []),
    ...(rights["invitations.create"] || rights["invitations.approve"]
      ? [{ href: "/einstellungen/einladungen", label: "Einladungen", icon: "invite" as const }]
      : []),
    ...(rights["permissions.manage"]
      ? [{ href: "/einstellungen/rechte", label: "Rechte", icon: "shield" as const }]
      : []),
    ...(rights["settings.reasons"]
      ? [{ href: "/einstellungen/gruende", label: "Ablehnungsgründe", icon: "list" as const }]
      : []),
    ...(rights["energy.reference"] || rights["energy.manage"] || rights["energy.refresh"]
      ? [{ href: "/einstellungen/energie", label: "Energie & Tarif", icon: "cog" as const }]
      : []),
    ...(role === "LEADER" && rights["team.roles"]
      ? [{ href: "/einstellungen/raenge", label: "Ränge", icon: "pyramid" as const }]
      : []),
    ...(rights["commissions.manage"]
      ? [{ href: "/einstellungen/provisionen", label: "Provisionsregeln", icon: "euro" as const }]
      : []),
    // Testdaten loeschen vor dem ersten echten Tag - nur die Geschaeftsfuehrung.
    ...(role === "LEADER" && rights["team.roles"]
      ? [{ href: "/einstellungen/neustart", label: "Startklar machen", icon: "trash" as const }]
      : []),
  ];

  // Die Verwaltung ist ein Ordner: ein Eintrag, dahinter alle Seiten fuer die Leitung.
  const verwaltung: NavItem[] =
    admin.length > 0
      ? [{ href: "/verwaltung", label: "Verwaltung", icon: "cog", match: admin.map((item) => item.href) }]
      : [];

  const tabs: NavItem[] = [
    ...(reports ? [start] : []),
    tour,
    { href: "/gebiete", label: "Karte", icon: "map", match: ["/karte"], area: "map" },
    { href: "/team", label: "Team", icon: "team", match: ["/profil/"], area: "team" },
    // Ohne Teamrecht fuehrt "Meine Zahlen" aus dem Profil - dann bleibt dieser Reiter markiert.
    {
      href: "/profil",
      label: "Profil",
      icon: "profile",
      match: ["/einstellungen", "/verwaltung", "/kunden", "/provisionen", "/tarifvergleich", "/akademie", ...me, ...(reports ? [] : ["/start"])],
    },
  ];

  // Oben, was man jeden Tag braucht; darunter in Gruppen, was man nachschlaegt.
  // Die Verwaltung steht als ein Eintrag ganz unten - nicht acht.
  const sidebar: NavSection[] = [
    { items: [start, arbeit, tour, termine, ...kunden] },
    { title: "Karte", items: [gebiete, preise], area: "map" },
    { title: "Team", items: [feed, rangliste, erfolge, stufen], area: "team" },
    { title: "Werkzeuge", items: [vergleich, ...provisionen, akademie, ...verwaltung] },
  ];

  return {
    tabs,
    sidebar,
    admin,
    items: [start, arbeit, tour, termine, vergleich, ...kunden, ...provisionen, akademie, gebiete, preise, feed, rangliste, erfolge, stufen, ...admin],
  };
}

/** Passt der Pfad zu einem Punkt? Genauer Treffer oder Unterseite. */
function covers(pathname: string, prefix: string): boolean {
  if (prefix.endsWith("/")) return pathname.startsWith(prefix);
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * Der aktive Punkt einer Liste: der genaueste Treffer gewinnt - so ist auf
 * "/team/rangliste" die Rangliste markiert und nicht zusaetzlich der Feed,
 * und das eigene Profil gehoert zum Reiter "Profil", fremde zum Team.
 */
export function activeHref(items: NavItem[], pathname: string): string | null {
  let best: { href: string; length: number } | null = null;
  for (const item of items) {
    for (const prefix of [item.href, ...(item.match ?? [])]) {
      if (!covers(pathname, prefix)) continue;
      const length = prefix.length + (prefix === item.href ? 0.5 : 0);
      if (!best || length > best.length) best = { href: item.href, length };
    }
  }
  return best?.href ?? null;
}
