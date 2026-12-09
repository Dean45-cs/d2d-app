"use client";

import { useRouter } from "next/navigation";
import { IconCalculator, IconCalendar, IconTrendUp, IconChevronDown, IconCloudUp, IconMap, IconMore, IconOffline, IconPlay, IconQr } from "@/components/icons";
import { Menu, MenuItem } from "@/components/Menu";
import { HelpMenuItem } from "@/components/Info";
import { ProgressRing } from "@/components/ui";
import { ProviderLine } from "@/components/ProviderRating";
import { usePrefs } from "@/components/PrefsSync";
import type { StreetWithStats } from "@/lib/queries";
import type { TerritoryLite } from "./model";

/**
 * Kopf der Tuer-Erfassung: wo bin ich (Strasse, Gebiet), wie weit bin ich
 * heute, was wartet noch. Strasse und Gebiet wechselt ein Tipp auf den
 * Namen - die Auswahl liegt in einem Blatt mit Suche.
 */
export function TourHeader({
  street,
  territory,
  todayDoors,
  dueCount,
  pendingCount,
  online,
  onStreet,
  onDay,
  onCard,
  onCompare,
  onPrices,
  onMap,
  progress,
  inWork = false,
}: {
  street: StreetWithStats | null;
  territory: TerritoryLite | null;
  todayDoors: number;
  dueCount: number;
  pendingCount: number;
  online: boolean;
  onStreet: () => void;
  onDay: () => void;
  /** Visitenkarte zum Vorzeigen - nur, wenn sie eingeschaltet ist. */
  onCard?: () => void;
  /** Tarifvergleich: was der Kunde ueber die Laufzeit spart. */
  onCompare?: () => void;
  /** Preisentwicklung zum Vorzeigen - wie oft Strom und Gas teurer werden. */
  onPrices?: () => void;
  /** iPad im Arbeitsmodus: die Karte des Gebiets statt der Liste. */
  onMap?: () => void;
  /** "12 von 24 offen" - wie weit die Strasse ist. */
  progress?: string | null;
  /** Im Arbeitsmodus: nichts im Menue fuehrt aus ihm hinaus. */
  inWork?: boolean;
}) {
  // Tagesziel fuer den Ring oben links - dasselbe wie unter "Erfolge" (Einstellungen -> Ziele).
  const { goalDoors } = usePrefs();
  const place = territory
    ? [territory.name, [territory.postal_code, territory.city].filter(Boolean).join(" ")].filter(Boolean).join(" · ")
    : "Gebiet wählen";

  return (
    <header className="pb-4 md:pb-0">
      <div className="flex h-11 items-center gap-2">
        <button
          type="button"
          onClick={onDay}
          className="-ml-2 flex min-h-11 items-center gap-2 rounded-full pl-2 pr-3 transition-colors hover:bg-hover"
          aria-label={`Heute ${todayDoors} Türen – Tagesübersicht öffnen`}
        >
          {/* Ring, Visitenkarte und Versorger lassen sich in den Einstellungen ausblenden (data-tour). */}
          <span className="contents" data-tour="ring">
            <ProgressRing value={todayDoors} max={goalDoors} size={28} stroke={4} />
          </span>
          <span className="text-subhead font-semibold">
            {todayDoors} <span className="font-normal text-ink-2">{todayDoors === 1 ? "Tür" : "Türen"} heute</span>
          </span>
        </button>
        <span className="flex-1" />
        <QueueBadge online={online} pendingCount={pendingCount} onClick={onDay} />
        {onMap && (
          <button type="button" onClick={onMap} className="btn btn-secondary btn-sm" aria-label="Karte des Gebiets zeigen">
            <IconMap className="h-4 w-4" />
            Karte
          </button>
        )}
        <TourTools dueCount={dueCount} onCard={onCard} onCompare={onCompare} onPrices={onPrices} inWork={inWork} />
      </div>

      <button
        type="button"
        onClick={onStreet}
        className="mt-1 flex max-w-full items-center gap-2 rounded-lg text-left"
        aria-label={`${street ? street.name : "Straße wählen"} – Straße oder Gebiet wechseln`}
      >
        <h1 className="min-w-0 truncate text-title-1">{street ? street.name : "Straße wählen"}</h1>
        <IconChevronDown className="h-5 w-5 shrink-0 text-accent-ink" />
      </button>
      <p className="mt-0.5 truncate text-subhead text-ink-2">
        {progress && <span className="font-semibold text-ink">{progress}</span>}
        {progress && " · "}
        {place}
      </p>
      {/* An der Tuer das wichtigste Argument: wer liefert, zu welchem Preis. */}
      {territory && (
        <div data-tour="provider">
          <ProviderLine info={territory.provider} help="arbeit.versorger" className="mt-1 md:max-w-md" />
        </div>
      )}
    </header>
  );
}

