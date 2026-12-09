"use client";

import { Fragment, useEffect, useRef, type ReactNode } from "react";
import { findTopic, type HelpId } from "@/lib/help";
import type { HelpTopic } from "@/lib/help/types";

/*
 * Der Inhalt einer Erklaerung - im Blatt, das sich hinter dem (i) und auf der
 * Hilfeseite oeffnet. Ein Aufbau fuer alle Wege dorthin, damit eine Erklaerung
 * ueberall gleich aussieht: Kern, Absaetze, Schritte, Begriffe, Rechnung, Tipp,
 * Verwandtes.
 */

/** "**fett**" wird fett - mehr Auszeichnung gibt es in den Texten nicht. */
export function Rich({ text }: { text: string }): ReactNode {
  return text.split("**").map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} className="font-semibold text-ink">
        {part}
      </strong>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

export function HelpBody({
  topic,
  onOpen,
}: {
  topic: HelpTopic;
  /** Verwandtes oeffnen - fehlt, stehen die Knoepfe nicht da. */
  onOpen?: (id: HelpId) => void;
}) {
  const root = useRef<HTMLDivElement>(null);

  // Wechselt das Blatt zu Verwandtem, beginnt der Text wieder oben.
  useEffect(() => {
    root.current?.closest<HTMLElement>(".sheet-body")?.scrollTo({ top: 0 });
  }, [topic]);

  const related = onOpen
    ? (topic.related ?? []).flatMap((id) => {
        const found = findTopic(id);
        return found ? [{ id: id as HelpId, title: found.title }] : [];
      })
    : [];

  return (
    <div ref={root} className="space-y-4 text-body text-ink-2">
      <p className="text-title-3 text-ink">
        <Rich text={topic.lead} />
      </p>

      {topic.body?.map((paragraph, index) => (
        <p key={index}>
          <Rich text={paragraph} />
        </p>
      ))}

      {topic.steps && (
        <ol className="space-y-2.5">
          {topic.steps.map((step, index) => (
            <li key={index} className="flex gap-3">
              <span
                className="mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full bg-fill-strong text-footnote font-bold text-ink"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="sr-only">Schritt {index + 1}: </span>
                <Rich text={step} />
              </span>
            </li>
          ))}
        </ol>
      )}

      {topic.points && (
        <dl className="divide-y divide-separator overflow-hidden rounded-xl bg-fill">
          {topic.points.map(([term, text]) => (
            <div key={term} className="px-3.5 py-2.5">
              <dt className="font-semibold text-ink">{term}</dt>
              <dd className="mt-0.5 text-subhead">
                <Rich text={text} />
              </dd>
            </div>
          ))}
        </dl>
      )}

      {topic.calc && (
        <div className="rounded-xl bg-fill px-3.5 py-3">
          <p className="text-footnote font-semibold text-muted">So wird gerechnet</p>
          <ul className="mt-1.5 space-y-1.5">
            {topic.calc.map((line, index) => (
              <li key={index} className="text-subhead">
                <Rich text={line} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {topic.tip && (
        <p className="rounded-xl bg-accent-tint px-3.5 py-3 text-subhead text-ink">
          <span className="font-semibold text-accent-ink">Tipp: </span>
          <Rich text={topic.tip} />
        </p>
      )}

      {topic.who && (
        <p className="text-footnote text-muted">
          <span className="font-semibold">Wer: </span>
          <Rich text={topic.who} />
        </p>
      )}

      {related.length > 0 && (
        <div>
          <p className="mb-2 text-footnote font-semibold text-muted">Dazu passt</p>
          <div className="flex flex-wrap gap-2">
            {related.map((item) => (
              <button key={item.id} type="button" className="chip" onClick={() => onOpen?.(item.id)}>
                {item.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
