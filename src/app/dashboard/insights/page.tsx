import { SimplePage } from "@/components/pages/simple-page";

export default function DashboardInsightsRoute() {
  return (
    <SimplePage
      title="Portfolio Insights"
      subtitle="Signals, anomalies and strategic observations."
      cards={[
        { title: "Performance Drivers", text: "Ranked list of assets contributing most to gains and drawdowns." },
        { title: "Risk Flags", text: "Alerts for concentration, downside sensitivity and unusual correlation spikes." },
        { title: "Opportunity Signals", text: "Potential setups from momentum reversals, trend continuation and valuation shifts." },
      ]}
    />
  );
}
