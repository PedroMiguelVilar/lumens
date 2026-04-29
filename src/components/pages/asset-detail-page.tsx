"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Bell, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { LogoHealthPanel } from "@/components/dev/logo-health-panel";
import { useLumens } from "@/components/lumens-provider";
import { fetchAssetMetadata, getAssetLogoCandidates, type AssetMetadata } from "@/lib/asset-logos";
import { getAssetNews, getCategoryBgColor, getCategoryColor } from "@/lib/news-articles";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function AssetDetailPage({ ticker }: { ticker: string }) {
  const symbol = ticker.toUpperCase();
  const { holdings, quotes } = useLumens();
  const [meta, setMeta] = useState<AssetMetadata | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [range, setRange] = useState<"1D" | "1M" | "1Y">("1D");
  const [isMetaLoading, setIsMetaLoading] = useState(true);
  const [pendingImages, setPendingImages] = useState(0);

  const holding = useMemo(
    () => holdings.find((h) => h.ticker.toUpperCase() === symbol),
    [holdings, symbol],
  );

  const price = quotes[symbol] ?? 0;
  const positionValue = (holding?.qty ?? 0) * price;
  const avgCost = holding
    ? holding.lots.reduce((sum, lot) => sum + lot.units * lot.cost, 0) /
      Math.max(holding.lots.reduce((sum, lot) => sum + lot.units, 0), 1)
    : 0;
  const changePct = avgCost > 0 ? ((price - avgCost) / avgCost) * 100 : 0;

  useEffect(() => {
    setIsMetaLoading(true);
    const run = async () => {
      try {
        const data = await fetchAssetMetadata([symbol]);
        setMeta(data[symbol] ?? null);
      } finally {
        setIsMetaLoading(false);
      }
    };
    run();
  }, [symbol]);

  useEffect(() => {
    setHoverIndex(null);
  }, [range]);

  const points = useMemo(() => {
    if (price <= 0) return [];
    const cfg =
      range === "1D"
        ? { length: 24, trendScale: 0.05, volatilityA: 0.03, volatilityB: 0.018, baseline: 0.9 }
        : range === "1M"
          ? { length: 30, trendScale: 0.09, volatilityA: 0.06, volatilityB: 0.028, baseline: 0.85 }
          : { length: 12, trendScale: 0.16, volatilityA: 0.11, volatilityB: 0.05, baseline: 0.78 };

    return Array.from({ length: cfg.length }, (_, i) => {
      const waveA = Math.sin(i / 2.8) * cfg.volatilityA;
      const waveB = Math.cos(i / 4.6) * cfg.volatilityB;
      const trend = (i / Math.max(cfg.length - 1, 1)) * cfg.trendScale;
      const v = Math.max(0.01, price * (cfg.baseline + waveA + waveB + trend));
      const label =
        range === "1D"
          ? `${i.toString().padStart(2, "0")}:00`
          : range === "1M"
            ? `D${(i + 1).toString().padStart(2, "0")}`
            : `M${i + 1}`;
      return { label, value: v };
    });
  }, [price, range]);

  const articles = getAssetNews(symbol);
  const isPageLoading = isMetaLoading || pendingImages > 0;

  useEffect(() => {
    const preloadSources = [
      meta?.logo,
      ...articles.map((a) => a.image),
    ].filter((s): s is string => Boolean(s));

    if (preloadSources.length === 0) {
      setPendingImages(0);
      return;
    }

    let cancelled = false;
    setPendingImages(preloadSources.length);

    preloadSources.forEach((src) => {
      const img = new window.Image();
      const done = () => {
        if (cancelled) return;
        setPendingImages((n) => Math.max(0, n - 1));
      };
      img.onload = done;
      img.onerror = done;
      img.src = src;
    });

    return () => {
      cancelled = true;
    };
  }, [articles, meta?.logo, symbol]);

  return (
    <main className="min-h-screen bg-[#070b0a] text-[#e9f2e9]">
      {isPageLoading && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#050806]/92 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <div className="h-11 w-11 animate-spin rounded-full border-2 border-[#14ff63]/35 border-t-[#14ff63]" />
            <p className="text-sm tracking-[0.14em] text-[#89a28e]">Loading asset data</p>
          </div>
        </div>
      )}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#070b0a]/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-325 items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-sm text-[#8ea08e] hover:text-white">
              <ArrowLeft size={15} />
              Back
            </Link>
            <AssetChip
              ticker={symbol}
              logo={meta?.logo}
              logoCandidates={meta?.logoCandidates}
              name={holding?.asset ?? meta?.name ?? symbol}
            />
          </div>
          <button className="inline-flex items-center gap-2 rounded-lg border border-[#14ff63]/40 bg-[#0f1f14] px-3 py-1.5 text-sm text-[#77ffa9]">
            <Bell size={14} />
            Create Alert
          </button>
        </div>
      </header>

      <section className="mx-auto w-full max-w-325 px-4 py-5 sm:px-6 lg:px-8">
        <div className="mb-4 grid gap-4 lg:grid-cols-[1.5fr_0.5fr]">
          <Panel>
            <p className="text-xs uppercase tracking-[0.18em] text-[#7b8c7c]">Total Valuation</p>
            <div className="mt-2 flex items-end gap-3">
              <h1 className="text-5xl font-semibold text-[#14ff63]">{formatCurrency(positionValue)}</h1>
              <p className={`mb-1 rounded-full px-2 py-0.5 text-sm ${changePct >= 0 ? "bg-[#12311f] text-[#44f78c]" : "bg-[#361919] text-[#ff8d8d]"}`}>
                {changePct >= 0 ? "+" : ""}
                {changePct.toFixed(2)}%
              </p>
            </div>
          </Panel>
          <Panel>
            <p className="text-xs uppercase tracking-[0.18em] text-[#7b8c7c]">Live Price</p>
            <p className="mt-2 text-3xl font-semibold">{formatCurrency(price)}</p>
            <p className="mt-1 text-sm text-[#829484]">{symbol}</p>
          </Panel>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.6fr_0.8fr]">
          <Panel>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-lg font-medium">Price Action</p>
              <div className="flex gap-2 text-sm">
                <RangeChip label="1D" active={range === "1D"} onClick={() => setRange("1D")} />
                <RangeChip label="1M" active={range === "1M"} onClick={() => setRange("1M")} />
                <RangeChip label="1Y" active={range === "1Y"} onClick={() => setRange("1Y")} />
              </div>
            </div>
            <InteractiveChart points={points} hoverIndex={hoverIndex} onHoverIndex={setHoverIndex} />
          </Panel>

          <Panel>
            <h3 className="mb-3 text-lg font-medium">Position Breakdown</h3>
            {!holding ? (
              <p className="text-sm text-[#8ea08e]">No position found for this asset yet.</p>
            ) : (
              <div className="space-y-2">
                {holding.lots.map((lot) => (
                  <article key={`${lot.date}-${lot.units}`} className="rounded-lg border border-white/10 bg-[#0d1210] p-3">
                    <p className="text-sm text-[#9aae9a]">{lot.date}</p>
                    <p className="mt-1 text-sm">Units: {lot.units}</p>
                    <p className="text-sm">Cost basis: {formatCurrency(lot.cost)}</p>
                  </article>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <div className="mt-4">
          <Panel>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Asset News</h2>
              <Link href="/news" className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.16em] text-[#88a08d] hover:text-[#b8cbb9]">
                View all
                <ChevronRight size={14} />
              </Link>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {articles.map((article) => (
                <article key={article.id} className="rounded-xl border border-white/10 bg-[#0d1210] p-3">
                  <NewsImage src={article.image} title={article.title} />
                  <span className={`mb-2 inline-block rounded-full px-2 py-1 text-[10px] font-medium ${getCategoryBgColor(article.category)} ${getCategoryColor(article.category)}`}>
                    {article.category.replace("_", " ")}
                  </span>
                  <h3 className="mb-2 text-sm font-medium leading-snug">{article.title}</h3>
                  <p className="mb-3 text-xs text-[#889589]">{article.description}</p>
                  <div className="flex items-center justify-between text-[11px] text-[#738171]">
                    <span>{article.timeAgo}</span>
                    <span>{article.readTime}</span>
                  </div>
                </article>
              ))}
            </div>
          </Panel>
        </div>

        <LogoHealthPanel
          items={[{ symbol, metadata: meta ?? undefined }]}
          title="Logo Provider Health"
        />
      </section>
    </main>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <section className="rounded-2xl border border-white/10 bg-[#0f1413] p-4">{children}</section>;
}

function AssetChip({
  ticker,
  logo,
  logoCandidates,
  name,
}: {
  ticker: string;
  logo?: string | null;
  logoCandidates?: string[];
  name: string;
}) {
  const candidates = getAssetLogoCandidates(ticker, logo ?? undefined, logoCandidates);
  const [index, setIndex] = useState(0);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    setIndex(0);
    setShowFallback(false);
  }, [ticker, logo]);

  const src = candidates[Math.min(index, candidates.length - 1)];

  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0f1413] px-3 py-1.5">
      <span className="inline-flex overflow-hidden rounded-full border border-white/10 bg-[#0f1413]">
        {showFallback ? (
          <span className="inline-flex h-5 w-5 items-center justify-center bg-[#173523] text-[10px] font-semibold text-[#84ffb3]">
            {ticker.slice(0, 2)}
          </span>
        ) : (
          <Image
            src={src}
            alt={`${ticker} icon`}
            width={20}
            height={20}
            className="bg-[#0f1413]"
            onError={() => {
              setIndex((i) => {
                if (i < candidates.length - 1) return i + 1;
                setShowFallback(true);
                return i;
              });
            }}
          />
        )}
      </span>
      <p className="text-sm font-medium">{name}</p>
      <p className="text-xs text-[#8ea08e]">{ticker}</p>
    </div>
  );
}

