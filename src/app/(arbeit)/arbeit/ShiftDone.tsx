"use client";

import { Info } from "@/components/Info";
import { usePrefs } from "@/components/PrefsSync";
import { ListLabel, StatGrid } from "@/components/ui";
import { sqlTime, todayLong } from "@/lib/format";
import { clock, pace, rate, verdict, workedMs } from "@/lib/work-model";
import type { Totals } from "@/lib/queries";
import type { WorkLive, WorkShift } from "@/lib/work";

/**
 * Nach der Schicht: was sie gebracht hat - Dauer, die vier Zahlen der
 * Schicht, Tempo und Quoten, der Platz heute und ein ehrlicher Satz dazu.
 */
export function ShiftDone({
  shift,
  totals,
  live,
  busy,
  onAgain,
  onFinish,
}: {
  shift: WorkShift;
  /** Zahlen der Schicht (von Beginn bis Ende). */
  totals: Totals | null;
  live: WorkLive;
  busy: boolean;
  onAgain: () => void;
  onFinish: () => void;
}) {
  const { goalDoors, goalMet, goalSales } = usePrefs();
  const worked = workedMs(shift);
  const count = (value: number | null | undefined) => value ?? 0;
  const inShift = {
    doors: count(totals?.doors),
    met: count(totals?.met),
    appointments: count(totals?.appointments),
    sales: count(totals?.sales),
  };
  const today = {
    doors: count(live.me.today.doors),
    met: count(live.me.today.met),
    appointments: count(live.me.today.appointments),
    sales: count(live.me.today.sales),
  };
  const tempo = pace(inShift.doors, worked);
  const fmt = (value: number) => value.toLocaleString("de-DE", { maximumFractionDigits: 1 });

  return (
    <div className="work-start">
      <header className="mb-8 mt-12">
        <p className="text-subhead font-semibold text-accent-ink">Schicht beendet</p>
        <p className="mt-2">
          <span className="kpi text-display">{clock(worked)}</span> <span className="text-title-3 text-ink-2">Std.</span>
        </p>
        <p className="mt-1 text-subhead text-ink-2">
          {todayLong()} · {sqlTime(shift.started_at)} bis {sqlTime(shift.ended_at ?? shift.last_seen_at)}
        </p>
      </header>

      <div className="space-y-6">
        <section>
          <ListLabel info="arbeit.bilanz">Diese Schicht</ListLabel>
          <StatGrid
            items={[
              { label: "Türen", value: inShift.doors, info: "kennzahl.tueren" },
              { label: "Gespräche", value: inShift.met, info: "kennzahl.gespraeche" },
              { label: "Termine", value: inShift.appointments, info: "kennzahl.termine" },
              { label: "Abschlüsse", value: inShift.sales, accent: true, info: "kennzahl.abschluesse" },
            ]}
          />
          <p className="list-footer">{verdict(today, live.me.average, { doors: goalDoors, met: goalMet, sales: goalSales })}</p>
        </section>

        <ul className="list">
          <li className="cell">
            <span className="flex flex-1 items-center text-body">
              Tempo
              <Info id="arbeit.tempo" />
            </span>
            <span className="text-subhead font-semibold">{tempo === null ? "–" : `${fmt(tempo)} Türen/Std.`}</span>
          </li>
          <li className="cell">
            <span className="flex flex-1 items-center text-body">
              Angetroffen
              <Info id="kennzahl.antreffquote" />
            </span>
            <span className="text-subhead font-semibold">{rate(inShift.met, inShift.doors)}</span>
          </li>
          <li className="cell">
            <span className="flex flex-1 items-center text-body">
              Abgeschlossen
              <Info id="kennzahl.abschlussquote" />
            </span>
            <span className="text-subhead font-semibold">{rate(inShift.sales, inShift.met)}</span>
          </li>
          <li className="cell">
            <span className="flex flex-1 items-center text-body">
              Platz im Team heute
              <Info id="arbeit.platz" />
            </span>
            <span className="text-subhead font-semibold">
              {live.me.place === null ? "–" : `${live.me.place} von ${live.me.of}`}
            </span>
          </li>
        </ul>
      </div>

      <div className="work-start-action grid gap-3">
        <button type="button" className="btn btn-primary btn-lg btn-block" onClick={onFinish}>
          Fertig
        </button>
        <button type="button" className="btn btn-secondary btn-lg btn-block" disabled={busy} onClick={onAgain}>
          Weiterarbeiten
        </button>
      </div>
    </div>
  );
}
