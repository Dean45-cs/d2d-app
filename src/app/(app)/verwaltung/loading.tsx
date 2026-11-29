import { SkeletonHeader, SkeletonList } from "@/components/ui";

/** Platzhalter der Verwaltung - zwei Gruppen mit Zeichen und Untertitel. */
export default function LoadingAdminHub() {
  return (
    <div className="page-narrow" aria-busy="true" aria-label="Verwaltung wird geladen">
      <SkeletonHeader title="Verwaltung" subtitle={false} back={{ href: "/profil", label: "Profil", mobileOnly: true }} />
      <div className="mt-6">
        <SkeletonList rows={4} icon="glyph" />
      </div>
    </div>
  );
}
