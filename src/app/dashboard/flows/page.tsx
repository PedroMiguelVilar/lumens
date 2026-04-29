import { SimplePage } from "@/components/pages/simple-page";

export default function DashboardFlowsRoute() {
  return (
    <SimplePage
      title="Flow Analytics"
      subtitle="Track inflows, outflows and allocation shifts."
      cards={[
        { title: "Capital In/Out", text: "Rolling view of net contributions versus withdrawals per asset." },
        { title: "Rebalance Tracker", text: "Identify where your portfolio weights drifted from target allocations." },
        { title: "Order Pulse", text: "Execution footprint by ticker with time-bucketed trade intensity." },
      ]}
    />
  );
}
