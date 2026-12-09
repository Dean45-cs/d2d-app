"use client";

import { useMemo, useState } from "react";
import { SheetInfo } from "@/components/Info";
import { Sheet } from "@/components/Sheet";
import { IconHome, IconTrendUp } from "@/components/icons";
import { Segmented, euro } from "@/components/ui";
import {
  PRICE_STORIES,
  STAND,
  factorText,
  historyFacts,
  householdCosts,
  millionsText,
  outOfTen,
  roundTen,
  switchersPerDay,
  type HistoryFacts,
  type PriceSparte,
  type SparteStory,
  type Source,
} from "@/lib/price-story";

const ct = (value: number, digits = 1) =>
  `${value.toLocaleString("de-DE", { minimumFractionDigits: digits, maximumFractionDigits: digits })} ct`;
const pct = (value: number) => `${value.toLocaleString("de-DE", { maximumFractionDigits: 1 })} %`;

/**
 * Preisentwicklung zum Vorzeigen: ein Bild, zu dem man an der Tuer redet.
 *
 * Aufgebaut wie ein Verkaufsgespraech, von oben nach unten:
 * 1. Anker - "Strom kostet heute 2,7× so viel wie 2000" mit dem Verlauf.
 * 2. Haeufigkeit - in wie vielen Jahren es teurer wurde (jedes Kaestchen ein Jahr).
 * 3. Dringlichkeit - was die Grundversorger gerade angekuendigt haben.
 * 4. Verlustangst - was Abwarten dem Musterhaushalt im Jahr kostet.
 * 5. Sozialer Beweis - 8 von 10 Haushalten sind schon raus, jeden Tag wechseln Tausende.
 * 6. Vertrauen - jede Zahl mit Quelle und Stand, nichts vom Kunden gespeichert.
 *
 * Nur bundesweite Zahlen, keine Kundendaten, keine Provisionen - der
 * Bildschirm gehoert in dem Moment dem Kunden. Funktioniert ohne Netz.
 */
export function PriceStory({
  initialSparte = "STROM",
  onClose,
}: {
  initialSparte?: PriceSparte;
  onClose: () => void;
}) {
  const [sparte, setSparte] = useState<PriceSparte>(initialSparte);
  const story = PRICE_STORIES[sparte];
  const [householdBySparte, setHouseholdBySparte] = useState<Record<PriceSparte, string>>({
    STROM: PRICE_STORIES.STROM.defaultHousehold,
    GAS: PRICE_STORIES.GAS.defaultHousehold,
  });
  const facts = useMemo(() => historyFacts(story.history), [story]);
  const household = story.households.find((h) => h.key === householdBySparte[sparte]) ?? story.households[0];

  return (
    <Sheet
      title="Preisentwicklung"
      subtitle={`Bundesschnitt für Haushalte · Stand ${STAND}`}
      width="lg"
      action={<SheetInfo id="preise.story" />}
      onClose={onClose}
    >
      <Segmented<PriceSparte>
        ariaLabel="Sparte"
        value={sparte}
        onChange={setSparte}
        options={[
          { value: "STROM", label: "Strom" },
          { value: "GAS", label: "Gas" },
        ]}
      />

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
        <HistoryCard story={story} facts={facts} />
        <div className="grid content-start gap-3">
          <SavingCard
            story={story}
            householdKey={household.key}
            onHousehold={(key) => setHouseholdBySparte((value) => ({ ...value, [sparte]: key }))}
          />
        </div>
        <div className="grid content-start gap-3">
          <AnnouncedCard story={story} />
          <ProofCard story={story} />
        </div>
      </div>

      <Sources story={story} />
    </Sheet>
  );
}

/* ------------------------------- 1 + 2: Verlauf ------------------------------ */

function HistoryCard({ story, facts }: { story: SparteStory; facts: HistoryFacts }) {
  const { first, last } = facts;
  return (
    <section className="hero md:col-span-2" aria-label={`${story.name}preis seit ${first.year}`}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <p className="hero-lead-label">
            {story.name} für Haushalte seit {first.year}
          </p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="kpi hero-value">{factorText(facts.factor)}</span>
            <span className="text-headline font-semibold">so teuer</span>
          </p>
          <p className="mt-1 text-subhead text-ink-2">
            von {ct(first.ct, 2)} auf {ct(last.ct, 2)} pro kWh
          </p>
        </div>
        <dl className="flex gap-6">
          <div>
            <dt className="hero-label">Teurer geworden</dt>
            <dd className="kpi text-title-3">
              {facts.rises} von {facts.years} Jahren
            </dd>
          </div>
          <div>
            <dt className="hero-label">Im Schnitt</dt>
            <dd className="kpi text-title-3">+{pct(Math.round(facts.perYear * 10) / 10)} / Jahr</dd>
          </div>
        </dl>
      </div>

      <PriceChart story={story} facts={facts} />
      <YearStrip facts={facts} />
    </section>
  );
}

