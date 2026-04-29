"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { fetchAssetMetadata, type AssetMetadata } from "@/lib/asset-logos";

export type Holding = {
  asset: string;
  ticker: string;
  sector: string;
  qty: number;
  source: "manual" | "t212" | "trade_republic" | "revolut";
  lots: { date: string; units: number; cost: number }[];
};

export type AlertItem = {
  id: string;
  asset: string;
  condition: "above" | "below";
  price: number;
  channel: "push" | "email" | "sms" | "popup";
  active: boolean;
};

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  tone: "up" | "down";
};

const TOAST_MS = 4500;
const ALERT_COOLDOWN_MS = 12000;

type LumensContextType = {
  holdings: Holding[];
  quotes: Record<string, number>;
  alerts: AlertItem[];
  notifications: NotificationItem[];
  assetMetadata: Record<string, AssetMetadata>;
  importFromPlatform: (platform: "t212" | "trade_republic" | "revolut") => void;
  createAlert: (alert: Omit<AlertItem, "id">) => void;
  updateAlert: (id: string, alert: Omit<AlertItem, "id">) => void;
  removeAlert: (id: string) => void;
  toggleAlert: (id: string) => void;
  dismissNotification: (id: string) => void;
};

const LumensContext = createContext<LumensContextType | null>(null);

const seededHoldings: Holding[] = [
  { asset: "Bitcoin", ticker: "BTC", sector: "Crypto", qty: 12.45, source: "manual", lots: [{ date: "2026-02-08", units: 5.1, cost: 59300 }, { date: "2025-09-17", units: 7.35, cost: 49120 }] },
  { asset: "Ethereum", ticker: "ETH", sector: "Crypto", qty: 84.22, source: "manual", lots: [{ date: "2026-03-02", units: 21.2, cost: 3020 }, { date: "2025-11-09", units: 63.02, cost: 2690 }] },
  { asset: "NVIDIA", ticker: "NVDA", sector: "Tech", qty: 42, source: "manual", lots: [{ date: "2026-01-12", units: 20, cost: 811 }, { date: "2025-08-29", units: 22, cost: 706 }] },
  { asset: "Tesla", ticker: "TSLA", sector: "Auto", qty: 112, source: "manual", lots: [{ date: "2025-12-19", units: 55, cost: 214 }, { date: "2025-07-14", units: 57, cost: 196 }] },
];

const seededQuotes: Record<string, number> = {
  BTC: 64320.12,
  ETH: 3450.88,
  NVDA: 902.4,
  TSLA: 198.11,
  AAPL: 189.4,
  MSFT: 419.7,
  SOL: 142.15,
};

const seededAlerts: AlertItem[] = [
  { id: "a1", asset: "BTC", condition: "above", price: 65000, channel: "popup", active: true },
  { id: "a2", asset: "ETH", condition: "below", price: 3300, channel: "push", active: true },
];

