"use client";

import { useEffect, useRef, useState } from "react";
import type { Practice } from "@/lib/academy/content";
import { Info } from "@/components/Info";
import { ProgressBar } from "@/components/ui";
import { IconCheck, IconX } from "@/components/icons";
import { QuoteText } from "@/components/academy/parts";
import { powerSaving } from "@/lib/power";

type Stage = "intro" | "order" | "match" | "done";

/** Neue Reihenfolge - und nie zufaellig schon die richtige. */
function shuffled(count: number): number[] {
  const order = Array.from({ length: count }, (_, index) => index);
  if (count < 2) return order;
  do {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (order.every((value, index) => value === index));
  return order;
}

/** Sanft scrollen - ausser bei reduzierter Bewegung, im Energiesparmodus oder mit "Bewegung aus". */
function scrollBehavior(): ScrollBehavior {
  const still =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    powerSaving() ||
    document.documentElement.dataset.motion === "off";
  return still ? "auto" : "smooth";
}

/**
 * Uebung "Bausteine zuordnen": erst die Schritte des Pitches in die richtige
 * Reihenfolge tippen, dann Saetze ihrem Baustein zuordnen. Laeuft ganz im
 * Browser und zaehlt nicht zum Bestehen - ueben, so oft man will.
 */
export function PracticeBlocks({ practice }: { practice: Practice }) {
  const { steps, blocks, snippets } = practice;
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>("intro");
  // Runde 1: offene Schritte (gemischt), wie viele schon richtig liegen, Fehlgriffe.
  const [deck, setDeck] = useState<number[]>([]);
  const [placed, setPlaced] = useState(0);
  const [orderMistakes, setOrderMistakes] = useState(0);
  const [miss, setMiss] = useState<number | null>(null);
  // Runde 2: Saetze (gemischt), aktueller Satz, Wahl, Treffer.
  const [queue, setQueue] = useState<number[]>([]);
  const [position, setPosition] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [hits, setHits] = useState(0);

  // Neue Runde oder neuer Satz: Ueberschrift in den Fokus - fuer Tastatur und Vorlesen.
  useEffect(() => {
    if (stage === "intro") return;
    sectionRef.current?.scrollIntoView({ block: "start", behavior: scrollBehavior() });
    headingRef.current?.focus({ preventScroll: true });
  }, [stage]);

  // Nach der Wahl: Erklaerung und "Weiter" ins Bild.
  useEffect(() => {
    if (choice !== null) feedbackRef.current?.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
  }, [choice]);

  function start() {
    setDeck(shuffled(steps.length));
    setPlaced(0);
    setOrderMistakes(0);
    setMiss(null);
    setQueue(shuffled(snippets.length));
    setPosition(0);
    setChoice(null);
    setHits(0);
    setStage("order");
  }

  function pickStep(step: number) {
    if (step === placed) {
      setPlaced(placed + 1);
      setDeck(deck.filter((entry) => entry !== step));
      setMiss(null);
    } else {
      setMiss(step);
      setOrderMistakes((count) => count + 1);
    }
  }

  function pickBlock(block: number) {
    if (choice !== null) return;
    setChoice(block);
    if (block === snippets[queue[position]].block) setHits((count) => count + 1);
  }

  function advance() {
    if (position < queue.length - 1) {
      setPosition(position + 1);
      setChoice(null);
      headingRef.current?.focus({ preventScroll: true });
      sectionRef.current?.scrollIntoView({ block: "start", behavior: scrollBehavior() });
    } else {
      setStage("done");
    }
  }

  const totalSeconds = steps.reduce((sum, step) => sum + step.seconds, 0);
  const orderDone = placed === steps.length;
  const snippet = stage === "match" ? snippets[queue[position]] : null;

  return (
    <section ref={sectionRef} aria-labelledby="practice-heading" className="mt-4 scroll-mt-24">
      <div className="mb-2.5 flex items-center">
        <h2 id="practice-heading" className="section-title">
          Übung: Bausteine zuordnen
        </h2>
        <Info id="akademie.uebung" />
      </div>

      {stage === "intro" && (
        <div className="surface p-4">
          <p className="text-body">
            Zwei kurze Runden: Bring die {steps.length} Schritte des Pitches in die richtige Reihenfolge, dann ordne{" "}
            {snippets.length} Sätze ihrem Baustein zu.
          </p>
          <p className="mt-1 text-footnote text-muted">Zählt nicht fürs Bestehen – üben, so oft du willst.</p>
          <button type="button" className="btn btn-secondary btn-block mt-4" onClick={start}>
            Übung starten
          </button>
        </div>
      )}

      {stage === "order" && (
        <div className="surface p-4">
          <p className="text-footnote text-muted">Runde 1 von 2 · Reihenfolge</p>
          <h3 ref={headingRef} tabIndex={-1} className="mt-1 text-title-3 outline-none">
            {orderDone ? "Dein Pitch steht" : "Was sagst du als Nächstes?"}
          </h3>
          {!orderDone && <p className="mt-1 text-subhead text-muted">Tippe die Schritte in der richtigen Reihenfolge an.</p>}

          {placed > 0 && (
            <ol className="mt-4 space-y-2" aria-label="Deine Reihenfolge">
              {steps.slice(0, placed).map((step, index) => (
                <li key={step.name} className="flex gap-3 rounded-xl bg-accent-tint p-3">
                  <span
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--primary)] text-footnote font-semibold text-[var(--on-primary)]"
                    aria-hidden="true"
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-headline text-accent-ink">
                      {step.name} <span className="font-normal text-muted">· ca. {step.seconds} s</span>
                    </p>
                    <p className="mt-0.5 text-subhead italic text-ink-2">
                      <QuoteText text={step.line} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {!orderDone && (
            <div role="group" aria-label="Offene Schritte" className="mt-4 space-y-2">
              {deck.map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => pickStep(step)}
                  className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-body italic transition-colors ${
                    miss === step ? "bg-danger-tint text-danger" : "bg-fill hover:bg-hover active:bg-press"
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <QuoteText text={steps[step].line} />
                  </span>
                  {miss === step && <IconX className="h-4 w-4 shrink-0" />}
                </button>
              ))}
            </div>
          )}

          <div aria-live="polite">
            {!orderDone && miss !== null && (
              <p className="mt-3 text-subhead text-danger">
                Das ist „{steps[miss].name}“ – der kommt später. Gesucht ist Schritt {placed + 1}.
              </p>
            )}
            {orderDone && (
              <div className="mt-4">
                {/* Die Schritte als Zeitleiste - so lang, wie man sie spricht. */}
                <div className="flex h-8 gap-0.5 overflow-hidden rounded-lg" aria-hidden="true">
                  {steps.map((step, index) => (
                    <span
                      key={step.name}
                      className="grid place-items-center bg-[var(--primary)] text-footnote font-semibold text-[var(--on-primary)]"
                      style={{ flexGrow: step.seconds, opacity: 0.55 + (0.45 * (index + 1)) / steps.length }}
                    >
                      {index + 1}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-subhead text-muted">
                  Zusammen rund {totalSeconds} Sekunden – knapp eine Minute.{" "}
                  {orderMistakes === 0 ? "Ohne einen Fehlgriff." : `${orderMistakes} Fehlgriff${orderMistakes === 1 ? "" : "e"}.`}
                </p>
                <button type="button" className="btn btn-primary btn-block mt-4" onClick={() => setStage("match")}>
                  Weiter: Bausteine zuordnen
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {stage === "match" && snippet && (
        <div className="surface p-4">
          <div className="flex items-baseline justify-between gap-3 text-footnote text-muted">
            <span>
              Runde 2 von 2 · Satz {position + 1} von {queue.length}
            </span>
            <span>{hits} richtig</span>
          </div>
          <ProgressBar
            value={position + (choice !== null ? 1 : 0)}
            max={queue.length}
            label="Fortschritt in der Übung"
            className="mt-2"
          />
          <p className="mt-4 text-title-3 italic">
            <QuoteText text={snippet.text} />
          </p>
          <h3 ref={headingRef} tabIndex={-1} id="practice-question" className="mt-2 text-subhead text-muted outline-none">
            Welcher Baustein ist das?
          </h3>
          <div role="group" aria-labelledby="practice-question" className="mt-3 grid grid-cols-2 gap-2">
            {blocks.map((block, index) => {
              const isAnswer = choice !== null && index === snippet.block;
              const isWrongPick = choice === index && !isAnswer;
              const tone = isAnswer
                ? "bg-accent-tint text-accent-ink font-semibold"
                : isWrongPick
                  ? "bg-danger-tint text-danger font-semibold"
                  : choice !== null
                    ? "bg-fill text-muted"
                    : "bg-fill hover:bg-hover active:bg-press";
              return (
                <button
                  key={block.name}
                  type="button"
                  disabled={choice !== null}
                  aria-pressed={choice === index}
                  onClick={() => pickBlock(index)}
                  className={`flex min-h-12 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-subhead hyphens-auto transition-colors ${tone}`}
                  lang="de"
                >
                  <span className="min-w-0 flex-1">{block.name}</span>
                  {isAnswer && <IconCheck className="h-4 w-4 shrink-0" />}
                  {isWrongPick && <IconX className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>
          <div ref={feedbackRef} className="scroll-mb-28">
            <div aria-live="polite">
              {choice !== null && (
                <div className={`mt-4 rounded-xl p-3 ${choice === snippet.block ? "bg-accent-tint" : "bg-danger-tint"}`}>
                  <p className={`text-headline ${choice === snippet.block ? "text-accent-ink" : "text-danger"}`}>
                    {choice === snippet.block ? "Richtig" : `Nicht ganz – das ist „${blocks[snippet.block].name}“`}
                  </p>
                  <p className="mt-1 text-body text-ink">{snippet.why}</p>
                  <p className="mt-1 text-subhead text-ink-2">
                    {blocks[snippet.block].name}: {blocks[snippet.block].meaning}
                  </p>
                </div>
              )}
            </div>
            {choice !== null && (
              <button type="button" className="btn btn-primary btn-block mt-4" onClick={advance}>
                {position < queue.length - 1 ? "Weiter" : "Auswerten"}
              </button>
            )}
          </div>
        </div>
      )}

      {stage === "done" && (
        <div className="surface px-4 py-6 text-center">
          <span
            className="check-pop mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent-tint text-accent-ink"
            aria-hidden="true"
          >
            <IconCheck className="h-7 w-7" />
          </span>
          <h3 ref={headingRef} tabIndex={-1} className="mt-4 text-title-2 outline-none">
            Übung geschafft
          </h3>
          <p className="mt-1 text-subhead text-muted">
            Reihenfolge {orderMistakes === 0 ? "ohne Fehlgriff" : `mit ${orderMistakes} Fehlgriff${orderMistakes === 1 ? "" : "en"}`} ·
            Bausteine {hits} von {snippets.length} richtig
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <a href="#quiz" className="btn btn-primary btn-block">
              Zum Quiz
            </a>
            <button type="button" className="btn btn-secondary btn-block" onClick={start}>
              Nochmal üben
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
