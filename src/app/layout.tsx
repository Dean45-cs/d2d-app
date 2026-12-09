import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ServiceWorker } from "@/components/ServiceWorker";
import { PowerMode } from "@/components/PowerSave";
import { POWER_SCRIPT } from "@/lib/power";
import { PREFS_SCRIPT } from "@/lib/preferences";
import { LITE_SCRIPT } from "@/lib/lite";
import { LEGACY_SCRIPT } from "@/lib/legacy";
import { PrefsSync } from "@/components/PrefsSync";
import { HelpHost } from "@/components/Info";

export const metadata: Metadata = {
  title: { default: "CarlssonSales", template: "%s · CarlssonSales" },
  description: "Gebiete, Türerfassung und Energiepreise für den Haustürvertrieb von Strom und Gas.",
  manifest: "/manifest.webmanifest",
  applicationName: "CarlssonSales",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  // Startet vom Home-Bildschirm ohne Safari-Leisten. "default": die
  // Statusleiste nimmt die Hintergrundfarbe (theme-color) an und bleibt in
  // Hell und Dunkel lesbar.
  appleWebApp: {
    capable: true,
    title: "Carlsson",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
  other: {
    // Aeltere iOS-Versionen starten ohne Safari-Leisten nur mit diesem Tag.
    "apple-mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  // Inhalt bis unter Notch und Home-Indikator; Abstaende per env(safe-area-inset-*).
  viewportFit: "cover",
  // Immer hell: der Grund der Marke.
  themeColor: "#f1f2f9",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // Energiesparmodus und Einstellungen (Farbe, Hell/Dunkel, Textgroesse ...)
    // setzen ihre Merkmale schon vor React (POWER_SCRIPT, PREFS_SCRIPT), ebenso
    // die leichte Darstellung fuer schwache Geraete (LITE_SCRIPT). LEGACY_SCRIPT
    // hilft aelteren Browsern (Galaxy Tab A & Co.) - in neuen tut es nichts.
    // Die Marke (Schwarz, Koenigsblau, Mandarine) und Hell sind fest - schon im HTML vom Server.
    <html lang="de" data-brand="neu" data-theme="light" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: POWER_SCRIPT + PREFS_SCRIPT + LITE_SCRIPT + LEGACY_SCRIPT }} />
        {children}
        <ServiceWorker />
        <PowerMode />
        <PrefsSync />
        <HelpHost />
      </body>
    </html>
  );
}
