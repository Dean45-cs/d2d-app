import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ToastProvider } from "@/components/Toast";
import { mapConfig } from "@/lib/map";
import { MapConfigProvider } from "@/components/map/MapConfig";
import { PushSync } from "@/components/PushSync";
import { OfflineSupport } from "@/components/OfflineSupport";
import { RanksProvider } from "@/components/ranks/RanksContext";
import { loadRanks } from "@/lib/ranks";

export const dynamic = "force-dynamic";

/**
 * Arbeitsmodus: dieselben Dienste wie die App (Toasts, Karte, Warteschlange,
 * Push), aber ohne Reiter- und Seitenleiste. Was man hier sieht, dient der
 * Tuer und dem Team - der Rest der App wartet bis nach der Schicht.
 */
export default async function WorkLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <MapConfigProvider value={mapConfig()}>
      <RanksProvider value={loadRanks(user.team_id)}>
        <ToastProvider>
          <div className="work-shell">
            <OfflineSupport userId={user.id} renderedAt={Date.now()} />
            {children}
          </div>
          <PushSync userId={user.id} />
        </ToastProvider>
      </RanksProvider>
    </MapConfigProvider>
  );
}
