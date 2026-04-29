"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { getAssetLogoCandidates, fetchAssetMetadata, type AssetMetadata } from "@/lib/asset-logos";
import { LogoHealthPanel } from "@/components/dev/logo-health-panel";
import { useLumens } from "@/components/lumens-provider";
import { LumensShell } from "@/components/lumens-shell";

const columns = [
  { id: "asset", label: "Asset" },
  { id: "price", label: "Price" },
  { id: "holdings", label: "Holdings" },
  { id: "value", label: "Value" },
  { id: "change24h", label: "24H" },
] as const;

type ColumnId = (typeof columns)[number]["id"];
type RangeKey = "1D" | "1W" | "1M";

const chartData: Record<RangeKey, { label: string; value: number }[]> = {
  "1D": [
    { label: "09:30", value: 1239200 },
    { label: "10:30", value: 1240500 },
    { label: "11:30", value: 1239900 },
    { label: "12:30", value: 1242100 },
    { label: "13:30", value: 1240800 },
    { label: "14:30", value: 1239500 },
    { label: "15:30", value: 1243100 },
    { label: "16:00", value: 1242200 },
  ],
  "1W": [
    { label: "Mon", value: 1219100 },
    { label: "Tue", value: 1226300 },
    { label: "Wed", value: 1224400 },
    { label: "Thu", value: 1232100 },
    { label: "Fri", value: 1240700 },
    { label: "Sat", value: 1238800 },
    { label: "Sun", value: 1248592.42 },
  ],
  "1M": [
    { label: "W1", value: 1183200 },
    { label: "W2", value: 1209800 },
    { label: "W3", value: 1197600 },
    { label: "W4", value: 1225400 },
    { label: "W5", value: 1248592.42 },
  ],
};

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function DashboardPage() {
  const { holdings, quotes, alerts } = useLumens();
  const router = useRouter();
  const [assetMetadata, setAssetMetadata] = useState<Record<string, AssetMetadata>>({});
  const totalValue = useMemo(
    () => holdings.reduce((sum, h) => sum + (quotes[h.ticker] ?? 0) * h.qty, 0),
    [holdings, quotes],
  );
  const netWorth = useCountUp(totalValue, 700);
  const [baselineValue] = useState<number>(() => totalValue);
  const netPct = baselineValue > 0 ? ((totalValue - baselineValue) / baselineValue) * 100 : 0;
  const [range, setRange] = useState<RangeKey>("1W");
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const onRangeChange = (next: RangeKey) => {
    setRange(next);
    setHoverIndex(null);
  };

  const [sortBy, setSortBy] = useState<ColumnId>("value");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [query, setQuery] = useState("");
  const [visibleColumns, setVisibleColumns] = useState<Record<ColumnId, boolean>>({
    asset: true,
    price: true,
    holdings: true,
    value: true,
    change24h: true,
  });
  const [showColumnMenu, setShowColumnMenu] = useState(false);

  const rows = useMemo(() => {
    const mappedRows = holdings.map((h) => {
      const price = quotes[h.ticker] ?? 0;
      const value = price * h.qty;
      const avgCost =
        h.lots.reduce((sum, lot) => sum + lot.units * lot.cost, 0) /
        Math.max(h.lots.reduce((sum, lot) => sum + lot.units, 0), 1);
      const change24h = ((price - avgCost) / Math.max(avgCost, 1)) * 100;
      return { ...h, price, value, change24h };
    });
    const filtered = mappedRows.filter((row) => row.asset.toLowerCase().includes(query.toLowerCase()) || row.ticker.toLowerCase().includes(query.toLowerCase()));
    return [...filtered].sort((a, b) => {
      const av = sortBy === "asset" ? a.asset : sortBy === "price" ? a.price : sortBy === "holdings" ? a.qty : sortBy === "value" ? a.value : a.change24h;
      const bv = sortBy === "asset" ? b.asset : sortBy === "price" ? b.price : sortBy === "holdings" ? b.qty : sortBy === "value" ? b.value : b.change24h;
      const base = av > bv ? 1 : av < bv ? -1 : 0;
      return sortDir === "asc" ? base : -base;
    });
  }, [query, sortBy, sortDir, holdings, quotes]);

  useEffect(() => {
    const tickers = Array.from(new Set(holdings.map((h) => h.ticker)));
    if (!tickers.length) return;

    const controller = new AbortController();
    const run = async () => {
      try {
        const metadata = await fetchAssetMetadata(tickers);
        setAssetMetadata(metadata);
      } catch {
        // ignore fetch errors, local fallback icons remain
      }
    };
    run();
    return () => controller.abort();
  }, [holdings]);

  const onSort = (key: ColumnId) => {
    if (key === sortBy) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
      return;
    }
    setSortBy(key);
    setSortDir("desc");
  };

  const points = chartData[range];
  const activeIndex = hoverIndex ?? points.length - 1;
  const activePoint = points[activeIndex];
  const firstPoint = points[0];
  const perfPct = ((activePoint.value - firstPoint.value) / firstPoint.value) * 100;
  const radar = useMemo(() => {
    return alerts
      .filter((a) => a.active)
      .map((a) => {
        const now = quotes[a.asset] ?? 0;
        const deltaPct = a.price > 0 ? ((now - a.price) / a.price) * 100 : 0;
        const distancePct = Math.abs(deltaPct);
        const reached = (a.condition === "above" && now >= a.price) || (a.condition === "below" && now <= a.price);
        return { ...a, now, deltaPct, distancePct, reached };
      })
      .sort((a, b) => a.distancePct - b.distancePct)
      .slice(0, 4);
  }, [alerts, quotes]);

  return (
    <LumensShell title="Portfolio Dashboard" subtitle="Live performance and core holdings">
      <motion.div initial="hidden" animate="show" variants={stagger} className="grid gap-4 lg:grid-cols-[1.45fr_0.85fr]">
        <Panel>
                <p className="text-sm uppercase tracking-[0.18em] text-[#7b8c7c]">Total Net Worth</p>
                <div className="mt-2 flex items-end gap-3">
            <h2 className="text-5xl font-semibold text-[#14ff63]">{formatCurrency(netWorth)}</h2>
            <p className={`mb-1 text-3xl ${netPct >= 0 ? "text-[#44f78c]" : "text-[#ff8d8d]"}`}>
              {netPct >= 0 ? "+" : ""}
              {netPct.toFixed(2)}%
            </p>
                </div>
        </Panel>
        <Panel>
          <p className="text-sm text-[#879387]">Sentiment</p>
          <p className="text-4xl text-[#1fff71]">78</p>
          <div className="mt-2 h-2 rounded-full bg-linear-to-r from-[#ff5151] via-[#d4b632] to-[#24ff78]" />
        </Panel>
      </motion.div>

      <motion.div initial="hidden" animate="show" variants={stagger} className="mt-4 grid gap-4 lg:grid-cols-[1.55fr_0.75fr]">
        <Panel>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-3xl font-semibold">Performance</h3>
              <div className="mt-1 flex items-center gap-3">
                <p className="text-xl font-medium text-[#e8f3e8]">{formatCurrency(activePoint.value)}</p>
                <p className={`text-sm ${perfPct >= 0 ? "text-[#44f78c]" : "text-[#ff8d8d]"}`}>
                  {perfPct >= 0 ? "+" : ""}
                  {perfPct.toFixed(2)}%
                </p>
                <p className="text-sm text-[#758477]">{activePoint.label}</p>
              </div>
            </div>
            <div className="flex gap-2 text-sm">
              <RangeChip label="1D" active={range === "1D"} onClick={() => onRangeChange("1D")} />
              <RangeChip label="1W" active={range === "1W"} onClick={() => onRangeChange("1W")} />
              <RangeChip label="1M" active={range === "1M"} onClick={() => onRangeChange("1M")} />
            </div>
          </div>
          <InteractiveChart points={points} hoverIndex={hoverIndex} onHoverIndex={setHoverIndex} />
        </Panel>

        <Panel>
          <h3 className="mb-2 text-2xl font-semibold">Alert Radar</h3>
          <p className="mb-3 text-sm text-[#8ea08e]">Closest active triggers to live price.</p>
          <div className="space-y-2">
            {radar.length === 0 ? (
              <p className="text-sm text-[#8ea08e]">No active alerts. Add one in Alerts.</p>
            ) : (
              radar.map((a) => (
                <article key={a.id} className="rounded-xl border border-white/10 bg-[#0d1210] p-3">
                  <div className="mb-1 flex items-center justify-between">
                    <p className="inline-flex items-center gap-2 font-medium">
                      <AssetIcon
                        ticker={a.asset}
                        apiLogo={assetMetadata[a.asset]?.logo}
                        apiCandidates={assetMetadata[a.asset]?.logoCandidates}
                      />
                      {a.asset} {a.condition} {formatCurrency(a.price)}
                    </p>
                    <span className={`text-xs ${a.reached ? "text-[#6effa0]" : "text-[#9ba79d]"}`}>
                      {a.reached ? "Triggered Zone" : `${a.distancePct.toFixed(2)}% away`}
                    </span>
                  </div>
                  <p className="text-sm text-[#8ea08e]">Now {formatCurrency(a.now)}</p>
                  <div className="mt-2 h-1.5 rounded-full bg-white/10">
                    <div
                      className={`h-1.5 rounded-full ${a.reached ? "bg-[#35ff82]" : "bg-[#ffd36b]"}`}
                      style={{ width: `${Math.min(100, Math.max(6, 100 - a.distancePct * 8))}%` }}
                    />
                  </div>
                </article>
              ))
            )}
          </div>
        </Panel>
      </motion.div>

      <Panel className="mt-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-3xl font-semibold">Core Assets</h3>
          <div className="flex items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search asset..."
              className="rounded-lg border border-white/10 bg-[#0c110f] px-3 py-2 text-sm outline-none focus:border-[#14ff63]/50"
            />
            <div className="relative">
              <button
                onClick={() => setShowColumnMenu((s) => !s)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#0c110f] px-3 py-2 text-sm"
              >
                <SlidersHorizontal size={14} />
                Columns
              </button>
              {showColumnMenu && (
                <div className="absolute right-0 z-10 mt-2 w-40 rounded-lg border border-white/10 bg-[#0d1210] p-2">
                  {columns.map((col) => (
                    <label key={col.id} className="flex cursor-pointer items-center justify-between px-2 py-1.5 text-sm">
                      {col.label}
                      <input
                        type="checkbox"
                        checked={visibleColumns[col.id]}
                        onChange={() => setVisibleColumns((prev) => ({ ...prev, [col.id]: !prev[col.id] }))}
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-[#0b100f] text-xs uppercase tracking-[0.12em] text-[#738171]">
              <tr>
                {columns.map((col) =>
                  visibleColumns[col.id] ? (
                    <th key={col.id} className="px-4 py-3">
                      <button onClick={() => onSort(col.id)} className="inline-flex items-center gap-1">
                        {col.label}
                        <ChevronDown size={12} className={sortBy === col.id && sortDir === "asc" ? "rotate-180" : ""} />
                      </button>
                    </th>
                  ) : null,
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <motion.tr
                  key={row.ticker}
                  whileHover={{ backgroundColor: "rgba(20,255,99,0.06)" }}
                  className="cursor-pointer border-t border-white/10"
                  onClick={() => router.push(`/assets/${row.ticker}`)}
                >
                  {visibleColumns.asset && (
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <AssetIcon
                          ticker={row.ticker}
                          size={34}
                          apiLogo={assetMetadata[row.ticker]?.logo}
                          apiCandidates={assetMetadata[row.ticker]?.logoCandidates}
                        />
                        <div>
                          <p className="text-xl font-medium">{row.asset}</p>
                          <p className="text-sm text-[#7e8b7e]">{row.ticker}</p>
                        </div>
                      </div>
                    </td>
                  )}
                  {visibleColumns.price && <td className="px-4 py-4 text-lg">{formatCurrency(row.price)}</td>}
                  {visibleColumns.holdings && <td className="px-4 py-4 text-lg">{formatNumber(row.qty)}</td>}
                  {visibleColumns.value && <td className="px-4 py-4 text-lg">{formatCurrency(row.value)}</td>}
                  {visibleColumns.change24h && <td className={`px-4 py-4 text-lg ${row.change24h >= 0 ? "text-[#27ff77]" : "text-[#ff7a7a]"}`}>{row.change24h > 0 ? "+" : ""}{row.change24h}%</td>}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <LogoHealthPanel
        items={rows.map((row) => ({
          symbol: row.ticker,
          metadata: assetMetadata[row.ticker],
        }))}
        title="Logo Provider Health"
      />
    </LumensShell>
  );
}

function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.section
      variants={item}
      whileHover={{ y: -3, borderColor: "rgba(20,255,99,0.34)", boxShadow: "0 16px 30px rgba(0,0,0,0.35)" }}
      whileTap={{ scale: 0.998 }}
      transition={{ duration: 0.22 }}
      className={`rounded-3xl border border-white/10 bg-[#0f1413] p-4 ${className}`}
    >
      {children}
    </motion.section>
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
  const min = Math.min(...points.map((p) => p.value));
  const max = Math.max(...points.map((p) => p.value));
  const spread = Math.max(max - min, 1);

  const mapped = points.map((p, i) => {
    const x = pad + (i * (width - pad * 2)) / Math.max(points.length - 1, 1);
    const y = height - pad - ((p.value - min) / spread) * (height - pad * 2);
    return { ...p, x, y };
  });

  const lineD = buildSmoothPath(mapped);
  const areaD = `${lineD} L ${mapped[mapped.length - 1].x.toFixed(2)},${height - pad} L ${mapped[0].x.toFixed(2)},${height - pad} Z`;

  const active = hoverIndex !== null ? mapped[hoverIndex] : null;

  const updateFromClientX = useCallback((clientX: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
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
    <div className="h-65 overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(180deg,#0c120f,#0b100e)]">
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
          <linearGradient id="pLineGreen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22ff75" />
            <stop offset="100%" stopColor="#0ee45d" />
          </linearGradient>
          <linearGradient id="pAreaGreen" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(34,255,117,0.35)" />
            <stop offset="100%" stopColor="rgba(34,255,117,0.02)" />
          </linearGradient>
        </defs>
        <motion.path key={`area-${points.length}-${points[0].value}`} d={areaD} fill="url(#pAreaGreen)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} />
        <motion.path
          key={`line-${points.length}-${points[0].value}`}
          d={lineD}
          fill="none"
          stroke="url(#pLineGreen)"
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

const stagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28 } },
};

function useCountUp(target: number, duration = 1000) {
  const [value, setValue] = useState(0);
  const prevTargetRef = useRef(0);

  useEffect(() => {
    let start: number | null = null;
    let frame = 0;
    const from = prevTargetRef.current;
    const delta = target - from;

    const tick = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(from + delta * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        prevTargetRef.current = target;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

function formatCurrency(value: number) {
  return usdFormatter.format(value);
}

function AssetIcon({
  ticker,
  size = 22,
  apiLogo,
  apiCandidates,
}: {
  ticker: string;
  size?: number;
  apiLogo?: string;
  apiCandidates?: string[];
}) {
  const candidates = getAssetLogoCandidates(ticker, apiLogo, apiCandidates);
  const [index, setIndex] = useState(0);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    setIndex(0);
    setShowFallback(false);
  }, [ticker, apiLogo]);

  const src = candidates[Math.min(index, candidates.length - 1)];

  if (showFallback) {
    return (
      <span
        className="inline-flex items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[#173523] text-[10px] font-semibold text-[#84ffb3]"
        style={{ width: size, height: size }}
      >
        {ticker.slice(0, 2)}
      </span>
    );
  }

  return (
    <span className="inline-flex overflow-hidden rounded-full border border-white/10 bg-[#0f1413]">
      <Image
        src={src}
        alt={`${ticker} icon`}
        width={size}
        height={size}
        className="bg-[#0f1413]"
        onError={() => {
          setIndex((i) => {
            if (i < candidates.length - 1) return i + 1;
            setShowFallback(true);
            return i;
          });
        }}
      />
    </span>
  );
}

function formatNumber(value: number) {
  return numberFormatter.format(value);
}
