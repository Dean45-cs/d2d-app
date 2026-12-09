import type { Metadata } from "next";
import { headers } from "next/headers";
import { Logo } from "@/components/Logo";
import { EmptyState } from "@/components/ui";
import { IconMap } from "@/components/icons";
import { checkedAt } from "@/lib/business-card";
import { mapConfig, mapsAppFor } from "@/lib/map";
import { dueLabel, sharePath } from "@/lib/territory-share";
import { publicShare, type PublicShare } from "@/lib/territory-share-queries";
import { ShareView } from "./ShareView";

export const dynamic = "force-dynamic";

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
 * Browser auf dem Handy. Zu sehen: Flaeche, wer welchen Teil hat, Strassen
 * und Hausnummern mit Stand (offen/erledigt), der Weg zum Start. Nicht zu
 * sehen: Besuche, Kunden, Termine, Notizen, Gruende.
 */
export default async function SharedTerritoryPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const share = publicShare(token);

  if (!share) {
    return (
      <main className="brand-backdrop flex min-h-dvh flex-col px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]">
        <div className="mx-auto w-full max-w-xl">
          <Logo size={36} className="mb-8" />
          <EmptyState
            boxed
            icon={<IconMap className="h-6 w-6" />}
            title="Dieser Link ist nicht mehr gültig"
            text="Es gibt inzwischen einen neuen Link, oder das Gebiet wurde geändert oder gelöscht. Frag deine Teamleitung."
          />
        </div>
      </main>
    );
  }

  // Apple Karten braucht eine Anmeldung (Kontingent des Teams) - hier die freie Karte.
  const config = mapConfig();
  if (config.provider === "apple") config.provider = "openfreemap";
  // Navigation dorthin, wo das Handy sie hat: iPhone Apple Karten, sonst Google Maps.
  const mapsApp = mapsAppFor((await headers()).get("user-agent") ?? "");

  return <ShareView share={share} token={token} checked={checkedAt()} config={config} mapsApp={mapsApp} />;
}
