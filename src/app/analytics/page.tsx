import { SimplePage } from "@/components/pages/simple-page";

export default function AnalyticsRoute() {
  return (
    <SimplePage
      title="Analytics"
      subtitle="Risk and allocation diagnostics (mock data)"
      cards={[
        { title: "Health Score", text: "84 / 100. Diversification improved this week." },
        { title: "Correlation Matrix", text: "BTC and ETH remain highly correlated over 90D." },
        { title: "AI Recommendation", text: "Trim tech exposure by 4% and add fixed income." },
      ]}
    />
  );
}
