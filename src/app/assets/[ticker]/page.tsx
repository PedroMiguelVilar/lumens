import { AssetDetailPage } from "@/components/pages/asset-detail-page";

export default async function AssetTickerRoute({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = await params;
  return <AssetDetailPage ticker={ticker} />;
}
