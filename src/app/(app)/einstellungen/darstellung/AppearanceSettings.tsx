"use client";

import { IconContrast, IconInfo, IconLayers, IconSearch, IconSparkles } from "@/components/icons";
import { Info } from "@/components/Info";
import { LogoMark } from "@/components/Logo";
import { usePowerSaving } from "@/components/PowerSave";
import { Cell, ListLabel, PageHeader, ProgressRing, Switch } from "@/components/ui";
import { PrefChoice, PrefSwitch, SettingIcon } from "@/components/settings/controls";
import { BRAND_COLORS, BRAND_COLOR_LABEL } from "@/lib/accents";

/**
 * Darstellung: die Marke (fest - Schwarz, Koenigsblau, Mandarine, immer
 * hell), dazu Textgroesse und Effekte. Jede Wahl wirkt sofort auf die ganze
 * App - die Vorschau oben ist die App selbst.
 */
export function AppearanceSettings() {
  const saving = usePowerSaving();

  return (
    <div className="page-narrow">
      <PageHeader title="Darstellung" info="einst.darstellung" />

      <Brand />

      <ListLabel>Textgröße</ListLabel>
      <ul className="list" role="radiogroup" aria-label="Textgröße">
        <PrefChoice
          name="textSize"
          label="Textgröße"
          choices={[
            { value: "m", label: "Standard", leading: <SizeSample size={15} /> },
            { value: "l", label: "Groß", leading: <SizeSample size={17} /> },
            { value: "xl", label: "Sehr groß", leading: <SizeSample size={19} /> },
          ]}
        />
      </ul>
      <p className="list-footer">Alles wächst mit – Schrift, Knöpfe und Abstände.</p>

      <ListLabel info="einst.effekte">Effekte</ListLabel>
      <ul className="list list-icons">
        <PrefSwitch
          name="glass"
          title="Glas"
          subtitle={saving ? "Im Energiesparmodus aus" : "Leisten und Blätter durchscheinend – aus: feste Flächen"}
          icon={<SettingIcon tone="blue"><IconLayers /></SettingIcon>}
          disabled={saving}
        />
        <PrefSwitch
          name="motion"
          title="Animationen"
          subtitle={saving ? "Im Energiesparmodus aus" : "Übergänge, Blätter, Haken beim Abschluss"}
          icon={<SettingIcon tone="indigo"><IconSparkles /></SettingIcon>}
          disabled={saving}
        />
        <PrefSwitch
          name="contrast"
          title="Kontrast erhöhen"
          subtitle="Kräftigere Linien und Schrift, feste Flächen – gut in der Sonne"
          icon={<SettingIcon tone="slate"><IconContrast /></SettingIcon>}
        />
      </ul>

      <ListLabel info="einst.hinweise">Erklärungen</ListLabel>
      <ul className="list list-icons">
        <PrefSwitch
          name="hints"
          title="Info-Symbole (i)"
          subtitle="Neben Begriffen und Zahlen – ein Tipp erklärt, wofür etwas da ist"
          icon={<SettingIcon tone="teal"><IconInfo /></SettingIcon>}
        />
        <li>
          <Cell
            href="/hilfe"
            icon={<SettingIcon tone="teal"><IconSearch /></SettingIcon>}
            title="Hilfe"
            subtitle="Alle Erklärungen zum Nachlesen und Suchen – auch ohne Symbole"
            wrap
          />
        </li>
      </ul>
      <p className="list-footer">Aus: Die Symbole verschwinden überall. Sie laufen nie von selbst auf.</p>
    </div>
  );
}

/** Die Marke: Zeichen, die drei Farben wie auf den Farbkarten und die App im Kleinen. */
function Brand() {
  return (
    <section className="surface p-4" aria-label="Marke">
      <div className="flex items-center gap-3">
        <LogoMark size={48} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 text-headline">
            Carlsson Energie
            <Info id="einst.marke" />
          </p>
          <p className="text-footnote text-muted">Zwei Bögen, ein Kreis – das Zeichen der Marke. In der App: Königsblau bedient, Mandarine ist das Ziel, Schwarz trägt.</p>
        </div>
      </div>
      <ul className="mt-4 grid grid-cols-3 gap-2" aria-label="Farben der Marke">
        {(["ink", "blue", "orange"] as const).map((name) => (
          <BrandColorCard key={name} name={name} />
        ))}
      </ul>
      <Preview />
    </section>
  );
}

/** Die App im Kleinen - aus denselben Bausteinen, darum immer im aktuellen Stand. */
function Preview() {
  return (
    <div className="mt-4 border-t border-separator pt-4" aria-label="Vorschau">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="hero-lead-label">Abschlüsse heute</p>
          <p className="flex items-baseline gap-2">
            <span className="kpi text-title-1">3</span>
            <span className="hero-note">31 % Quote</span>
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-separator pt-4">
        <span className="btn btn-primary btn-sm pointer-events-none">Auftrag starten</span>
        <span className="badge badge-accent">In Arbeit</span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <ProgressRing value={14} max={20} size={36} stroke={4} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-subhead font-semibold">14 von 20 Türen</span>
          <span className="block truncate text-footnote text-accent-ink">Alle anzeigen</span>
        </span>
        <span className="pointer-events-none">
          <Switch checked onChange={() => undefined} label="Beispiel" />
        </span>
      </div>
    </div>
  );
}

/** Weiche Trennstellen, damit die langen Namen in der schmalen Karte sauber umbrechen. */
const CARD_LABEL: Record<keyof typeof BRAND_COLORS, string> = {
  ink: BRAND_COLOR_LABEL.ink,
  blue: "Königs\u00adblau",
  orange: "Mandarinen\u00adorange",
};

/** Eine Farbkarte: die Farbe als Flaeche, Name und Wert darauf - auf Mandarine in Schwarz (Weiss haette nur 2,5 : 1). */
function BrandColorCard({ name }: { name: keyof typeof BRAND_COLORS }) {
  const hex = BRAND_COLORS[name];
  return (
    <li
      className="flex aspect-[5/2] min-w-0 flex-col justify-end gap-0.5 rounded-lg p-2.5 ring-1 ring-inset ring-separator"
      style={{ background: hex, color: name === "orange" ? BRAND_COLORS.ink : "#ffffff" }}
      aria-label={`${BRAND_COLOR_LABEL[name]} ${hex.toUpperCase()}`}
    >
      <span className="text-caption font-semibold leading-tight" aria-hidden="true">
        {CARD_LABEL[name]}
      </span>
      <span className="font-mono text-[11px] leading-tight" aria-hidden="true">
        {hex.toUpperCase()}
      </span>
    </li>
  );
}

function SizeSample({ size }: { size: number }) {
  return (
    <span className="glyph font-semibold" style={{ fontSize: size }} aria-hidden="true">
      Aa
    </span>
  );
}