/**
 * Alles, was man an der Tuer nur ab und zu braucht, hinter einem Knopf:
 * Visitenkarte zeigen, Preisentwicklung, Tarife vergleichen, Termine. So bleibt der Kopf
 * ruhig - Strasse, Stand des Tages, fertig. Faellige Termine zeigt der
 * Knopf als Zahl, damit nichts untergeht.
 */
export function TourTools({
  dueCount,
  onCard,
  onCompare,
  onPrices,
  inWork = false,
}: {
  dueCount: number;
  onCard?: () => void;
  onCompare?: () => void;
  onPrices?: () => void;
  /** Im Arbeitsmodus ohne "Termine" - die faelligen stehen dort ohnehin ueber der Liste. */
  inWork?: boolean;
}) {
  const router = useRouter();
  const label = dueCount > 0 ? `Werkzeuge – ${dueCount} ${dueCount === 1 ? "Termin" : "Termine"} heute fällig` : "Werkzeuge";
  return (
    <Menu
      label={label}
      className="-mr-2"
      trigger={
        <>
          <IconMore className="h-6 w-6" />
          {dueCount > 0 && (
            <span className="badge badge-ink absolute right-0 top-0 min-h-5 min-w-5 justify-center px-1 text-caption-2">
              {dueCount}
            </span>
          )}
        </>
      }
    >
      {onCard && (
        <div data-tour="card">
          <MenuItem icon={<IconQr className="h-5 w-5" />} onSelect={onCard}>
            Visitenkarte zeigen
          </MenuItem>
        </div>
      )}
      {onPrices && (
        <MenuItem icon={<IconTrendUp className="h-5 w-5" />} onSelect={onPrices}>
          Preisentwicklung zeigen
        </MenuItem>
      )}
      {onCompare && (
        <MenuItem icon={<IconCalculator className="h-5 w-5" />} onSelect={onCompare}>
          Tarife vergleichen
        </MenuItem>
      )}
      {!inWork && (
        <MenuItem icon={<IconCalendar className="h-5 w-5" />} onSelect={() => router.push("/termine")}>
          <span className="flex-1">Termine</span>
          {dueCount > 0 && <span className="text-subhead text-ink-2">{dueCount} heute</span>}
        </MenuItem>
      )}
      {!inWork && (
        <MenuItem icon={<IconPlay className="h-5 w-5" />} onSelect={() => router.push("/arbeit")}>
          Arbeitsmodus
        </MenuItem>
      )}
      <HelpMenuItem id="arbeit.seite">So funktioniert&apos;s</HelpMenuItem>
    </Menu>
  );
}

/** Ohne Netz oder mit wartenden Eintraegen: wie viele, ein Tipp zeigt sie. */
export function QueueBadge({
  online,
  pendingCount,
  onClick,
}: {
  online: boolean;
  pendingCount: number;
  onClick: () => void;
}) {
  if (online && pendingCount === 0) return null;
  return (
    <button type="button" onClick={onClick} className="badge min-h-8 px-3" aria-label="Warteschlange öffnen">
      {online ? <IconCloudUp className="h-4 w-4" /> : <IconOffline className="h-4 w-4" />}
      {online ? `${pendingCount} warten` : pendingCount > 0 ? `Offline · ${pendingCount}` : "Offline"}
    </button>
  );
}
