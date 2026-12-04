import { SkeletonHeader, SkeletonList } from "@/components/ui";

export default function LoadingFreshStart() {
  return (
    <div className="page-narrow" aria-busy="true" aria-label="Startklar machen wird geladen">
      <SkeletonHeader title="Startklar machen" back={{ href: "/verwaltung", label: "Verwaltung" }} />
      <SkeletonList rows={6} subtitle={false} />
    </div>
  );
}
