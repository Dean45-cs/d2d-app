"use client";

import { useMemo } from "react";
import { IconCheck, IconContrast, IconLayers, IconMoon, IconSparkles, IconSun } from "@/components/icons";
import { LogoGlyph, LogoMark } from "@/components/Logo";
import { usePowerSaving } from "@/components/PowerSave";
import { usePrefs } from "@/components/PrefsSync";
import { ListLabel, PageHeader, ProgressRing, Switch } from "@/components/ui";
import { PrefChoice, PrefSwitch, SettingIcon } from "@/components/settings/controls";
import {
  ACCENT_IDS,
  ACCENT_LABEL,
  BRAND_COLORS,
  BRAND_COLOR_LABEL,
  BRAND_ID,
  BRAND_LABEL,
  type AccentId,
} from "@/lib/accents";
import { setPrefs, type ThemeChoice } from "@/lib/preferences";
import { buildBrandPalette, buildPalette, type Palette } from "@/lib/theme-palette";

/**
 * Darstellung: neue Marke (Beta), Hell/Dunkel, Akzentfarbe, Schrift und
 * Effekte. Jede Wahl wirkt sofort auf die ganze App - die Vorschau oben ist
 * die App selbst.
 */
export function AppearanceSettings() {
  const prefs = usePrefs();
  const saving = usePowerSaving();
  const palettes = useMemo(() => new Map(ACCENT_IDS.map((id) => [id, buildPalette(id)])), []);
  const brandPalette = useMemo(() => buildBrandPalette(), []);
  const brand = prefs.brandBeta;
  const current = brand ? brandPalette : palettes.get(prefs.accent)!;

  return (
    <div className="page-narrow">
      <PageHeader title="Darstellung" back={{ href: "/einstellungen", label: "Einstellungen" }} />

      <Preview />

      <BrandBeta />

      <ListLabel>Erscheinungsbild</ListLabel>
      <div className="surface p-4">
        <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Erscheinungsbild">
          {(["system", "light", "dark"] as const).map((mode) => (
            <ModeTile
              key={mode}
              mode={mode}
              palette={current}
              selected={(saving ? "dark" : prefs.theme) === mode}
              disabled={saving}
              onPick={() => setPrefs({ theme: mode })}
            />
          ))}
        </div>
      </div>
      <p className="list-footer">
        {saving
          ? "Im Super-Energiesparmodus ist die App immer dunkel."
          : "Automatisch folgt Hell und Dunkel dem Gerät – abends dunkel, wenn das System es auch ist."}
      </p>

      <ListLabel>Akzentfarbe</ListLabel>
      {/* Die neue Marke bringt ihre Farben mit - die Akzentfarbe bleibt gespeichert und gilt wieder, wenn sie aus ist. */}
      <div className={`surface px-2 py-4 transition-opacity ${brand ? "opacity-45" : ""}`}>
        <div className="grid grid-cols-5 gap-y-4" role="radiogroup" aria-label="Akzentfarbe">
          {ACCENT_IDS.map((id) => (
            <AccentSwatch
              key={id}
              id={id}
              palette={palettes.get(id)!}
              selected={prefs.accent === id}
              disabled={brand}
              onPick={() => setPrefs({ accent: id })}
            />
          ))}
        </div>
      </div>
      <ul className="list list-icons mt-4">
        <PrefSwitch
          name="tint"
          title="Flächen tönen"
          subtitle={brand ? "Die neue Marke tönt ihre Flächen selbst" : "Grund, Linien und Glas mit einem Hauch der Akzentfarbe"}
          icon={<SettingIcon tone="purple"><IconLayers /></SettingIcon>}
          disabled={brand}
        />
      </ul>
      <p className="list-footer">
        {brand
          ? "Die neue Marke bringt ihre eigenen Farben mit. Deine Akzentfarbe gilt wieder, sobald du die Beta ausschaltest."
          : "Knöpfe, Schrift, Kopfkarte, Logo und die Preisstufen der Karte nehmen die Farbe an. Rot und Bernstein bleiben Warnungen – immer mit Wort oder Zeichen."}
      </p>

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

      <ListLabel>Effekte</ListLabel>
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
        <PrefSwitch
          name="tabbarShrink"
          title="Reiterleiste verkleinern"
          subtitle="Beim Rollen schrumpft sie auf den aktiven Reiter (Handy)"
          icon={<SettingIcon tone="teal"><IconSparkles /></SettingIcon>}
        />
      </ul>
    </div>
  );
}

