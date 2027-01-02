// Halaman detail satu perjalanan.
import type { Metadata } from "next";
import { TripDetailView } from "@/components/trip/trip-detail-view";

export const metadata: Metadata = { title: "Detail perjalanan" };

export default async function TripDetailPage({ params }: PageProps<"/trips/[planId]">) {
  const { planId } = await params;
  return <TripDetailView planId={planId} />;
}
