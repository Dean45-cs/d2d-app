"use client";

import { useEffect, useMemo, useState } from "react";
import { Logo } from "@/components/Logo";
import { Avatar, EmptyState, ProgressRing } from "@/components/ui";
import { IconCheck, IconChevronDown, IconChevronRight, IconDoor, IconMap, IconNavigate, IconX } from "@/components/icons";
import { plotColor } from "@/components/map-colors";
import type { LatLng } from "@/lib/geo/area";
import { navigationUrl, type MapConfig, type MapsApp } from "@/lib/map";
import { dueLabel, openLabel } from "@/lib/territory-share";
import type { PublicShare, PublicSharePart, PublicShareStreet } from "@/lib/territory-share-queries";
import { ShareMap, type ShareMapPart } from "./ShareMap";

const STATUS_LABEL: Record<string, string> = {
  OPEN: "Offen",
  ACTIVE: "In Arbeit",
  PAUSED: "Pausiert",
  DONE: "Fertig",
};

/** Merkt sich je Link, welchen Teil man zuletzt gewaehlt hat - meist den eigenen. */
const storageKey = (token: string) => `d2d.share.${token}`;

/**
 * Die geteilte Uebersicht auf dem Handy: oben die Karte ueber die ganze
 * Breite, bei aufgeteilten Gebieten darueber die Teile zum Antippen, darunter
 * der Stand und die Strassen zum Aufklappen. Unten steht fest der Weg zum
 * Start - da, wo der Daumen ist. Alles ohne Anmeldung.
 */
