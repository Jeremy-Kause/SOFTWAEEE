// Halaman semua tiket satu perjalanan.
import type { Metadata } from "next";
import { TicketsView } from "@/components/trip/tickets-view";

export const metadata: Metadata = { title: "Tiket" };

export default async function TicketsPage({ params }: PageProps<"/trips/[planId]/tickets">) {
  const { planId } = await params;
  return <TicketsView planId={planId} />;
}
