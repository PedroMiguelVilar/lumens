export function getAssetLogoCandidates(
  ticker: string,
  apiLogo?: string,
  apiCandidates?: string[],
) {
  const t = ticker.toUpperCase();
  const local = `/asset-icons/${t.toLowerCase()}.svg`;
  const candidates: string[] = [];

  // Endpoint-selected logo first.
  if (apiLogo) {
    candidates.push(apiLogo);
  }

  // Endpoint-provided fallback order next.
  if (apiCandidates?.length) {
    candidates.push(...apiCandidates);
  }

  // Local file stays final fallback for resilience.
  candidates.push(local);

  return candidates.filter(Boolean).filter((value, index, arr) => arr.indexOf(value) === index);
}

export type AssetMetadata = {
  logo: string | null;
  logoCandidates?: string[];
  logoSource?: string | null;
  providerChecks?: {
    name: string;
    url: string;
    status: "ok" | "error" | "timeout" | "skipped";
    responseMs: number | null;
    httpStatus?: number;
    message?: string;
  }[];
  name: string;
  description: string;
};

export async function fetchAssetMetadata(
  tickers: string[]
): Promise<Record<string, AssetMetadata>> {
  if (!tickers.length) return {};

  try {
    const q = encodeURIComponent(tickers.join(","));
    const res = await fetch(`/api/asset-metadata?symbols=${q}`, {
      cache: "force-cache",
    });
    if (!res.ok) return {};
    const json = (await res.json()) as {
      metadata?: Record<string, AssetMetadata>;
    };
    return json.metadata || {};
  } catch {
    return {};
  }
}
