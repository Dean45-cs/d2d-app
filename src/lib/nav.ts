import type { PermissionSet } from "./permission-definitions";
import type { AreaId } from "./preferences";
import type { Role } from "./types";

/*
 * Informationsarchitektur der App - an einer Stelle: fuenf Bereiche, jeder
 * mit seinen Unterseiten. Bewusst ohne "use client": die Navigation entsteht
 * auf dem Server und geht als Prop an Seitenleiste und Bereichsleiste.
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
  | "external"
  | "qr"
  | "academy"
  | "play"
  | "info"
  | "trash";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  /** Weitere Pfade, die zu diesem Punkt gehoeren (Markierung). */
  match?: string[];
  /** Bereich, der sich in den Einstellungen ausblenden laesst (data-area). */
  area?: AreaId;
  /** Gruppe in der Spalte der Einstellungen ("Ich", "App", "Verwaltung"). */
  group?: string;
  /** Fremde Seite (Tarifrechner des Partners) - oeffnet in einem neuen Fenster. */
  external?: boolean;
}

/** Tarifrechner des Partners - dort wird der Auftrag aufgenommen und unterschrieben. */
export const TARIFRECHNER_URL = process.env.NEXT_PUBLIC_TARIFRECHNER_URL ?? "https://stromundgasportal.de/eingabe/";

export type AreaKey = "heute" | "gebiete" | "kunden" | "team" | "einstellungen";

/** Einer der fuenf Bereiche der Seitenleiste - mit seinen Unterseiten. */
export interface Area {
  key: AreaKey;
  label: string;
  icon: IconName;
  /** Wohin ein Tipp in der Seitenleiste fuehrt. */
  href: string;
  /** Unterseiten: als Reiter oben (tabs) oder als Spalte daneben (column). */
  items: NavItem[];
  layout: "tabs" | "column";
  /** Laesst sich unter Einstellungen > Bereiche ausblenden. */
  hideable?: AreaId;
}

export interface Navigation {
  /** Die fuenf Bereiche - Seitenleiste, Bereichsleiste und Einstellungen lesen dieselbe Liste. */
  areas: Area[];
  /** Verwaltung - die Seiten fuer die Leitung (in der Spalte der Einstellungen). */
  admin: NavItem[];
  /** Alles Erreichbare, flach. */
  items: NavItem[];
}

/*
 * Fuenf Bereiche, fuer jede Rolle gleich gebaut - der Inhalt passt sich an:
 *   Heute          Uebersicht bzw. Meine Zahlen, Termine
 *   Gebiete        Gebiete und Karte; die Tuer selbst ist der Arbeitsmodus
 *   Kunden         Kunden, Tarifvergleich, Energiepreise
 *   Team           Feed, Rangliste, Erfolge, Karriere, Provisionen, Akademie
 *   Einstellungen  Profil, App, Verwaltung - alles in einer Spalte
 * Der Arbeitsmodus steht zusaetzlich als Hauptaktion ganz oben.
 */
