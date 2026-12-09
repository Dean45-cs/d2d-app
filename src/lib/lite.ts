/**
 * Leichte Darstellung - fuer aeltere und einfache Geraete (etwa ein Samsung
 * Galaxy Tab A mit 2 GB Speicher). Glas (Unschaerfe hinter Leisten und
 * Blaettern), weiche grosse Schatten und Animationen kosten auf deren
 * Grafikchip so viel, dass Rollen und Tippen ruckeln. Leicht heisst:
 *  - feste Flaechen statt Glas, flache Schatten,
 *  - keine Animationen und Uebergaenge,
 *  - Schrift ohne aufwendige Feinsatz-Berechnung (text-rendering),
 *  - Karten in einfacher Aufloesung, ohne Ueberblenden und ohne 3D.
 * Akku, Ortung und Nachfragen bleiben wie eingestellt - dafuer ist der
 * Super-Energiesparmodus da (power.ts).
 *
 * Gilt je Geraet. Ohne Wahl entscheidet das Geraet selbst (LITE_SCRIPT):
 * wenig Arbeitsspeicher, wenige Kerne, ein alter Browser oder ein
 * einfaches Android-Tablet. Laeuft ausschliesslich im Browser.
 */

/** Wo das Geraet die Wahl speichert: "on", "off" - fehlt = automatisch. */
export const LITE_KEY = "d2d.lite";
const LITE_EVENT = "d2d-lite";

export type LiteChoice = "on" | "off" | "auto";

/**
 * Laeuft vor dem ersten Bild (Wurzel-Layout) - als ES5, denn gerade alte
 * Browser sollen es verstehen. Setzt data-weak="1", wenn das Geraet
 * schwach wirkt, und data-lite="on", wenn die leichte Darstellung gilt.
 * Muss zu weakDevice() unten passen (dort fuer Tests nachgebaut).
 *
 * Schwach heisst:
 *  - hoechstens 2 GB Arbeitsspeicher (navigator.deviceMemory), oder
 *  - Android mit hoechstens 4 Kernen, oder
 *  - Chrome bzw. Samsung Internet aelter als Version 100 (Anfang 2022), oder
 *  - Android-Tablet mit grober Aufloesung (hoechstens 1,5 Bildpunkte je
 *    Punkt) und hoechstens 4 GB - so sehen die einfachen Tablets aus
 *    (Galaxy Tab A, Tab A7 Lite ...). Samsung Internet gibt sich auf
 *    Tablets als Linux-Rechner aus; Linux mit Touch zaehlt darum mit.
 */
export const LITE_SCRIPT = `try{(function(){var d=document.documentElement,n=navigator,u=n.userAgent,s=localStorage.getItem(${JSON.stringify(LITE_KEY)}),m=n.deviceMemory,c=n.hardwareConcurrency,v=/Chrom(?:e|ium)\\/(\\d+)/.exec(u),a=/Android/.test(u)||(/Linux/.test(u)&&n.maxTouchPoints>0),r=window.devicePixelRatio||1,w=(m&&m<=2)||(a&&c&&c<=4)||(v&&+v[1]<100)||(a&&r<=1.5&&(!m||m<=4));if(w)d.setAttribute("data-weak","1");if(s==="on"||(s!=="off"&&w))d.setAttribute("data-lite","on")})()}catch(e){}`;

/** Die Merkmale, nach denen LITE_SCRIPT entscheidet - fuer Tests. */
export interface DeviceHints {
  userAgent: string;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  maxTouchPoints?: number;
  devicePixelRatio?: number;
}

/** Wirkt das Geraet schwach? Dieselbe Regel wie LITE_SCRIPT. */
export function weakDevice(hints: DeviceHints): boolean {
  const { userAgent, deviceMemory: memory, hardwareConcurrency: cores } = hints;
  const chrome = /Chrom(?:e|ium)\/(\d+)/.exec(userAgent);
  const android = /Android/.test(userAgent) || (/Linux/.test(userAgent) && (hints.maxTouchPoints ?? 0) > 0);
  const ratio = hints.devicePixelRatio || 1;
  return Boolean(
    (memory && memory <= 2) ||
      (android && cores && cores <= 4) ||
      (chrome && Number(chrome[1]) < 100) ||
      (android && ratio <= 1.5 && (!memory || memory <= 4)),
  );
}

/** Hat LITE_SCRIPT das Geraet als schwach erkannt? */
export function detectedWeak(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.weak === "1";
}

/** Gilt die leichte Darstellung gerade? Liest die Seite - stimmt schon vor React. */
export function liteMode(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.lite === "on";
}

/** Was auf diesem Geraet gewaehlt ist. */
export function storedLite(): LiteChoice {
  try {
    const value = window.localStorage.getItem(LITE_KEY);
    return value === "on" || value === "off" ? value : "auto";
  } catch {
    return "auto";
  }
}

/** Merkmal am <html> nach Wahl und Geraet setzen. */
export function applyLite(choice: LiteChoice = storedLite()): void {
  const root = document.documentElement;
  const on = choice === "on" || (choice === "auto" && detectedWeak());
  if (on) root.dataset.lite = "on";
  else delete root.dataset.lite;
}

/**
 * Ein- oder ausschalten. Entspricht die Wahl dem, was das Geraet ohnehin
 * taete, bleibt es bei "automatisch" - so greift die Erkennung weiter.
 */
export function setLite(on: boolean): void {
  const choice: LiteChoice = on === detectedWeak() ? "auto" : on ? "on" : "off";
  try {
    if (choice === "auto") window.localStorage.removeItem(LITE_KEY);
    else window.localStorage.setItem(LITE_KEY, choice);
  } catch {
    // Privater Modus: dann gilt der Schalter bis zum Neuladen.
  }
  applyLite(choice);
  window.dispatchEvent(new Event(LITE_EVENT));
}

/** Zurueck auf "automatisch" - das Geraet entscheidet wieder selbst. */
export function resetLite(): void {
  try {
    window.localStorage.removeItem(LITE_KEY);
  } catch {
    // Ohne Speicher gab es auch keine Wahl.
  }
  applyLite("auto");
  window.dispatchEvent(new Event(LITE_EVENT));
}

/** Meldet jeden Wechsel - auch aus einem anderen Fenster der App. */
export function onLiteChange(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== LITE_KEY) return;
    applyLite();
    listener();
  };
  window.addEventListener(LITE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(LITE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Ruhige Bewegung: reduzierte Bewegung, Energiesparmodus, "Animationen aus" oder leichte Darstellung. */
export function stillMotion(): boolean {
  const root = document.documentElement;
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    root.dataset.power === "save" ||
    root.dataset.motion === "off" ||
    root.dataset.lite === "on"
  );
}
