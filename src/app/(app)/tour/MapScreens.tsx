"use client";

import type { ReactNode } from "react";
import { IconCalendar, IconChevronDown, IconChevronLeft, IconCrosshair, IconList, IconMap, IconNavigate, IconPencil } from "@/components/icons";
import { Info } from "@/components/Info";
import { QueueBadge } from "./TourHeader";
import type { LegendState } from "./TourClient";

/*
 * Die zwei Bildschirme des Arbeitsmodus auf dem iPad:
 *
 *  - Karte: das Gebiet in 3D. Oben, wo man ist (Strasse, wie viel offen) -
 *    ein Tipp wechselt die Strasse. Unten ein Knopf zur naechsten offenen Tuer.
 *  - Haus: was man an dieser einen Tuer braucht. Zurueck zur Karte steht
 *    gross oben links, die vier Ergebnisse unten im Daumenbereich.
 */

/* Legende: dieselben Kreise wie auf der Karte, ohne Nummer. Erledigt und gesperrt erklaeren sich selbst. */
const LEGEND: Array<{ state: LegendState; label: string }> = [
  { state: "open", label: "Offen" },
  { state: "retry", label: "Nochmal" },
  { state: "appointment", label: "Termin" },
  { state: "sale", label: "Abschluss" },
];

/** Die Bedienung ueber der Karte. */
export function MapOverlay({
  territory,
  street,
  open,
  total,
  onStreet,
  hiddenStates,
  counts = {},
  onToggleState,
  appointment,
  online,
  pendingCount,
  onDay,
  tools,
  next,
  onList,
}: {
  territory: string;
  street: string | null;
  open: number;
  total: number;
  onStreet: () => void;
  /** Legende als Filter: ausgeblendete Staende. */
  hiddenStates: ReadonlySet<LegendState>;
  /** Tueren der Strasse je Stand - stehen rechts in der Legende. */
  counts?: Partial<Record<LegendState, number>>;
  onToggleState: (state: LegendState) => void;
  /** Der naechste faellige Termin - ein Tipp oeffnet das Haus. */
  appointment: { label: string; onClick: () => void } | null;
  online: boolean;
  pendingCount: number;
  onDay: () => void;
  tools: ReactNode;
  /** Die eine Hauptaktion: naechste offene Tuer - oder, wenn die Strasse fertig ist, die naechste Strasse. */
  next: { label: string; busy?: boolean; icon: "nearby" | "street"; onClick: () => void } | null;
  onList: (() => void) | null;
}) {
  return (
    <>
      {/* Strasse und ihre Werkzeuge stehen zusammen links - rechts oben gehoert der Leiste des Arbeitsmodus. */}
      <div className="map-overlay-top">
        <div className="flex min-w-0 flex-col items-start gap-2">
          <div className="flex min-w-0 items-start gap-2">
            <button type="button" className="map-panel map-street" onClick={onStreet} aria-label="Straße wechseln">
              <span className="block truncate text-footnote text-ink-2">{territory}</span>
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-title-3">{street ?? "Straße wählen"}</span>
                <IconChevronDown className="h-5 w-5 shrink-0 text-accent-ink" />
              </span>
              {street && total > 0 && (
                <span className="block text-subhead text-ink-2">
                  {open === 0 ? `Alle ${total} angetroffen` : `${open} von ${total} offen`}
                </span>
              )}
            </button>
            <div className="map-panel map-tools">
              <QueueBadge online={online} pendingCount={pendingCount} onClick={onDay} />
              {tools}
            </div>
          </div>
          {appointment && (
            <button type="button" className="map-panel map-pill" onClick={appointment.onClick}>
              <IconCalendar className="h-4 w-4 shrink-0" />
              <span className="truncate">{appointment.label}</span>
            </button>
          )}
        </div>
      </div>

      <ul className="map-panel map-legend" aria-label="Legende – antippen blendet aus und ein">
        {LEGEND.map((item) => {
          const shown = !hiddenStates.has(item.state);
          return (
            <li key={item.state}>
              <button
                type="button"
                className="map-legend-item"
                aria-pressed={shown}
                onClick={() => onToggleState(item.state)}
              >
                <span className="map-door map-legend-door" data-state={item.state} aria-hidden="true" />
                {item.label}
                {street && <span className="map-legend-count">{counts[item.state] ?? 0}</span>}
              </button>
            </li>
          );
        })}
        <li className="flex justify-end">
          <Info id="arbeit.karte" />
        </li>
      </ul>

      <div className="map-overlay-bottom">
        {onList && (
          <button type="button" className="map-panel map-pill" onClick={onList}>
            <IconList className="h-5 w-5" />
            Liste
          </button>
        )}
        {next && (
          <button type="button" className="btn btn-primary btn-lg map-next" disabled={next.busy} onClick={next.onClick}>
            {next.icon === "nearby" ? <IconCrosshair className="h-5 w-5" /> : <IconMap className="h-5 w-5" />}
            {next.label}
          </button>
        )}
      </div>
    </>
  );
}

/** Kopf des Hauses: zurueck zur Karte, die Adresse gross, der Stand in einem Satz. */
export function HouseHeader({
  street,
  number,
  detail,
  onBack,
  onEdit,
  online,
  pendingCount,
  onDay,
  tools,
}: {
  street: string;
  number: string;
  detail: string;
  onBack: () => void;
  onEdit: () => void;
  online: boolean;
  pendingCount: number;
  onDay: () => void;
  tools: ReactNode;
}) {
  return (
    <header className="house-head">
      <div className="flex h-12 items-center gap-2">
        <button type="button" onClick={onBack} className="btn btn-secondary -ml-1 gap-1 pl-3">
          <IconChevronLeft className="h-5 w-5" />
          Karte
        </button>
        <span className="flex-1" />
        <QueueBadge online={online} pendingCount={pendingCount} onClick={onDay} />
        <button type="button" className="btn btn-plain btn-sm" onClick={onEdit}>
          <IconPencil className="h-4 w-4" />
          Haus
        </button>
        {tools}
      </div>
      <p className="mt-4 truncate text-subhead text-ink-2">{street}</p>
      <h1 className="truncate text-large-title">Nr. {number}</h1>
      {detail && <p className="mt-1 text-body text-ink-2">{detail}</p>}
    </header>
  );
}

/**
 * Ein Einfamilienhaus: eine Tuer, also keine Liste - nur, was man vor dem
 * Klingeln wissen will. Die Ergebnisse stehen darunter in der Leiste.
 */
export function HouseFacts({
  status,
  who,
  attempts,
  route,
}: {
  status: string;
  who: string;
  attempts: number;
  route: string | null;
}) {
  return (
    <section>
      <ul className="list">
        <li className="cell">
          <span className="flex-1 text-body">Stand</span>
          <span className="min-w-0 truncate text-right text-body font-semibold">{status}</span>
        </li>
        {who && (
          <li className="cell">
            <span className="flex-1 text-body">Zuletzt</span>
            <span className="min-w-0 truncate text-right text-subhead text-ink-2">{who}</span>
          </li>
        )}
        {attempts > 0 && (
          <li className="cell">
            <span className="flex-1 text-body">Versuche ohne Erfolg</span>
            <span className="text-subhead font-semibold">{attempts}</span>
          </li>
        )}
      </ul>
      {route && (
        <a href={route} target="_blank" rel="noreferrer" className="btn btn-plain mt-2 text-accent-ink">
          <IconNavigate className="h-5 w-5" />
          Route zum Haus
        </a>
      )}
    </section>
  );
}
