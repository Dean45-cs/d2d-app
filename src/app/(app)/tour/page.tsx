import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

/**
 * Klinken ist im Arbeitsmodus aufgegangen - es gibt einen Ort fuer die Tuer.
 * Alte Links (Lesezeichen, Push, Termine) fuehren mit ihrer Strasse dorthin.
 */
export default async function TourPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") params.set(key, value);
  }
  const query = params.toString();
  redirect(query ? `/arbeit?${query}` : "/arbeit");
}
