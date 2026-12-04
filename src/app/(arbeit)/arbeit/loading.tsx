import LoadingTour from "@/app/(app)/tour/loading";

/**
 * Platzhalter des Arbeitsmodus: die Schichtleiste steht schon (fest, ohne
 * Zahlen), darunter die Tuer wie beim Klinken - so springt nichts.
 */
export default function LoadingWork() {
  return (
    <>
      <header className="work-bar" aria-hidden="true">
        <div className="work-bar-row">
          <span className="work-clock">
            <span className="skeleton h-2 w-2 rounded-full" />
            <span className="skeleton h-5 w-10 rounded-md" />
          </span>
          <span className="skeleton h-6 w-32 rounded-full" />
          <span className="flex-1" />
          <span className="skeleton h-7 w-16 rounded-full" />
        </div>
      </header>
      <main className="work-main">
        <LoadingTour />
      </main>
    </>
  );
}
