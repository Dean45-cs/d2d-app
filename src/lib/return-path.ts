/**
 * Wohin es nach der Anmeldung geht ("/login?weiter=/gebiete/12") - etwa
 * aus einem geteilten Gebiet heraus. Nur Seiten dieser App: keine fremden
 * Adressen ("//boese.de", "https://..."), keine Schnittstellen, nicht
 * wieder die Anmeldung. Alles andere ergibt null - dann gilt die Startseite.
 */
export function returnPath(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 300) return null;
  if (!/^\/[A-Za-z0-9/_\-.~?=&%]*$/.test(value)) return null;
  if (value.startsWith("//") || value.includes("/..") || value.includes("%2f") || value.includes("%2F")) return null;
  const path = value.split("?")[0];
  if (path === "/login" || path.startsWith("/login/") || path === "/api" || path.startsWith("/api/")) return null;
  return value;
}
