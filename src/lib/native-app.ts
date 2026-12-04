/*
 * Erkennt die native iPad-/iPhone-App (ios/, Capacitor - siehe docs/IPHONE-IPAD.md).
 *
 * Die App laedt dieselbe Web-App, haengt aber diese Marke an die Kennung des
 * Browsers an (capacitor.config.json, appendUserAgent). Sie ist dort schon
 * "installiert": kein Hinweis auf "Zum Home-Bildschirm", und Web-Push gibt
 * es in der App-Ansicht von iOS nicht.
 */

export const NATIVE_APP_MARK = "CarlssonSalesApp";

export function isNativeApp(userAgent?: string): boolean {
  const ua = userAgent ?? (typeof navigator === "undefined" ? "" : navigator.userAgent);
  return ua.includes(NATIVE_APP_MARK);
}
