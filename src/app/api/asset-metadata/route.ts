import { NextRequest, NextResponse } from "next/server";

type ProviderStatus = "ok" | "error" | "timeout" | "skipped";

type ProviderCheck = {
  name: string;
  url: string;
  status: ProviderStatus;
  responseMs: number | null;
  httpStatus?: number;
  message?: string;
};

type CachedMetadata = {
  logo: string | null;
  logoCandidates: string[];
  logoSource: string | null;
  providerChecks: ProviderCheck[];
  name: string;
  description: string;
  expiresAt: number;
};

const cache = new Map<string, CachedMetadata>();
const TTL_MS = 1000 * 60 * 60 * 24; // 24h
const PROVIDER_TIMEOUT_MS = 1200;

// Hardcoded metadata for core assets with fallback logos
const metadataDb: Record<
  string,
  {
    name: string;
    description: string;
    providers: { name: string; url: string }[];
    localFallback: string;
  }
> = {
  BTC: {
    name: "Bitcoin",
    description: "The first and most widely adopted cryptocurrency",
    providers: [
      { name: "jsdelivr", url: "https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/btc.svg" },
      { name: "cryptoicons", url: "https://cryptoicons.org/icons/svg/color/btc.svg" },
    ],
    localFallback: "/asset-icons/btc.svg",
  },
  ETH: {
    name: "Ethereum",
    description: "Smart contract platform enabling decentralized applications",
    providers: [
      { name: "jsdelivr", url: "https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/eth.svg" },
      { name: "cryptoicons", url: "https://cryptoicons.org/icons/svg/color/eth.svg" },
    ],
    localFallback: "/asset-icons/eth.svg",
  },
  SOL: {
    name: "Solana",
    description: "High-performance blockchain with fast transaction finality",
    providers: [
      { name: "jsdelivr", url: "https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/sol.svg" },
      { name: "cryptoicons", url: "https://cryptoicons.org/icons/svg/color/sol.svg" },
    ],
    localFallback: "/asset-icons/sol.svg",
  },
  NVDA: {
    name: "NVIDIA",
    description: "Graphics processing and AI computing pioneer",
    providers: [
      { name: "clearbit", url: "https://logo.clearbit.com/nvidia.com" },
      { name: "wikipedia", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/NVIDIA_logo.svg/320px-NVIDIA_logo.svg.png" },
      { name: "favicon", url: "https://www.nvidia.com/favicon.ico" },
    ],
    localFallback: "/asset-icons/nvda.svg",
  },
  TSLA: {
    name: "Tesla",
    description: "Electric vehicles and renewable energy company",
    providers: [
      { name: "clearbit", url: "https://logo.clearbit.com/tesla.com" },
      { name: "wikipedia", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bd/Tesla_T.svg/240px-Tesla_T.svg.png" },
      { name: "favicon", url: "https://www.tesla.com/favicon.ico" },
    ],
    localFallback: "/asset-icons/tsla.svg",
  },
  AAPL: {
    name: "Apple",
    description: "Technology company known for iPhones and Mac computers",
    providers: [
      { name: "clearbit", url: "https://logo.clearbit.com/apple.com" },
      { name: "wikipedia", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/320px-Apple_logo_black.svg.png" },
      { name: "favicon", url: "https://www.apple.com/favicon.ico" },
    ],
    localFallback: "/asset-icons/aapl.svg",
  },
  MSFT: {
    name: "Microsoft",
    description: "Software and cloud computing giant",
    providers: [
      { name: "clearbit", url: "https://logo.clearbit.com/microsoft.com" },
      { name: "wikipedia", url: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Microsoft_logo_%282012%29.svg/320px-Microsoft_logo_%282012%29.svg.png" },
      { name: "favicon", url: "https://www.microsoft.com/favicon.ico" },
    ],
    localFallback: "/asset-icons/msft.svg",
  },
};

async function probeProvider(name: string, url: string): Promise<ProviderCheck> {
  const started = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);

  try {
    const head = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      cache: "no-store",
    });

    if (head.ok) {
      return {
        name,
        url,
        status: "ok",
        responseMs: Date.now() - started,
        httpStatus: head.status,
      };
    }

    if (head.status === 405 || head.status === 403) {
      const get = await fetch(url, {
        method: "GET",
        headers: { Range: "bytes=0-0" },
        signal: controller.signal,
        cache: "no-store",
      });

      if (get.ok || get.status === 206) {
        return {
          name,
          url,
          status: "ok",
          responseMs: Date.now() - started,
          httpStatus: get.status,
        };
      }

      return {
        name,
        url,
        status: "error",
        responseMs: Date.now() - started,
        httpStatus: get.status,
        message: `GET failed with ${get.status}`,
      };
    }

    return {
      name,
      url,
      status: "error",
      responseMs: Date.now() - started,
      httpStatus: head.status,
      message: `HEAD failed with ${head.status}`,
    };
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    return {
      name,
      url,
      status: timedOut ? "timeout" : "error",
      responseMs: Date.now() - started,
      message: timedOut ? `Timeout after ${PROVIDER_TIMEOUT_MS}ms` : "Network error",
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function resolveMetadata(symbol: string, now: number): Promise<CachedMetadata> {
  const dbEntry = metadataDb[symbol];
  if (!dbEntry) {
    return {
      name: symbol,
      description: "Asset information not available",
      logo: null,
      logoCandidates: [],
      logoSource: null,
      providerChecks: [],
      expiresAt: now + TTL_MS,
    };
  }

  const providerChecks: ProviderCheck[] = [];
  let chosenLogo: string | null = null;
  let chosenSource: string | null = null;

  for (let i = 0; i < dbEntry.providers.length; i++) {
    const p = dbEntry.providers[i];

    if (chosenLogo) {
      providerChecks.push({
        name: p.name,
        url: p.url,
        status: "skipped",
        responseMs: null,
        message: "Skipped after successful higher-priority provider",
      });
      continue;
    }

    const check = await probeProvider(p.name, p.url);
    providerChecks.push(check);
    if (check.status === "ok") {
      chosenLogo = p.url;
      chosenSource = p.name;
    }
  }

  if (!chosenLogo) {
    chosenLogo = dbEntry.localFallback;
    chosenSource = "local-fallback";
  }

  return {
    name: dbEntry.name,
    description: dbEntry.description,
    logo: chosenLogo,
    logoCandidates: [chosenLogo, ...dbEntry.providers.map((p) => p.url), dbEntry.localFallback]
      .filter(Boolean)
      .filter((value, index, arr) => arr.indexOf(value) === index),
    logoSource: chosenSource,
    providerChecks,
    expiresAt: now + TTL_MS,
  };
}

export async function GET(req: NextRequest) {
  const symbolsParam = req.nextUrl.searchParams.get("symbols") ?? "";
  const symbols = symbolsParam
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .slice(0, 12);

  if (!symbols.length) {
    return NextResponse.json({ metadata: {} });
  }

  const metadata: Record<string, CachedMetadata> = {};
  const now = Date.now();

  for (const symbol of symbols) {
    const cached = cache.get(symbol);
    if (cached && cached.expiresAt > now) {
      metadata[symbol] = cached;
      continue;
    }

    const entry = await resolveMetadata(symbol, now);
    cache.set(symbol, entry);
    metadata[symbol] = entry;
  }

  return NextResponse.json({ metadata });
}