/** Die App im Kleinen - aus denselben Bausteinen, darum immer im aktuellen Stand. */
function Preview() {
  return (
    <section className="surface overflow-hidden p-4" aria-label="Vorschau">
      <div className="flex items-center gap-3">
        <LogoMark size={44} />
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
    </section>
  );
}

/**
 * Die neue Marke (Beta): ihr Zeichen, ihre drei Farben wie auf den
 * Farbkarten und der Schalter. Das Symbol zeigt immer die neue Marke - auch,
 * solange sie aus ist.
 */
function BrandBeta() {
  return (
    <>
      <ListLabel>{BRAND_LABEL}</ListLabel>
      <section className="surface p-4" aria-label={`${BRAND_LABEL} (Beta)`}>
        <div className="flex items-center gap-3">
          <LogoMark size={56} variant="neu" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-headline">
              Die offene Tür
              <span className="badge" style={{ background: BRAND_COLORS.orange, color: BRAND_COLORS.ink }}>
                Beta
              </span>
            </p>
            <p className="text-footnote text-muted">Das Licht im Türrahmen formt ein C – dahinter wartet der Abschluss.</p>
          </div>
        </div>
        <ul className="mt-4 grid grid-cols-3 gap-2" aria-label="Farben der neuen Marke">
          {(["ink", "blue", "orange"] as const).map((name) => (
            <BrandColorCard key={name} name={name} />
          ))}
        </ul>
      </section>
      <ul className="list list-icons mt-4">
        <PrefSwitch
          name="brandBeta"
          title="Neue Marke testen"
          subtitle="Farben und Logo der ganzen App – jederzeit zurück"
          icon={
            <SettingIcon tone="blue">
              <LogoGlyph variant="neu" />
            </SettingIcon>
          }
        />
      </ul>
      <p className="list-footer">
        Königsblau bedient, Mandarine zeigt Hauptaktion und Abschluss, Schwarz trägt die Schrift. Gilt nur auf diesem
        Gerät; das Symbol auf dem Home-Bildschirm bleibt vorerst das bisherige.
      </p>
    </>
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
      className="flex aspect-[5/4] min-w-0 flex-col justify-end gap-0.5 rounded-lg p-2.5 ring-1 ring-inset ring-separator"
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

/** Hell, Dunkel, Automatisch - als kleines Bild der App in der gewaehlten Farbe. */
function ModeTile({
  mode,
  palette,
  selected,
  disabled,
  onPick,
}: {
  mode: ThemeChoice;
  palette: Palette;
  selected: boolean;
  disabled: boolean;
  onPick: () => void;
}) {
  const label = mode === "system" ? "Automatisch" : mode === "light" ? "Hell" : "Dunkel";
  const Icon = mode === "dark" ? IconMoon : IconSun;
  // Der Balken unten ist die Hauptaktion - in der neuen Marke Mandarine, sonst die Akzentfarbe.
  const brand = palette.id === BRAND_ID;
  const light = {
    bg: palette.light.bg,
    card: "#ffffff",
    ink: palette.light.ink,
    line: palette.light.chartSoft,
    accent: palette.light.accent,
    primary: brand ? palette.light.primaryTop : palette.light.accent,
  };
  const dark = {
    bg: "#000000",
    card: palette.dark.surface,
    ink: palette.dark.ink,
    line: palette.dark.chartSoft,
    accent: palette.dark.accent,
    primary: brand ? palette.dark.primaryTop : palette.dark.accent,
  };
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      disabled={disabled}
      onClick={onPick}
      className="group flex flex-col items-center gap-2 disabled:opacity-60"
    >
      <span
        className={`relative block aspect-[3/4] w-full max-w-[104px] overflow-hidden rounded-lg ring-1 ring-separator transition-shadow ${
          selected ? "!ring-[3px] !ring-accent" : ""
        }`}
        aria-hidden="true"
      >
        {mode === "system" ? (
          <>
            <MiniApp colors={light} />
            <span className="absolute inset-0 [clip-path:polygon(100%_0,100%_100%,0_100%)]">
              <MiniApp colors={dark} />
            </span>
          </>
        ) : (
          <MiniApp colors={mode === "light" ? light : dark} />
        )}
      </span>
      <span className="flex items-center gap-1 text-subhead font-semibold">
        <Icon className="h-4 w-4 text-muted" />
        {label}
      </span>
      <span
        className={`grid h-5 w-5 place-items-center rounded-full ${selected ? "bg-accent text-on-accent" : "ring-1 ring-separator"}`}
        aria-hidden="true"
      >
        {selected && <IconCheck className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}

function MiniApp({
  colors,
}: {
  colors: { bg: string; card: string; ink: string; line: string; accent: string; primary: string };
}) {
  return (
    <span className="absolute inset-0 flex flex-col gap-1.5 p-2" style={{ background: colors.bg }}>
      <span className="h-1.5 w-1/2 rounded-full" style={{ background: colors.ink, opacity: 0.85 }} />
      <span className="flex flex-col gap-1 rounded-md p-1.5" style={{ background: colors.card }}>
        <span className="h-1 w-3/4 rounded-full" style={{ background: colors.line }} />
        <span className="h-1 w-1/2 rounded-full" style={{ background: colors.line }} />
      </span>
      <span className="flex flex-col gap-1 rounded-md p-1.5" style={{ background: colors.card }}>
        <span className="h-1 w-2/3 rounded-full" style={{ background: colors.line }} />
        <span className="h-1 w-1/3 rounded-full" style={{ background: colors.accent }} />
      </span>
      <span className="mt-auto h-3 w-full rounded-full" style={{ background: colors.primary }} />
    </span>
  );
}

/** Ein Farbknopf: die Farbe flach als Kreis, gewaehlt mit Ring und Haken - wie die Akzentfarben des Systems. */
function AccentSwatch({
  id,
  palette,
  selected,
  disabled,
  onPick,
}: {
  id: AccentId;
  palette: Palette;
  selected: boolean;
  disabled?: boolean;
  onPick: () => void;
}) {
  const { accent } = palette.light;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={ACCENT_LABEL[id]}
      disabled={disabled}
      onClick={onPick}
      className="flex min-w-0 flex-col items-center gap-1.5"
    >
      <span
        className={`grid h-9 w-9 place-items-center rounded-full text-white transition-transform active:scale-95 ${
          selected ? "ring-2 ring-offset-[3px] ring-offset-surface" : ""
        }`}
        style={{
          background: accent,
          // Der Ring in der Farbe selbst - so steht die Wahl auch neben ihrer Nachbarin fest.
          ["--tw-ring-color" as string]: accent,
        }}
      >
        {selected && <IconCheck className="h-4 w-4" />}
      </span>
      <span className={`max-w-full truncate text-caption ${selected ? "font-semibold text-ink" : "text-muted"}`}>
        {ACCENT_LABEL[id]}
      </span>
    </button>
  );
}

function SizeSample({ size }: { size: number }) {
  return (
    <span className="glyph font-semibold" style={{ fontSize: size }} aria-hidden="true">
      Aa
    </span>
  );
}
