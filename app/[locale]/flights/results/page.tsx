import FlightResults from "@/components/FlightResults";
export default async function FlightResultsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <FlightResults locale={locale} />;
}