export function LumensProvider({ children }: { children: React.ReactNode }) {
  const [holdings, setHoldings] = useState<Holding[]>(seededHoldings);
  const [quotes, setQuotes] = useState<Record<string, number>>(seededQuotes);
  const [alerts, setAlerts] = useState<AlertItem[]>(seededAlerts);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [assetMetadata, setAssetMetadata] = useState<Record<string, AssetMetadata>>({});
  const alertsRef = useRef(alerts);
  const lastFiredRef = useRef<Record<string, number>>({});

  useEffect(() => {
    alertsRef.current = alerts;
  }, [alerts]);

  useEffect(() => {
    const timer = setInterval(() => {
      setQuotes((prev) => {
        const next = { ...prev };
        const before = { ...prev };

        Object.keys(next).forEach((ticker) => {
          const base = next[ticker];
          const drift = (Math.random() - 0.48) * 0.012;
          next[ticker] = Math.max(0.01, base * (1 + drift));
        });

        alertsRef.current.forEach((alert) => {
          if (!alert.active) return;
          const now = next[alert.asset];
          const old = before[alert.asset];
          if (now === undefined || old === undefined) return;

          const hitAbove = alert.condition === "above" && old < alert.price && now >= alert.price;
          const hitBelow = alert.condition === "below" && old > alert.price && now <= alert.price;
          const conditionNowTrue =
            (alert.condition === "above" && now >= alert.price) ||
            (alert.condition === "below" && now <= alert.price);
          const cooldownOk =
            !lastFiredRef.current[alert.id] ||
            Date.now() - lastFiredRef.current[alert.id] > ALERT_COOLDOWN_MS;

          if ((hitAbove || hitBelow || conditionNowTrue) && cooldownOk) {
            const tone = hitAbove ? "up" : "down";
            lastFiredRef.current[alert.id] = Date.now();
            setNotifications((items) => [
              {
                id: crypto.randomUUID(),
                title: `${alert.asset} ${alert.condition} ${formatPrice(alert.price)}`,
                body: `Live price ${formatPrice(now)}`,
                tone,
              },
              ...items,
            ]);
          }
        });

        return next;
      });
    }, 1800);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const tickers = Array.from(new Set(holdings.map((h) => h.ticker)));
    if (!tickers.length) return;

    const run = async () => {
      try {
        const metadata = await fetchAssetMetadata(tickers);
        setAssetMetadata(metadata);
      } catch {
        // ignore fetch errors
      }
    };
    run();
  }, [holdings]);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const value = useMemo<LumensContextType>(
    () => ({
      holdings,
      quotes,
      alerts,
      notifications,
      assetMetadata,
      importFromPlatform: (platform) => {
        const imported = mockImport(platform);
        setHoldings((prev) => {
          const existing = new Set(prev.map((h) => h.ticker));
          return [...prev, ...imported.filter((h) => !existing.has(h.ticker))];
        });
      },
      createAlert: (alert) => setAlerts((prev) => [{ ...alert, id: crypto.randomUUID() }, ...prev]),
      updateAlert: (id, alert) => setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, ...alert } : a))),
      removeAlert: (id) => setAlerts((prev) => prev.filter((a) => a.id !== id)),
      toggleAlert: (id) => setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a))),
      dismissNotification,
    }),
    [holdings, quotes, alerts, notifications, assetMetadata, dismissNotification],
  );

  return (
    <LumensContext.Provider value={value}>
      {children}
      <ToastStack items={notifications} onDismiss={dismissNotification} />
    </LumensContext.Provider>
  );
}

export function useLumens() {
  const ctx = useContext(LumensContext);
  if (!ctx) throw new Error("useLumens must be used within LumensProvider");
  return ctx;
}

function ToastStack({ items, onDismiss }: { items: NotificationItem[]; onDismiss: (id: string) => void }) {
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 space-y-2">
      <AnimatePresence>
        {items.slice(0, 4).map((item) => (
          <ToastItem key={item.id} item={item} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItem({ item, onDismiss }: { item: NotificationItem; onDismiss: (id: string) => void }) {
  useEffect(() => {
    const t = setTimeout(() => onDismiss(item.id), TOAST_MS);
    return () => clearTimeout(t);
  }, [item.id, onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      drag="x"
      dragConstraints={{ left: -220, right: 220 }}
      dragElastic={0.12}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 400) onDismiss(item.id);
      }}
      onClick={() => onDismiss(item.id)}
      className={`pointer-events-auto relative w-80 cursor-pointer overflow-hidden rounded-xl border px-3 pb-3 pt-4 shadow-xl ${
        item.tone === "up" ? "border-[#1cff72]/50 bg-[#0d1f14]" : "border-[#ff8f8f]/45 bg-[#241315]"
      }`}
      title="Click or drag to dismiss"
    >
      <div className="absolute left-0 right-0 top-0 h-0.5 bg-white/15">
        <motion.div
          initial={{ width: "100%" }}
          animate={{ width: "0%" }}
          transition={{ duration: TOAST_MS / 1000, ease: "linear" }}
          className={item.tone === "up" ? "h-full bg-[#39ff84]" : "h-full bg-[#ff8d8d]"}
        />
      </div>
      <p className="text-sm font-semibold">{item.title}</p>
      <p className="text-xs text-[#bcc8bc]">{item.body}</p>
    </motion.div>
  );
}

function mockImport(platform: "t212" | "trade_republic" | "revolut"): Holding[] {
  if (platform === "t212") {
    return [
      { asset: "Apple", ticker: "AAPL", sector: "Tech", qty: 60, source: "t212", lots: [{ date: "2026-04-01", units: 60, cost: 171 }] },
      { asset: "Microsoft", ticker: "MSFT", sector: "Tech", qty: 40, source: "t212", lots: [{ date: "2026-03-18", units: 40, cost: 398 }] },
    ];
  }
  if (platform === "trade_republic") {
    return [{ asset: "Solana", ticker: "SOL", sector: "Crypto", qty: 230, source: "trade_republic", lots: [{ date: "2026-02-10", units: 230, cost: 118 }] }];
  }
  return [{ asset: "S&P 500 ETF", ticker: "SPY", sector: "ETF", qty: 15, source: "revolut", lots: [{ date: "2026-01-22", units: 15, cost: 512 }] }];
}

function formatPrice(v: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(v);
}
