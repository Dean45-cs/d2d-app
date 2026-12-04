import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { TourClient } from "./TourClient";
import { loadTour } from "./load";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Klinken" };

export default async function TourPage({
  searchParams,
}: {
  searchParams: Promise<{ gebiet?: string; street?: string }>;
}) {
  const user = await requireUser();
  return <TourClient {...loadTour(user, await searchParams)} />;
}
