// Halaman detail satu rencana perjalanan beserta status penjagaan dan simulasi gangguan.
import { TripDetailView } from "@/components/trip/trip-detail-view";

export default async function TripDetailPage({ params }: PageProps<"/trips/[planId]">) {
  const { planId } = await params;
  return <TripDetailView planId={planId} />;
}
