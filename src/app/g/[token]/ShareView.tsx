"use client";

import { useEffect, useMemo, useState } from "react";
import { Logo } from "@/components/Logo";
import { Avatar, EmptyState } from "@/components/ui";
import { IconChevronDown, IconChevronRight, IconHome, IconMap, IconNavigate, IconX } from "@/components/icons";
import { plotColor } from "@/components/map-colors";
import { navigationUrl, type MapConfig, type MapsApp } from "@/lib/map";
import { dueLabel } from "@/lib/territory-share";
import type { PublicShare, PublicSharePart, PublicShareStreet } from "@/lib/territory-share-queries";
import { ShareMap, type ShareMapPart } from "./ShareMap";

/** "3 Straßen · 50 Häuser" - wie gross das Gebiet ist. */
function sizeLabel(part: PublicSharePart): string {
  const unit = part.unit === "houses" ? (part.total === 1 ? "Haus" : "Häuser") : part.total === 1 ? "Tür" : "Türen";
  return [
    part.streets === 1 ? "1 Straße" : `${part.streets} Straßen`,
    part.total > 0 ? `${part.total.toLocaleString("de-DE")} ${unit}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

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
            house.point ? [{ point: house.point, title: `${street.name} ${house.number}` }] : [],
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
          <Logo size={30} />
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
        </div>
      )}

      <div className="mx-auto w-full max-w-xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))]">
        {current ? (
          <PartDetail part={current} index={share.parts.indexOf(current)} group={group} />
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
                        {[part.title, sizeLabel(part)].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <IconChevronRight className="cell-chevron" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="list-footer mt-6">
          Vorschau aus der App von {share.teamName || "deinem Team"}: So sieht das Gebiet aus, das auf dich zukommt.
          Gearbeitet wird in der App.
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

/** Ein Gebiet bzw. ein gewaehlter Teil: wer, bis wann, wie gross, wo es losgeht, die Strassen. */
function PartDetail({ part, index, group }: { part: PublicSharePart; index: number; group: boolean }) {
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
              {[group ? part.title : null, part.dueDate ? `bis ${dueLabel(part.dueDate)}` : null]
                .filter(Boolean)
                .join(" · ") || "Gebiet"}
            </p>
          </div>
        </div>
        <dl className="share-facts mt-4">
          <div>
            <dt>Straßen</dt>
            <dd className="kpi">{part.streets.toLocaleString("de-DE")}</dd>
          </div>
          {part.total > 0 && (
            <div>
              <dt>{part.unit === "houses" ? "Häuser" : "Türen"}</dt>
              <dd className="kpi">{part.total.toLocaleString("de-DE")}</dd>
            </div>
          )}
          {part.start && (
            <div className="min-w-0">
              <dt>Start</dt>
              <dd className="truncate">{part.start}</dd>
            </div>
          )}
        </dl>
      </section>

      <p className="list-label mt-6">{part.streets === 1 ? "1 Straße" : `${part.streets} Straßen`}</p>
      {part.streetList.length === 0 ? (
        <div className="surface">
          <EmptyState title="Noch keine Straßen" />
        </div>
      ) : (
        <ul className="list list-icons">
          {part.streetList.map((street, position) => (
            <li key={`${street.name}-${position}`}>
              <StreetRow street={street} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Eine Strasse: Tippen klappt die Hausnummern auf - ohne JavaScript ueber <details>. */
function StreetRow({ street }: { street: PublicShareStreet }) {
  const count = street.houses.length || street.total;
  const detail = [
    street.numbers ? `Nr. ${street.numbers}` : null,
    count > 0 ? (count === 1 ? "1 Haus" : `${count} Häuser`) : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <details className="share-street">
      <summary className="cell cell-tap min-h-14">
        <span className="glyph glyph-round">
          <IconHome className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body">{street.name}</span>
          {detail && <span className="block truncate text-footnote text-muted">{detail}</span>}
        </span>
        {street.houses.length > 0 && <IconChevronDown className="share-street-chevron h-4 w-4 shrink-0 text-muted" />}
      </summary>
      {street.houses.length > 0 && (
        <ul className="share-houses" aria-label={`Hausnummern ${street.name}`}>
          {street.houses.map((house, position) => (
            <li key={`${house.number}-${position}`} className="share-house">
              {house.number}
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}
