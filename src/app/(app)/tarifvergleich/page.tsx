import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { canAccessTerritory } from "@/lib/permissions";
import { getTerritory, listAccessibleTerritoriesBasic } from "@/lib/queries";
import { providerLookup } from "@/lib/energy/provider";
import { readArea } from "@/lib/geo/area";
import { comparePlace } from "@/lib/tariff-compare";
import { compareTariffOptions, comparePlaces } from "@/lib/tariff-options";
import { listTerritoryContracts } from "@/lib/territory-contracts";
import { TariffComparison, type CompareContext } from "@/components/tariff/TariffComparison";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tarifvergleich" };

/**
 * Tarifvergleich als eigene Seite - fuer Termine, Beratung am Telefon und das
 * iPad. An der Tuer oeffnet derselbe Rechner als Blatt beim Klinken.
 *
 * Mit dabei: die Tarife der Provisionsliste (nur Namen, keine Betraege) und
 * die Grundversorger der eigenen Gebiete, damit der aktuelle Vertrag beim
 * Grundversorger mit einem Tipp eingetragen ist.
 *
 * `?gebiet=ID` ist der Schnellvergleich eines Gebiets: Grundversorger und die
 * hinterlegten Vertraege des Gebiets stehen schon drin.
 */
export default async function TariffComparisonPage({
  searchParams,
}: {
  searchParams: Promise<{ gebiet?: string }>;
}) {
  const user = await requireUser();
  const lookup = providerLookup(user.team_id);
  // Nur Name, PLZ, Ort und Flaeche - die Kennzahlen der Gebiete braucht der Vergleich nicht.
  const places = comparePlaces(listAccessibleTerritoriesBasic(user), lookup);

  const { gebiet } = await searchParams;
  const territory = gebiet ? getTerritory(Number(gebiet), user.team_id) : null;
  const context: CompareContext | undefined =
    territory && canAccessTerritory(user, territory)
      ? {
          plz: territory.postal_code,
          label: territory.name,
          place: comparePlace(
            lookup.find({ postal_code: territory.postal_code, city: territory.city, area: readArea(territory.area_json) }),
            territory.name,
          ),
          contracts: listTerritoryContracts(territory.id),
        }
      : undefined;

  return (
    <TariffComparison
      // Anderes Gebiet: frisch einhaengen, damit die Vertraege dieses Gebiets vorbelegt werden.
      key={context ? `gebiet-${territory?.id}` : "frei"}
      layout="page"
      tariffs={compareTariffOptions(user.team_id)}
      places={places}
      context={context}
      back={territory && context ? { href: `/gebiete/${territory.id}`, label: territory.name } : undefined}
    />
  );
}