function NewsImage({ src, title }: { src?: string; title: string }) {
  const fallbackSrc = "/asset-icons/news-fallback.svg";
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc);
  const [showTextFallback, setShowTextFallback] = useState(false);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc);
    setShowTextFallback(false);
  }, [src]);

  return (
    <div className="mb-3 overflow-hidden rounded-lg border border-white/10 bg-[linear-gradient(160deg,#0d1f16,#0a1210)]">
      {showTextFallback ? (
        <div className="h-32 w-full px-3 py-2">
          <p className="line-clamp-2 text-base font-medium leading-tight text-[#dce8dc]">{title}</p>
        </div>
      ) : (
        <Image
          src={currentSrc}
          alt={title}
          width={480}
          height={300}
          unoptimized
          className="h-32 w-full object-cover"
          onError={() => {
            if (currentSrc !== fallbackSrc) {
              setCurrentSrc(fallbackSrc);
            } else {
              setShowTextFallback(true);
            }
          }}
        />
      )}
    </div>
  );
}

function RangeChip({ label, active = false, onClick }: { label: string; active?: boolean; onClick?: () => void }) {
  return (
    <motion.button
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`rounded-full border px-3 py-1 ${active ? "border-[#11ff61] bg-[#103d22] text-[#6dff9e]" : "border-white/10 text-[#8f9d90]"}`}
    >
      {label}
    </motion.button>
  );
}

