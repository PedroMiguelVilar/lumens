import { NextRequest, NextResponse } from "next/server";

type CachedItem = {
  logoUrl: string | null;
  expiresAt: number;
};

const cache = new Map<string, CachedItem>();
const TTL_MS = 1000 * 60 * 60 * 24; // 24h

export async function GET(req: NextRequest) {
  const key = process.env.ALPHAVANTAGE_API_KEY;
  const symbolsParam = req.nextUrl.searchParams.get("symbols") ?? "";
  const symbols = symbolsParam
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 12);

  if (!symbols.length) {
    return NextResponse.json({ logos: {} });
  }

  if (!key) {
    return NextResponse.json({ logos: {} });
  }

  const logos: Record<string, string> = {};
  const now = Date.now();
  const toFetch: string[] = [];

  for (const symbol of symbols) {
    const c = cache.get(symbol);
    if (c && c.expiresAt > now) {
      if (c.logoUrl) logos[symbol] = c.logoUrl;
    } else {
      toFetch.push(symbol);
    }
  }

  for (const symbol of toFetch) {
    try {
      const url = `https://www.alphavantage.co/query?function=OVERVIEW&symbol=${encodeURIComponent(symbol)}&apikey=${encodeURIComponent(key)}`;
      const res = await fetch(url, { cache: "no-store" });
      const json = (await res.json()) as { OfficialSite?: string; website?: string };
      const site = json.OfficialSite || json.website;
      const logoUrl = toClearbit(site);
      cache.set(symbol, { logoUrl, expiresAt: now + TTL_MS });
      if (logoUrl) logos[symbol] = logoUrl;
    } catch {
      cache.set(symbol, { logoUrl: null, expiresAt: now + 1000 * 60 * 10 });
    }
  }

  return NextResponse.json({ logos });
}

function toClearbit(site?: string) {
  if (!site) return null;
  try {
    const domain = new URL(site.startsWith("http") ? site : `https://${site}`).hostname;
    if (!domain) return null;
    return `https://logo.clearbit.com/${domain}`;
  } catch {
    return null;
  }
}
