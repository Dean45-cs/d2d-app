/*
 * Datum und Zahl formatieren, mit gemerkten Intl-Formatierern.
 *
 * toLocaleString, toLocaleDateString und toLocaleTimeString mit Optionen
 * bauen bei jedem Aufruf einen neuen Formatierer: rund 15 µs fuer eine Zahl
 * und 40 µs fuer ein Datum, auf dem Handy ein Vielfaches. In Listen und
 * Exporten mit Tausenden Zeilen wird daraus eine halbe Sekunde und mehr.
 * Ein gemerkter Formatierer liefert dasselbe in unter einer Mikrosekunde.
 *
 * Die Optionen nennen die gewuenschten Felder (day, month, hour ...) - dann
 * gleicht das Ergebnis dem jeweiligen toLocale…String. Ohne Felder zeigt Intl
 * wie toLocaleDateString das Datum.
 */

const dates = new Map<string, Intl.DateTimeFormat>();
const numbers = new Map<string, Intl.NumberFormat>();

function dateFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale} ${JSON.stringify(options)}`;
  let format = dates.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, options);
    dates.set(key, format);
  }
  return format;
}

function numberFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale} ${JSON.stringify(options)}`;
  let format = numbers.get(key);
  if (!format) {
    format = new Intl.NumberFormat(locale, options);
    numbers.set(key, format);
  }
  return format;
}

/** Wie `date.toLocaleDateString(locale, options)` (oder …TimeString, …String) - nur schneller. */
export function formatDate(date: Date, locale: string, options: Intl.DateTimeFormatOptions): string {
  // toLocale…String liefert hier "Invalid Date", Intl wuerde werfen.
  if (Number.isNaN(date.getTime())) return "Invalid Date";
  return dateFormat(locale, options).format(date);
}

/** Wie `value.toLocaleString(locale, options)` - nur schneller. */
export function formatNumber(value: number, locale: string, options: Intl.NumberFormatOptions): string {
  return numberFormat(locale, options).format(value);
}