export function ShareView({
  share,
  token,
  checked,
  config,
  mapsApp,
}: {
  share: PublicShare;
  token: string;
  /** "07.12.2026, 21:49 Uhr" - vom Server, damit Server und Browser dasselbe zeigen. */
  checked: string;
  config: MapConfig;
  mapsApp: MapsApp;
}) {
  const group = share.parts.length > 1;
  const [focus, setFocus] = useState<number | null>(group ? null : (share.parts[0]?.id ?? null));
  const [full, setFull] = useState(false);

  // Zuletzt gewaehlten Teil wieder aufschlagen.
  useEffect(() => {
    if (!group) return;
    try {
      const stored = Number(localStorage.getItem(storageKey(token)));
      if (share.parts.some((part) => part.id === stored)) setFocus(stored);
    } catch {
      // Privater Modus ohne Speicher: dann eben "Alle".
    }
  }, [group, share.parts, token]);

  function choose(id: number | null) {
    setFocus(id);
    try {
      if (id === null) localStorage.removeItem(storageKey(token));
      else localStorage.setItem(storageKey(token), String(id));
    } catch {
      // Ohne Speicher gilt die Wahl nur bis zum Schliessen.
    }
  }

  // Vollbild: die Seite dahinter rollt nicht mit.
  useEffect(() => {
    if (!full) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [full]);

  const mapParts = useMemo<ShareMapPart[]>(
    () =>
      share.parts.map((part, index) => ({
        id: part.id,
        index,
        name: group ? `${part.title} · ${part.person || "noch frei"}` : share.name,
        area: part.area,
        houses: part.streetList.flatMap((street) =>
          street.houses.flatMap((house) =>
            house.point ? [{ point: house.point, open: house.open, title: `${street.name} ${house.number}` }] : [],
          ),
        ),
      })),
    [share, group],
  );
  const hasMap = mapParts.some((part) => part.area || part.houses.length > 0);
  const current = share.parts.find((part) => part.id === focus) ?? null;
  const start = current && current.status !== "DONE" && current.start ? current.startPoint : null;
  const startStreet = current?.start ?? "";

  const dues = share.parts.map((part) => part.dueDate);
  const due = dues.every((value) => value === dues[0]) ? dueLabel(dues[0]) : "";
  const line = [share.place, group ? `${share.parts.length} Teile` : null, due ? `bis ${due}` : null]
    .filter(Boolean)
    .join(" · ");

  const map = (cooperative: boolean, className: string) => (
    <ShareMap
      parts={mapParts}
      focus={focus}
      group={group}
      start={start}
      config={config}
      mapsApp={mapsApp}
      cooperative={cooperative}
      className={className}
      onSelect={group ? choose : undefined}
    >
      <button
        type="button"
        className="map-chip pointer-events-auto absolute right-2 top-2 z-[500]"
        onClick={() => setFull(cooperative)}
        aria-label={cooperative ? "Karte im Vollbild" : "Vollbild schließen"}
      >
        {cooperative ? <IconMap className="h-4 w-4" /> : <IconX className="h-4 w-4" />}
        {cooperative ? "Groß" : "Schließen"}
      </button>
    </ShareMap>
  );

  return (
    <main className="share-page brand-backdrop min-h-dvh">
      <header className="mx-auto w-full max-w-xl px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between gap-3">
          <Logo size={24} />
          <span className="text-caption-2 text-muted">Stand {checked}</span>
        </div>
        <p className="mt-5 text-footnote text-muted">{share.teamName ? `${share.teamName} · Gebiet` : "Gebiet"}</p>
        <h1 className="text-title-2 [overflow-wrap:anywhere]">{share.name}</h1>
        {line && <p className="text-subhead text-ink-2">{line}</p>}
      </header>

      {group && (
        <nav className="chips mx-auto mt-4 w-full max-w-xl px-4 pb-1" aria-label="Teil wählen">
          <button type="button" className="chip" aria-pressed={focus === null} onClick={() => choose(null)}>
            Alle
          </button>
          {share.parts.map((part, index) => (
            <button
              key={part.id}
              type="button"
              className="chip"
              aria-pressed={focus === part.id}
              onClick={() => choose(part.id)}
            >
              <span className="share-dot" style={{ background: plotColor(index) }} aria-hidden="true" />
              {`Teil ${index + 1} · ${part.person || "frei"}`}
            </button>
          ))}
        </nav>
      )}

      {hasMap && (
        <div className="mx-auto mt-3 w-full max-w-xl sm:px-4">
          {/* Feste Hoehe: im Vollbild bleibt der Platz stehen, nichts springt. */}
          <div className="share-map relative h-[46svh] max-h-[560px] min-h-64 overflow-hidden sm:rounded-xl">
            {!full && map(true, "h-full w-full")}
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 px-4 text-caption-2 text-muted">
            <span className="share-legend share-legend-open" aria-hidden="true" /> offen
            <span className="share-legend share-legend-done ml-2" aria-hidden="true" /> erledigt
          </p>
        </div>
      )}

      <div className="mx-auto w-full max-w-xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))]">
        {current ? (
          <PartDetail part={current} index={share.parts.indexOf(current)} group={group} mapsApp={mapsApp} />
        ) : (
          <section className="mt-5" aria-label="Alle Teile">
            <p className="list-label">Tippe auf deinen Teil</p>
            <ul className="list list-icons">
              {share.parts.map((part, index) => (
                <li key={part.id}>
                  <button type="button" className="cell cell-tap min-h-16" onClick={() => choose(part.id)}>
                    <span className="share-number" style={{ background: plotColor(index) }}>
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-body font-semibold">{part.person || "Noch nicht zugeteilt"}</span>
                      <span className="block truncate text-footnote text-muted">
                        {[part.title, openLabel(part) || null].filter(Boolean).join(" · ")}
                      </span>
                      <Meter part={part} />
                    </span>
                    <IconChevronRight className="cell-chevron" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="list-footer mt-6">
          Diese Seite kommt direkt aus der App von {share.teamName || "deinem Team"} und zeigt den Stand beim Öffnen –
          ohne Anmeldung. Besuche, Kunden und Termine stehen nur in der App.
        </p>
      </div>

      {current && start && (
        <div className="share-bar glass-strong">
          <a
            href={navigationUrl(start[0], start[1], mapsApp)}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary btn-lg btn-block"
          >
            <IconNavigate className="h-5 w-5" />
            <span className="min-w-0 truncate">Route zum Start{startStreet ? ` · ${startStreet}` : ""}</span>
          </a>
        </div>
      )}

      {full && (
        <div className="share-full" role="dialog" aria-modal="true" aria-label="Karte im Vollbild">
          {map(false, "h-full w-full")}
        </div>
      )}
    </main>
  );
}

/** Wie weit der Teil ist - als Balken, auf dem Handy besser lesbar als ein Ring. */
function Meter({ part }: { part: PublicSharePart }) {
  if (part.total <= 0) return null;
  const done = part.total - part.open;
  return (
    <span
      className="share-meter mt-1.5"
      role="img"
      aria-label={`${done} von ${part.total} erledigt`}
    >
      <span style={{ width: `${Math.round((done / part.total) * 100)}%` }} />
    </span>
  );
}

/** Ein Gebiet bzw. ein gewaehlter Teil: wer, wie weit, die Strassen. */
function PartDetail({
  part,
  index,
  group,
  mapsApp,
}: {
  part: PublicSharePart;
  index: number;
  group: boolean;
  mapsApp: MapsApp;
}) {
  const openStreets = part.streetList.filter((street) => !street.done).length;
  return (
    <>
      <section className="surface mt-5 p-4">
        <div className="flex items-center gap-3">
          {group ? (
            <span className="share-number share-number-lg" style={{ background: plotColor(index) }}>
              {index + 1}
            </span>
          ) : (
            <Avatar name={part.person || null} size={40} />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-headline">{part.person || "Noch nicht zugeteilt"}</p>
            <p className="truncate text-footnote text-muted">
              {[group ? part.title : null, STATUS_LABEL[part.status] ?? part.status, part.dueDate ? `bis ${dueLabel(part.dueDate)}` : null]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>
        {part.total > 0 && (
          <div className="mt-4">
            <p className="text-subhead">
              {part.open > 0 ? (
                <>
                  <span className="kpi text-title-3">{part.open.toLocaleString("de-DE")}</span>{" "}
                  {part.unit === "houses" ? (part.open === 1 ? "Haus" : "Häuser") : part.open === 1 ? "Tür" : "Türen"} offen
                  <span className="text-muted"> von {part.total.toLocaleString("de-DE")}</span>
                </>
              ) : (
                "Alles erledigt"
              )}
            </p>
            <Meter part={part} />
          </div>
        )}
      </section>

      <p className="list-label mt-6">
        {part.streets === 1 ? "1 Straße" : `${part.streets} Straßen`}
        {openStreets > 0 && openStreets < part.streetList.length ? ` · ${openStreets} offen` : ""}
      </p>
      {part.streetList.length === 0 ? (
        <div className="surface">
          <EmptyState title="Noch keine Straßen" />
        </div>
      ) : (
        <ul className="list list-icons">
          {part.streetList.map((street, position) => (
            <li key={`${street.name}-${position}`}>
              <StreetRow street={street} mapsApp={mapsApp} />
            </li>
          ))}
        </ul>
      )}

      <ul className="list list-icons mt-4">
        <li>
          <a href={`/login?weiter=${encodeURIComponent(`/gebiete/${part.id}`)}`} className="cell cell-tap">
            <span className="glyph glyph-round">
              <IconDoor className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-body">Türen erfassen in der App</span>
              <span className="block truncate text-footnote text-muted">Nur für das Team – mit Anmeldung</span>
            </span>
            <IconChevronRight className="cell-chevron" />
          </a>
        </li>
      </ul>
    </>
  );
}

/**
 * Eine Strasse: Tippen klappt die Hausnummern auf (offen hervorgehoben),
 * der Pfeil rechts fuehrt zur ersten offenen Tuer. Ohne JavaScript klappt
 * es auch - <details> kann das selbst.
 */
function StreetRow({ street, mapsApp }: { street: PublicShareStreet; mapsApp: MapsApp }) {
  const target: LatLng | null = street.done ? null : street.point;
  const detail = [
    street.numbers ? `Nr. ${street.numbers}` : null,
    street.done ? "fertig" : street.total > 0 ? `${street.open} von ${street.total} offen` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="flex items-stretch">
      <details className="share-street min-w-0 flex-1">
        <summary className="cell cell-tap min-h-14">
          {street.done ? (
            <span className="glyph glyph-round">
              <IconCheck className="h-4 w-4" />
            </span>
          ) : (
            <ProgressRing value={street.total - street.open} max={Math.max(street.total, 1)} size={32} stroke={4} />
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-body">{street.name}</span>
            {detail && <span className="block truncate text-footnote text-muted">{detail}</span>}
          </span>
          {street.houses.length > 0 && <IconChevronDown className="share-street-chevron h-4 w-4 shrink-0 text-muted" />}
        </summary>
        {street.houses.length > 0 && (
          <ul className="share-houses" aria-label={`Hausnummern ${street.name}`}>
            {street.houses.map((house, position) => (
              <li
                key={`${house.number}-${position}`}
                className="share-house"
                data-open={house.open || undefined}
                aria-label={`${house.number} ${house.open ? "offen" : "erledigt"}`}
              >
                {house.number}
              </li>
            ))}
          </ul>
        )}
      </details>
      {target && (
        <a
          href={navigationUrl(target[0], target[1], mapsApp)}
          target="_blank"
          rel="noreferrer"
          className="share-route"
          aria-label={`Route zur ${street.name}`}
        >
          <IconNavigate className="h-5 w-5" />
        </a>
      )}
    </div>
  );
}
