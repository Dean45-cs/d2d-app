"use client";

import Link from "next/link";
import { IconChevronLeft, IconPlay } from "@/components/icons";
import { usePrefs } from "@/components/PrefsSync";
import { Avatar, ListLabel, ProgressBar } from "@/components/ui";
import { todayLong, sqlTime } from "@/lib/format";
import { firstName } from "@/lib/ranking";
import { durationText } from "@/lib/work-model";
import type { WorkLive } from "@/lib/work";

/**
 * Vor der Schicht: was heute ansteht (die eigenen Tagesziele), wer schon
 * draussen ist, und ein Knopf. Mehr braucht es nicht, um loszugehen.
 */
export function StartScreen({
  live,
  meId,
  busy,
  onStart,
}: {
  live: WorkLive;
  meId: number;
  busy: boolean;
  onStart: () => void;
}) {
  const { goalDoors, goalMet, goalSales } = usePrefs();
  const out = live.people.filter((p) => p.state !== "off" && p.id !== meId);
  const today = live.me.today;
  const goals = [
    { label: "Türen", value: today.doors ?? 0, goal: goalDoors },
    { label: "Gespräche", value: today.met ?? 0, goal: goalMet },
    { label: "Abschlüsse", value: today.sales ?? 0, goal: goalSales },
  ];
  const lastMessage = live.messages[0];

  return (
    <div className="work-start">
      <div className="flex h-11 items-center">
        <Link href="/" className="btn btn-plain -ml-3 text-accent-ink" aria-label="Zurück zur App">
          <IconChevronLeft className="h-5 w-5" />
          App
        </Link>
      </div>

      <header className="mb-8 mt-2">
        <h1 className="text-large-title">Arbeitsmodus</h1>
        <p className="mt-1 text-subhead text-ink-2">
          {todayLong()}
          {live.me.earlierMs > 0 && ` · heute schon ${durationText(live.me.earlierMs)}`}
        </p>
      </header>

      <div className="space-y-6">
        <section>
          <ListLabel>Tagesziele</ListLabel>
          <ul className="list">
            {goals.map((goal) => (
              <li key={goal.label} className="cell flex-col items-stretch gap-2 py-3">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-body">{goal.label}</span>
                  <span className="text-subhead text-ink-2">
                    <span className="font-semibold text-ink">{goal.value}</span> von {goal.goal}
                  </span>
                </span>
                <ProgressBar value={goal.value} max={goal.goal} label={`${goal.label}: ${goal.value} von ${goal.goal}`} />
              </li>
            ))}
          </ul>
        </section>

        <section>
          <ListLabel>Im Einsatz</ListLabel>
          <div className="surface flex items-center gap-3 px-4 py-3">
            {out.length > 0 ? (
              <>
                <span className="avatar-stack" aria-hidden="true">
                  {out.slice(0, 5).map((person) => (
                    <Avatar key={person.id} name={person.name} src={person.avatar || null} size={36} />
                  ))}
                </span>
                <span className="min-w-0 flex-1 text-subhead">
                  {out.length === 1
                    ? `${firstName(out[0].name)} ist schon draußen`
                    : `${firstName(out[0].name)} und ${out.length - 1} weitere sind schon draußen`}
                </span>
              </>
            ) : (
              <span className="text-subhead text-ink-2">Noch niemand draußen – du machst den Anfang.</span>
            )}
          </div>
          {lastMessage && (
            <p className="list-footer truncate">
              Funk {sqlTime(lastMessage.at)} · {firstName(lastMessage.name)}: {lastMessage.body}
            </p>
          )}
        </section>
      </div>

      <div className="work-start-action">
        <button type="button" className="btn btn-primary btn-lg btn-block" disabled={busy} onClick={onStart}>
          <IconPlay className="h-5 w-5" />
          Schicht starten
        </button>
      </div>
    </div>
  );
}
