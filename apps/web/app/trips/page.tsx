// Halaman daftar Perjalanan saya.
import type { Metadata } from "next";
import { TripListView } from "@/components/trip/trip-list-view";

export const metadata: Metadata = { title: "Perjalanan saya" };

export default function TripsPage() {
  return <TripListView />;
}
