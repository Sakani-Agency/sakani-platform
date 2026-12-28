import FlightPassengerDetails from "@/components/FlightPassengerDetails";
export default async function FlightPassengerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <FlightPassengerDetails locale={locale} />;
}
