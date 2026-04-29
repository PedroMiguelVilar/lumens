import { SimplePage } from "@/components/pages/simple-page";

export default function MarketsRoute() {
  return (
    <SimplePage
      title="Markets"
      subtitle="Screening and trend views (mock data)"
      cards={[
        { title: "Top Gainers", text: "NVDA +6.1%, BTC +2.3%, ETH +1.4%" },
        { title: "Heatmap", text: "Tech and crypto sectors are leading today." },
        { title: "Watchlist", text: "BTC, ETH, SOL, NVDA, MSFT, AAPL" },
      ]}
    />
  );
}
