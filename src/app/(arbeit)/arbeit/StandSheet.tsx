"use client";

import { Sheet } from "@/components/Sheet";
import { Info, SheetInfo } from "@/components/Info";
import { usePrefs } from "@/components/PrefsSync";
import { ListLabel, ProgressBar, StatGrid } from "@/components/ui";
import type { HelpId } from "@/lib/help";
import { clock, durationText, pace, rate, workedMs } from "@/lib/work-model";
import type { WorkLive, WorkShift } from "@/lib/work";

/**
 * Wie gut laeuft es? Der Tag in vier Zahlen, die Schicht mit Tempo, die
 * Quoten, die Tagesziele und der Platz im Team - mit dem Satz, was zum
 * naechsten Platz fehlt. Verglichen wird mit dem eigenen Schnitt.
 */
export function StandSheet({
  shift,
  live,
  now,
  busy,
  onPause,
  onEnd,
  onClose,
}: {
  shift: WorkShift;
  live: WorkLive;
  now: number;
  busy: boolean;
  onPause: (on: boolean) => void;
  onEnd: () => void;
  onClose: () => void;
}) {
  const { goalDoors, goalMet, goalSales } = usePrefs();
  const { me } = live;
  const today = {
    doors: me.today.doors ?? 0,
    met: me.today.met ?? 0,
    appointments: me.today.appointments ?? 0,
    sales: me.today.sales ?? 0,
  };
  const worked = workedMs(shift, now);
  const shiftDoors = me.shift?.doors ?? 0;
  const tempo = pace(shiftDoors, worked);
  const paused = Boolean(shift.paused_at);
  const average = me.average;
  const fmt = (value: number) => value.toLocaleString("de-DE", { maximumFractionDigits: 1 });

  const goals = [
    { label: "Türen", value: today.doors, goal: goalDoors },
    { label: "Gespräche", value: today.met, goal: goalMet },
    { label: "Abschlüsse", value: today.sales, goal: goalSales },
  ];

  return (
    <Sheet
      title="Mein Stand"
      subtitle={`Schicht ${clock(worked)} Std.${me.earlierMs > 0 ? ` · heute gesamt ${durationText(worked + me.earlierMs)}` : ""}`}
      onClose={onClose}
      action={<SheetInfo id="arbeit.stand" />}
      footer={
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="btn btn-secondary btn-lg" disabled={busy} onClick={() => onPause(!paused)}>
            {paused ? "Weiter" : "Pause"}
          </button>
          <button type="button" className="btn btn-secondary btn-lg" disabled={busy} onClick={onEnd}>
            Beenden
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <StatGrid
          items={[
            { label: "Türen", value: today.doors, info: "kennzahl.tueren" },
            { label: "Gespräche", value: today.met, info: "kennzahl.gespraeche" },
            { label: "Termine", value: today.appointments, info: "kennzahl.termine" },
            { label: "Abschlüsse", value: today.sales, accent: true, info: "kennzahl.abschluesse" },
          ]}
        />

        <section>
          <ListLabel info="arbeit.schicht">Diese Schicht</ListLabel>
          <ul className="list">
            <Row title="Türen" value={shiftDoors.toLocaleString("de-DE")} />
            <Row title="Tempo" info="arbeit.tempo" value={tempo === null ? "–" : `${fmt(tempo)} Türen/Std.`} />
            <Row title="Abschlüsse" value={(me.shift?.sales ?? 0).toLocaleString("de-DE")} />
          </ul>
        </section>

        <section>
          <ListLabel>Quoten heute</ListLabel>
          <ul className="list">
            <Row
              title="Angetroffen"
              info="kennzahl.antreffquote"
              detail="Gespräche je Tür"
              value={rate(today.met, today.doors)}
            />
            <Row
              title="Abgeschlossen"
              info="kennzahl.abschlussquote"
              detail="Abschlüsse je Gespräch"
              value={rate(today.sales, today.met)}
            />
          </ul>
        </section>

        <section>
          <ListLabel info="arbeit.tagesziele">Tagesziele</ListLabel>
          <ul className="list">
            {goals.map((goal) => (
              <li key={goal.label} className="cell flex-col items-stretch gap-2 py-3">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-body">{goal.label}</span>
                  <span className="text-subhead text-ink-2">
                    <span className={goal.value >= goal.goal ? "font-semibold text-accent-ink" : "font-semibold text-ink"}>
                      {goal.value}
                    </span>{" "}
                    von {goal.goal}
                  </span>
                </span>
                <ProgressBar value={goal.value} max={goal.goal} label={`${goal.label}: ${goal.value} von ${goal.goal}`} />
              </li>
            ))}
          </ul>
        </section>

        <section>
          <ListLabel>Im Team</ListLabel>
          <ul className="list">
            <Row
              title="Platz bei den Abschlüssen"
              info="arbeit.platz"
              value={me.place === null ? "–" : `${me.place} von ${me.of}`}
            />
            {me.chase && (
              <li className="cell">
                <span className="text-subhead text-ink-2">{me.chase}</span>
              </li>
            )}
          </ul>
        </section>

        {average && (
          <section>
            <ListLabel info="arbeit.schnitt">Dein Schnitt je Arbeitstag</ListLabel>
            <ul className="list">
              <Row title="Türen" value={fmt(average.doors)} detail={compare(today.doors, average.doors)} />
              <Row title="Abschlüsse" value={fmt(average.sales)} detail={compare(today.sales, average.sales)} />
            </ul>
          </section>
        )}
      </div>
    </Sheet>
  );
}

/** "heute 4 mehr" / "heute 2 weniger" - leise, ohne Wertung durch Farbe. */
function compare(today: number, average: number): string {
  const diff = Math.round(today - average);
  if (diff === 0) return "heute gleichauf";
  return diff > 0 ? `heute ${diff} mehr` : `heute noch ${-diff} bis dahin`;
}

function Row({ title, value, detail, info }: { title: string; value: string; detail?: string; info?: HelpId }) {
  return (
    <li className="cell">
      <span className="min-w-0 flex-1">
        <span className="flex items-center">
          <span className="truncate text-body">{title}</span>
          {info && <Info id={info} />}
        </span>
        {detail && <span className="block truncate text-footnote text-muted">{detail}</span>}
      </span>
      <span className="shrink-0 text-subhead font-semibold">{value}</span>
    </li>
  );
}
