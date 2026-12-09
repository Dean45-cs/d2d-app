"use client";

import { useEffect, useState, type ReactNode } from "react";
import { IconChevronRight, IconMore, IconShare } from "./icons";
import { LogoMark } from "./Logo";
import { Sheet } from "./Sheet";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Platform = "ios" | "samsung" | "android";

/** Wo laeuft die Seite? Samsung Internet hat ein eigenes Menue. */
function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/SamsungBrowser/.test(ua)) return "samsung";
  // Das iPad meldet sich seit iPadOS 13 als Mac - verraten wird es vom Touchscreen.
  if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  return "android";
}

/** Die Schritte je Browser - falls der Browser keinen eigenen Installieren-Dialog anbietet. */
const GUIDE: Record<Platform, ReactNode[]> = {
  ios: [
    <>
      <IconShare className="h-5 w-5 text-accent-ink" />
      Teilen antippen
    </>,
    "„Zum Home-Bildschirm“",
    "„Hinzufügen“",
  ],
  android: [
    <>
      <IconMore className="h-5 w-5 rotate-90 text-accent-ink" />
      Oben rechts das Menü (⋮) antippen
    </>,
    "„App installieren“ oder „Zum Startbildschirm hinzufügen“",
    "„Installieren“ bestätigen",
  ],
  samsung: [
    "Unten rechts das Menü (☰) antippen",
    "„Seite hinzufügen zu“ (oder „Hinzufügen zu“)",
    "„Startbildschirm“ wählen und „Hinzufügen“",
  ],
};

/**
 * "Als App installieren" als Zeile in den Einstellungen - solange die App noch im
 * Browser laeuft. Android/Chrome zeigt den eigenen Dialog, sonst fuehrt eine
 * kurze Anleitung durch die Schritte: iPhone/iPad (Teilen), Chrome auf
 * Android (Menue ⋮) und Samsung Internet (Menue ☰) - etwa auf einem Galaxy Tab.
 */
export function InstallCell() {
  const [show, setShow] = useState(false);
  const [guide, setGuide] = useState(false);
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [platform, setPlatform] = useState<Platform>("ios");

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;
    setPlatform(detectPlatform());
    setShow(true);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  async function install() {
    if (!promptEvent) {
      setGuide(true);
      return;
    }
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    setPromptEvent(null);
    if (choice.outcome === "accepted") setShow(false);
  }

  if (!show) return null;

  // Eine eigene Zeile der Liste - verschwindet ganz, wenn die App schon installiert ist.
  return (
    <li>
      <button type="button" className="cell cell-tap" onClick={() => void install()}>
        <LogoMark size={32} />
        <span className="min-w-0 flex-1 truncate text-body">Als App installieren</span>
        <IconChevronRight className="cell-chevron" />
      </button>
      {guide && (
        <Sheet title={platform === "ios" ? "Zum Home-Bildschirm" : "Auf den Startbildschirm"} onClose={() => setGuide(false)}>
          <ol className="list">
            {GUIDE[platform].map((step, index) => (
              <li key={index} className="cell">
                <span className="glyph">{index + 1}</span>
                <span className="flex flex-1 items-center gap-2 text-body">{step}</span>
              </li>
            ))}
          </ol>
          {platform !== "ios" && (
            <p className="list-footer">
              Danach startet die App vom Startbildschirm im Vollbild – ohne Adressleiste, auch ohne Netz.
            </p>
          )}
        </Sheet>
      )}
    </li>
  );
}
