import { SimplePage } from "@/components/pages/simple-page";

export default function DashboardHeatmapRoute() {
  return (
    <SimplePage
      title="Core Asset Heatmap"
      subtitle="Relative movement and concentration across holdings."
      cards={[
        { title: "Market Heat Grid", text: "Visual map of asset momentum by sector and market cap buckets." },
        { title: "Volatility Clusters", text: "Group holdings by short-term realized volatility and trend persistence." },
        { title: "Correlation Matrix", text: "Understand which assets are moving together versus diversifying risk." },
      ]}
    />
  );
}
