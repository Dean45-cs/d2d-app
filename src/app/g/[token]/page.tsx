import type { Metadata } from "next";
import { headers } from "next/headers";
import { Logo } from "@/components/Logo";
import { ShowMore } from "@/components/ShowMore";
import { Avatar, Cell, EmptyState, ListLabel, ProgressRing } from "@/components/ui";
import { IconCheck, IconDoor, IconMap, IconNavigate } from "@/components/icons";
import { checkedAt } from "@/lib/business-card";
import { mapConfig, routeUrl } from "@/lib/map";
import { dueLabel, openLabel, sharePath } from "@/lib/territory-share";
import { publicShare, type PublicShare, type PublicSharePart } from "@/lib/territory-share-queries";
import { ShareMap, type ShareMapPart } from "./ShareMap";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  OPEN: "Offen",
  ACTIVE: "In Arbeit",
  PAUSED: "Pausiert",
  DONE: "Fertig",
};

/** Eigene Adresse aus der Anfrage - Vorschauen in WhatsApp brauchen sie vollstaendig. */
async function origin(): Promise<string> {
  const list = await headers();
  const host = list.get("x-forwarded-host") ?? list.get("host") ?? "localhost";
  const proto = list.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Eine Zeile unter dem Namen: Ort, aufgeteilt, faellig. */
function overviewLine(share: PublicShare): string {
  const dues = share.parts.map((part) => part.dueDate);
  const due = dues.every((value) => value === dues[0]) ? dueLabel(dues[0]) : "";
  return [
    share.place,
    share.parts.length > 1 ? `aufgeteilt in ${share.parts.length} Teile` : null,
    due ? `bis ${due}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/*
 * Vorschau beim Teilen: WhatsApp zeigt unter dem Link Name, Ort und wie viele
 * Teile - der Chat sieht gleich, worum es geht. Suchmaschinen bleiben draussen.
 */
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const share = publicShare(token);
  const base: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };
  if (!share) return { ...base, title: "Gebiet" };
  const site = await origin();
  const title = `Gebiet ${share.name}`;
  const description = overviewLine(share) || "Übersicht mit Karte und Straßen";
  return {
    ...base,
    title,
    description,
    openGraph: {
      type: "website",
      title,
      description,
      url: `${site}${sharePath(token)}`,
      images: [{ url: `${site}/icon-512.png`, width: 512, height: 512 }],
    },
  };
}

/**
 * Die Uebersicht eines geteilten Gebiets - ausserhalb der App-Schale, ohne
 * Anmeldung, denn der Link kommt per WhatsApp und oeffnet meist in dessen
 * Browser. Zu sehen: Flaeche, wer welchen Teil hat, Strassen und Stand, und
 * der Weg zum Start. Nicht zu sehen: Besuche, Kunden, Termine, Notizen.
 */
export default async function SharedTerritoryPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const share = publicShare(token);
  // Apple Karten braucht eine Anmeldung (Kontingent des Teams) - hier die freie Karte.
  const config = mapConfig();
  if (config.provider === "apple") config.provider = "openfreemap";

  const mapParts: ShareMapPart[] = (share?.parts ?? []).flatMap((part) =>
    part.area
      ? [
          {
            id: part.id,
            name: part.title || share!.name,
            area: part.area,
            status: part.status,
            person: part.person,
            hint: [part.person || "Noch nicht zugeteilt", openLabel(part)].filter(Boolean).join(" · "),
          },
        ]
      : [],
  );

  return (
    <main className="brand-backdrop min-h-dvh px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]">
      <div className="mx-auto w-full max-w-2xl">
        <Logo size={32} className="mb-6" />
        {share ? (
          <>
            <header className="mb-4 px-1">
              <p className="text-footnote text-muted">{share.teamName ? `${share.teamName} · Gebiet` : "Gebiet"}</p>
              <h1 className="text-title-1">{share.name}</h1>
              {overviewLine(share) && <p className="mt-1 text-body text-ink-2">{overviewLine(share)}</p>}
              <p className="mt-1 text-footnote text-muted">Stand {checkedAt()}</p>
            </header>

            {mapParts.length > 0 && <ShareMap parts={mapParts} config={config} />}

            {share.parts.map((part) => (
              <PartSection key={part.id} part={part} single={share.parts.length === 1} />
            ))}

            <p className="list-footer mt-6">
              Diese Seite kommt direkt aus der App von {share.teamName || "deinem Team"} und zeigt den Stand beim
              Öffnen. Besuche, Kunden und Termine stehen nur in der App.
            </p>
          </>
        ) : (
          <EmptyState
            boxed
            icon={<IconMap className="h-6 w-6" />}
            title="Dieser Link ist nicht mehr gültig"
            text="Es gibt inzwischen einen neuen Link, oder das Gebiet wurde geändert oder gelöscht. Frag deine Teamleitung."
          />
        )}
      </div>
    </main>
  );
}

/** Ein Gebiet bzw. ein Teil: wer, wie weit, wo es losgeht, die Strassen. */
function PartSection({ part, single }: { part: PublicSharePart; single: boolean }) {
  const doneDoors = part.total - part.open;
  const status = STATUS_LABEL[part.status] ?? part.status;
  return (
    <section className="mt-6">
      <ListLabel>{single ? "Zuteilung" : part.title || "Teil"}</ListLabel>
      <ul className="list list-icons">
        <li>
          <Cell
            icon={<Avatar name={part.person || null} size={32} />}
            title={part.person || "Noch nicht zugeteilt"}
            subtitle={[status, openLabel(part)].filter(Boolean).join(" · ")}
            trailing={
              part.total > 0 ? (
                <ProgressRing value={doneDoors} max={part.total} size={32} stroke={4} label={`${doneDoors} von ${part.total} erledigt`} />
              ) : undefined
            }
          />
        </li>
        {/* Zum Start nur, solange es dort noch etwas zu tun gibt. */}
        {part.startPoint && part.status !== "DONE" && (part.start || part.streetList.length === 0) && (
          <li>
            <Cell
              href={routeUrl(part.startPoint[0], part.startPoint[1])}
              external
              icon={
                <span className="glyph glyph-round">
                  <IconNavigate className="h-4 w-4" />
                </span>
              }
              title="Route zum Start"
              subtitle={part.start || "Mitte des Gebiets"}
            />
          </li>
        )}
        <li>
          <Cell
            href={`/gebiete/${part.id}`}
            icon={
              <span className="glyph glyph-round">
                <IconDoor className="h-4 w-4" />
              </span>
            }
            title="In der App öffnen"
            subtitle="Mit deiner Anmeldung"
          />
        </li>
      </ul>

      <p className="list-label">{part.streets === 1 ? "1 Straße" : `${part.streets} Straßen`}</p>
      {part.streetList.length === 0 ? (
        <div className="surface">
          <EmptyState title="Noch keine Straßen" />
        </div>
      ) : (
        <ShowMore initial={single ? 12 : 6} className="list list-icons">
          {part.streetList.map((street, index) => (
            <li key={`${street.name}-${index}`}>
              <Cell
                icon={
                  street.done ? (
                    <span className="glyph glyph-round">
                      <IconCheck className="h-4 w-4" />
                    </span>
                  ) : (
                    <ProgressRing value={street.total - street.open} max={Math.max(street.total, 1)} size={32} stroke={4} />
                  )
                }
                title={street.name}
                subtitle={[
                  street.numbers ? `Nr. ${street.numbers}` : null,
                  street.done ? "fertig" : street.total > 0 ? `${street.open} von ${street.total} offen` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
            </li>
          ))}
        </ShowMore>
      )}
    </section>
  );
}