function InteractiveChart({
  points,
  hoverIndex,
  onHoverIndex,
}: {
  points: { label: string; value: number }[];
  hoverIndex: number | null;
  onHoverIndex: (idx: number | null) => void;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const width = 1000;
  const height = 320;
  const pad = 28;
  const min = Math.min(...points.map((p) => p.value), 0);
  const max = Math.max(...points.map((p) => p.value), 1);
  const spread = Math.max(max - min, 1);

  const mapped = points.map((p, i) => {
    const x = pad + (i * (width - pad * 2)) / Math.max(points.length - 1, 1);
    const y = height - pad - ((p.value - min) / spread) * (height - pad * 2);
    return { ...p, x, y };
  });

  const lineD = buildSmoothPath(mapped);
  const areaD = `${lineD} L ${mapped[mapped.length - 1]?.x?.toFixed(2) ?? width},${height - pad} L ${mapped[0]?.x?.toFixed(2) ?? 0},${height - pad} Z`;
  const active = hoverIndex !== null ? mapped[hoverIndex] : null;

  const updateFromClientX = useCallback((clientX: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || mapped.length === 0) return;
    const x = ((clientX - rect.left) / rect.width) * width;
    let closest = 0;
    let best = Number.POSITIVE_INFINITY;
    mapped.forEach((p, i) => {
      const d = Math.abs(p.x - x);
      if (d < best) {
        best = d;
        closest = i;
      }
    });
    onHoverIndex(closest);
  }, [mapped, onHoverIndex]);

  useEffect(() => {
    if (!dragging) return;

    const onWindowMove = (e: MouseEvent) => {
      updateFromClientX(e.clientX);
    };
    const onWindowUp = () => {
      setDragging(false);
    };

    window.addEventListener("mousemove", onWindowMove);
    window.addEventListener("mouseup", onWindowUp);
    return () => {
      window.removeEventListener("mousemove", onWindowMove);
      window.removeEventListener("mouseup", onWindowUp);
    };
  }, [dragging, updateFromClientX]);

  return (
    <div className="h-80 overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_30%_20%,rgba(20,255,99,0.15),transparent_55%),linear-gradient(180deg,#0b100e,#0a0f0d)]">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className={`h-full w-full ${dragging ? "cursor-grabbing" : "cursor-crosshair"}`}
        onMouseDown={(e) => {
          setDragging(true);
          updateFromClientX(e.clientX);
        }}
        onMouseMove={(e) => {
          if (!dragging) updateFromClientX(e.clientX);
        }}
        onMouseLeave={() => {
          if (!dragging) onHoverIndex(null);
        }}
      >
        <defs>
          <linearGradient id="assetLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1dff6f" />
            <stop offset="100%" stopColor="#11e45e" />
          </linearGradient>
          <linearGradient id="assetArea" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(29,255,111,0.32)" />
            <stop offset="100%" stopColor="rgba(29,255,111,0.02)" />
          </linearGradient>
        </defs>
        <motion.path d={areaD} fill="url(#assetArea)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} />
        <motion.path
          d={lineD}
          fill="none"
          stroke="url(#assetLine)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45 }}
        />
        {mapped.map((p, i) => (
          <g key={`${p.label}-${i}`}>
            <circle cx={p.x} cy={p.y} r="8" fill="transparent" onMouseEnter={() => onHoverIndex(i)} />
            <circle cx={p.x} cy={p.y} r={hoverIndex === i ? 4 : 2.5} fill={hoverIndex === i ? "#12ff60" : "rgba(114,255,171,0.7)"} />
          </g>
        ))}
        {active && (
          <g>
            <line x1={active.x} y1={pad / 2} x2={active.x} y2={height - pad} stroke="rgba(114,255,171,0.35)" strokeDasharray="4 5" />
            <circle cx={active.x} cy={active.y} r="6" fill="#12ff60" />
            <circle cx={active.x} cy={active.y} r="12" fill="rgba(18,255,96,0.16)" />
          </g>
        )}
      </svg>
    </div>
  );
}

function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length < 2) return "";
  if (points.length === 2) return `M${points[0].x},${points[0].y} L${points[1].x},${points[1].y}`;

  let d = `M${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;

    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
  }
  return d;
}

function formatCurrency(value: number) {
  return usdFormatter.format(value);
}