/**
 * Der Verlauf als Linie mit Flaeche. Gezeichnet wird in Prozent (SVG ohne
 * feste Proportion), beschriftet in HTML darueber - so bleibt die Schrift
 * auf Handy und iPad gleich gross und scharf.
 */
function PriceChart({ story, facts }: { story: SparteStory; facts: HistoryFacts }) {
  const { history, announced } = story;
  const { first, last, peak } = facts;
  const next = last.ct * (1 + announced.percent / 100);
  const top = Math.max(peak.ct, next) * 1.12;
  // Rechts Platz fuer den angekuendigten Schritt.
  const span = last.year - first.year + Math.max(1.2, (last.year - first.year) * 0.08);
  const x = (year: number) => ((year - first.year) / span) * 100;
  const y = (value: number) => 100 - (value / top) * 100;
  const nextX = x(last.year) + (100 - x(last.year)) * 0.85;

  const line = history.map((p) => `${x(p.year)},${y(p.ct)}`).join(" ");
  const area = `${x(first.year)},100 ${line} ${x(last.year)},100`;
  const decade = history.find((p) => p.year % 10 === 0 && p.year !== first.year && p.year !== last.year);
  const showPeak = peak.year !== last.year && peak.year !== first.year;

  return (
    <figure
      className="relative mt-5 mb-1"
      role="img"
      aria-label={`${story.name}preis von ${first.year} bis heute: ${ct(first.ct, 2)} auf ${ct(last.ct, 2)} pro kWh, Höchststand ${peak.year} mit ${ct(peak.ct, 2)}. Grundversorger kündigen ${announced.percent} Prozent mehr an.`}
    >
      <div className="relative h-44 md:h-56">
        <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {[25, 50, 75].map((g) => (
            <line key={g} x1="0" x2="100" y1={g} y2={g} stroke="var(--separator)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
          <polygon points={area} fill="var(--fill)" />
          <polyline
            points={line}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1={x(last.year)}
            y1={y(last.ct)}
            x2={nextX}
            y2={y(next)}
            stroke="var(--danger)"
            strokeWidth="2.5"
            strokeDasharray="5 4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <Dot left={x(first.year)} top={y(first.ct)} />
        <Dot left={x(last.year)} top={y(last.ct)} strong />
        {showPeak && <Dot left={x(peak.year)} top={y(peak.ct)} />}
        <Dot left={nextX} top={y(next)} danger />

        <Label left={x(first.year)} top={y(first.ct)} align="start" below={false}>
          {ct(first.ct)}
        </Label>
        {showPeak && (
          <Label left={x(peak.year)} top={y(peak.ct)} align={x(peak.year) > 70 ? "end" : "center"} below={false}>
            {peak.year}: {ct(peak.ct)}
          </Label>
        )}
        <Label left={x(last.year)} top={y(last.ct)} align="end" below>
          <span className="font-semibold text-ink">Heute {ct(last.ct)}</span>
        </Label>
      </div>

      <div className="relative mt-1 h-4 text-caption text-muted" aria-hidden="true">
        <span className="absolute" style={{ left: `${x(first.year)}%` }}>
          {first.year}
        </span>
        {decade && (
          <span className="absolute -translate-x-1/2" style={{ left: `${x(decade.year)}%` }}>
            {decade.year}
          </span>
        )}
        <span className="absolute -translate-x-1/2" style={{ left: `${x(last.year)}%` }}>
          {last.year}
        </span>
      </div>
      <figcaption className="mt-2 flex items-center justify-end gap-2 text-footnote font-semibold text-danger">
        <svg className="h-2 w-6 shrink-0" viewBox="0 0 24 8" aria-hidden="true">
          <line x1="1" y1="4" x2="23" y2="4" stroke="currentColor" strokeWidth="2.5" strokeDasharray="5 4" strokeLinecap="round" />
        </svg>
        Grundversorger: +{announced.percent} % angekündigt
      </figcaption>
    </figure>
  );
}

function Dot({ left, top, strong = false, danger = false }: { left: number; top: number; strong?: boolean; danger?: boolean }) {
  const size = strong ? "h-3 w-3" : "h-2 w-2";
  const color = danger ? "bg-danger" : "bg-ink";
  return (
    <span
      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--surface)] ${size} ${color}`}
      style={{ left: `${left}%`, top: `${top}%` }}
      aria-hidden="true"
    />
  );
}

function Label({
  left,
  top,
  align,
  below,
  children,
}: {
  left: number;
  top: number;
  align: "start" | "center" | "end";
  below: boolean;
  children: React.ReactNode;
}) {
  const shift = align === "start" ? "" : align === "center" ? "-translate-x-1/2" : "-translate-x-full";
  return (
    <span
      className={`absolute whitespace-nowrap text-footnote text-ink-2 ${shift} ${below ? "pt-2" : "-translate-y-full pb-2"}`}
      style={{ left: `${left}%`, top: `${top}%` }}
      aria-hidden="true"
    >
      {/* Eigener Grund, damit die Linie die Zahl nicht durchkreuzt. */}
      <span className="rounded-[5px] bg-[var(--surface)] px-1 py-0.5">{children}</span>
    </span>
  );
}

/** Jedes Kaestchen ein Jahr: rot = teurer als im Vorjahr. Zum Zeigen mit dem Finger. */
function YearStrip({ facts }: { facts: HistoryFacts }) {
  return (
    <div className="mt-4 border-t border-separator pt-3">
      <div className="flex gap-[3px]" aria-hidden="true">
        {facts.steps.map((step) => (
          <span
            key={step.year}
            title={`${step.year}: ${step.up ? "teurer" : "günstiger"} als im Vorjahr`}
            className={`h-4 min-w-0 flex-1 rounded-[3px] ${step.up ? "bg-danger" : "bg-fill-strong"}`}
          />
        ))}
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-footnote text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-danger" aria-hidden="true" />
          {facts.rises} Jahre teurer als im Vorjahr
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[3px] bg-fill-strong" aria-hidden="true" />
          {facts.years - facts.rises} günstiger
        </span>
      </p>
    </div>
  );
}

/* -------------------------- 3: Gerade angekuendigt --------------------------- */

function AnnouncedCard({ story }: { story: SparteStory }) {
  const { announced } = story;
  return (
    <section className="surface p-4">
      <p className="inline-flex items-center gap-1.5 text-subhead font-semibold text-danger">
        <IconTrendUp className="h-4 w-4" />
        Gerade angekündigt
      </p>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="kpi text-large-title">{announced.suppliers.toLocaleString("de-DE")}</span>
        <span className="text-headline font-semibold">Grundversorger erhöhen</span>
      </p>
      <p className="mt-1 text-subhead text-ink-2">
        {story.name} wird von {announced.period} teurer – im Schnitt um{" "}
        <span className="font-semibold text-ink">+{announced.percent} %</span>.
      </p>
    </section>
  );
}

/* ---------------------------- 4: Was es den Haushalt kostet ---------------------------- */

function SavingCard({
  story,
  householdKey,
  onHousehold,
}: {
  story: SparteStory;
  householdKey: string;
  onHousehold: (key: string) => void;
}) {
  const household = story.households.find((h) => h.key === householdKey) ?? story.households[0];
  const costs = householdCosts(story, household.kwh);
  const max = Math.max(costs.basicAfter, costs.basicNow, costs.fresh);
  const wins = costs.saving > 0;

  const rows = [
    { key: "after", label: `Grundversorgung nach +${story.announced.percent} %`, value: costs.basicAfter, bar: "bg-danger" },
    { key: "now", label: "Grundversorgung heute", value: costs.basicNow, bar: "bg-fill-strong" },
    { key: "fresh", label: "Neuer Tarif mit Preisgarantie", value: costs.fresh, bar: "bg-accent" },
  ];

  return (
    <section className="surface p-4">
      <p className="text-subhead font-semibold text-muted">Ein Haushalt wie Ihrer</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Haushalt">
        {story.households.map((h) => (
          <button key={h.key} type="button" className="chip" aria-pressed={h.key === household.key} onClick={() => onHousehold(h.key)}>
            {h.label}
          </button>
        ))}
      </div>

      {wins ? (
        <div className="mt-3" aria-live="polite">
          <p className="text-subhead font-semibold text-accent-ink">Wechsel spart rund</p>
          <p className="flex items-baseline gap-2">
            <span className="kpi text-large-title">{euro(roundTen(costs.saving))}</span>
            <span className="text-headline font-semibold">im Jahr</span>
          </p>
          <p className="mt-1 text-subhead text-ink-2">
            Abwarten kostet: die Erhöhung allein macht <span className="font-semibold text-danger">+{euro(costs.increase)}</span> im Jahr.
          </p>
        </div>
      ) : (
        <div className="mt-3" aria-live="polite">
          <p className="text-subhead font-semibold text-danger">Die Erhöhung kostet</p>
          <p className="flex items-baseline gap-2">
            <span className="kpi text-large-title">+{euro(costs.increase)}</span>
            <span className="text-headline font-semibold">im Jahr</span>
          </p>
          <p className="mt-1 text-subhead text-ink-2">Eine Preisgarantie hält den Preis fest, bevor sie greift.</p>
        </div>
      )}

      <ul className="mt-4 space-y-3" aria-label={`Jahreskosten bei ${household.kwh.toLocaleString("de-DE")} kWh`}>
        {rows.map((row) => (
          <li key={row.key}>
            <div className="flex items-baseline justify-between gap-3 text-subhead">
              <span className="min-w-0 truncate text-ink-2">{row.label}</span>
              <span className="kpi shrink-0 font-semibold">{euro(row.value)}</span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-fill" aria-hidden="true">
              <div className={`h-full rounded-full ${row.bar}`} style={{ width: `${Math.max(4, (row.value / max) * 100)}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-footnote text-muted">
        {household.kwh.toLocaleString("de-DE")} kWh im Jahr · Bundesschnitt, Grundpreis anteilig eingerechnet
      </p>
    </section>
  );
}

/* ------------------------------ 5: So machen es alle ------------------------------ */

function ProofCard({ story }: { story: SparteStory }) {
  const { proof } = story;
  const out = outOfTen(proof.outOfBasic);
  const perDay = switchersPerDay(story);
  return (
    <section className="surface p-4">
      <p className="text-subhead font-semibold text-muted">So machen es die anderen</p>
      <div className="mt-3 flex justify-between gap-1" role="img" aria-label={`${out} von 10 Haushalten`}>
        {Array.from({ length: 10 }, (_, i) => (
          <IconHome key={i} className={`h-7 w-7 shrink ${i < out ? "text-accent" : "text-muted opacity-40"}`} />
        ))}
      </div>
      <p className="mt-3 text-headline font-semibold">
        {out} von 10 Haushalten zahlen nicht mehr den Grundversorgungstarif.
      </p>
      <p className="mt-1 text-subhead text-ink-2">
        Jeden Tag wechseln rund <span className="font-semibold text-ink">{perDay.toLocaleString("de-DE")} Haushalte</span> ihren{" "}
        {story.name === "Strom" ? "Stromanbieter" : "Gasanbieter"} – {millionsText(proof.switchers)} im Jahr {proof.switchersYear}.
      </p>
    </section>
  );
}

/* ------------------------------- 6: Quellen ------------------------------- */

function Sources({ story }: { story: SparteStory }) {
  const sources: Source[] = [
    story.historySource,
    story.announced.source,
    story.tariffs.basicSource,
    story.tariffs.newSource,
    story.proof.source,
  ];
  const seen = new Set<string>();
  const unique = sources.filter((s) => (seen.has(s.detail) ? false : (seen.add(s.detail), true)));
  return (
    <footer className="mt-4 px-1 text-footnote text-muted">
      <p className="font-semibold">Quellen</p>
      <ul className="mt-1 space-y-0.5">
        {unique.map((s) => (
          <li key={s.detail}>
            <span className="font-semibold">{s.label}:</span> {s.detail}
          </li>
        ))}
      </ul>
      <p className="mt-2">
        Durchschnittswerte für ganz Deutschland – der Preis vor Ort kann abweichen. Angekündigte Erhöhungen betreffen die
        Grundversorger, die sie gemeldet haben.
      </p>
    </footer>
  );
}