export function navigation(role: Role, rights: PermissionSet, userId?: number): Navigation {
  const reports = rights["reports.team"];
  const me = userId ? `/profil/${userId}` : null;

  /* ------------------------------- Heute ------------------------------- */
  const start: NavItem = { href: "/start", label: reports ? "Übersicht" : "Meine Zahlen", icon: "chart" };
  const termine: NavItem = {
    href: "/termine",
    label: rights["appointments.team"] ? "Termine" : "Meine Termine",
    icon: "calendar",
  };

  /* ------------------------------ Gebiete ------------------------------ */
  const gebiete: NavItem = {
    href: "/gebiete",
    label: rights["territories.view_all"] ? "Gebiete" : "Meine Gebiete",
    icon: "map",
  };
  // Der eine Ort fuer die Tuer: Klinken mit Schicht, Liste und Karte. "/tour" leitet dorthin.
  const arbeit: NavItem = { href: "/arbeit", label: "Arbeitsmodus", icon: "play", match: ["/tour"] };

  /* ------------------------------ Kunden ------------------------------- */
  const kunden: NavItem[] = rights["customers.manage"] ? [{ href: "/kunden", label: "Kunden", icon: "contacts" }] : [];
  const vergleich: NavItem = { href: "/tarifvergleich", label: "Tarifvergleich", icon: "calculator" };
  const rechner: NavItem = { href: TARIFRECHNER_URL, label: "Tarifrechner", icon: "external", external: true };
  const preise: NavItem = { href: "/karte", label: "Energiepreise", icon: "bolt" };

  /* ------------------------------- Team -------------------------------- */
  const feed: NavItem = { href: "/team", label: "Feed", icon: "comment", match: ["/profil/"] };
  const rangliste: NavItem = { href: "/team/rangliste", label: "Rangliste", icon: "trophy" };
  const erfolge: NavItem = { href: "/team/erfolge", label: "Erfolge", icon: "sparkles" };
  const stufen: NavItem = { href: "/team/stufen", label: "Karriere", icon: "pyramid" };
  // Provisionsliste: jede Person sieht ihre eigene; die Geschaeftsfuehrung mit dem Verwaltungsrecht.
  const provisionen: NavItem[] =
    role !== "LEADER" || rights["commissions.manage"] ? [{ href: "/provisionen", label: "Provisionen", icon: "euro" }] : [];
  const akademie: NavItem = { href: "/akademie", label: "Akademie", icon: "academy" };

  /* --------------------------- Einstellungen --------------------------- */
  const ich: NavItem[] = [
    { href: "/profil", label: "Profil", icon: "profile", group: "Ich", match: me ? [me, `${me}/abos`] : [] },
    { href: "/profil/visitenkarte", label: "Visitenkarte", icon: "qr", group: "Ich" },
    { href: "/profil/einfuehrung", label: "Einführung", icon: "play", group: "Ich" },
    // Alle Erklaerungen der App zum Nachlesen - auch wenn die (i) ausgeschaltet sind.
    { href: "/hilfe", label: "Hilfe", icon: "info", group: "Ich" },
  ];
  const app: NavItem[] = [
    { href: "/einstellungen", label: "Allgemein", icon: "cog", group: "App" },
    { href: "/einstellungen/darstellung", label: "Darstellung", icon: "sparkles", group: "App" },
    { href: "/einstellungen/klinken", label: "Arbeitsmodus", icon: "door", group: "App" },
    { href: "/einstellungen/karte", label: "Karte", icon: "map", group: "App" },
    { href: "/einstellungen/bereiche", label: "Bereiche", icon: "list", group: "App" },
    { href: "/einstellungen/ziele", label: "Ziele", icon: "trophy", group: "App" },
    { href: "/einstellungen/mitteilungen", label: "Mitteilungen", icon: "comment", group: "App" },
  ];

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
      ? [{ href: "/einstellungen/energie", label: "Energie & Tarif", icon: "bolt" as const }]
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
  ].map((item) => ({ ...item, group: "Verwaltung" }));

  const areas: Area[] = [
    { key: "heute", label: "Heute", icon: "chart", href: "/start", items: [start, termine], layout: "tabs" },
    { key: "gebiete", label: "Gebiete", icon: "map", href: "/gebiete", items: [gebiete, arbeit], layout: "tabs" },
    {
      key: "kunden",
      label: "Kunden",
      icon: "contacts",
      href: kunden[0]?.href ?? vergleich.href,
      items: [...kunden, vergleich, preise, rechner],
      layout: "tabs",
    },
    {
      key: "team",
      label: "Team",
      icon: "team",
      href: "/team",
      items: [feed, rangliste, erfolge, stufen, ...provisionen, akademie],
      layout: "tabs",
      hideable: "team",
    },
    {
      key: "einstellungen",
      label: "Einstellungen",
      icon: "cog",
      href: "/profil",
      // "/verwaltung" war der Ordner der Leitung - er fuehrt jetzt hierher.
      items: [...ich, ...app, ...admin],
      layout: "column",
    },
  ];

  return {
    areas,
    admin,
    items: areas.flatMap((area) => area.items),
  };
}

/** Der Bereich zu einem Pfad - der genaueste Treffer ueber alle Unterseiten gewinnt. */
export function activeArea(areas: Area[], pathname: string): { area: Area; href: string } | null {
  const href = activeHref(
    areas.flatMap((area) => area.items),
    pathname,
  );
  if (!href) return null;
  const area = areas.find((candidate) => candidate.items.some((item) => item.href === href));
  return area ? { area, href } : null;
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
