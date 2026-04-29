"use client";

import { motion } from "framer-motion";
import { Building2, CheckCircle2, Landmark, Wallet } from "lucide-react";
import { useLumens } from "@/components/lumens-provider";
import { LumensShell } from "@/components/lumens-shell";

const sources = [
  { key: "t212", label: "Trading 212", hint: "Auto-sync stocks and ETFs with read-only keys.", icon: Building2 },
  { key: "trade_republic", label: "Trade Republic", hint: "Import long-term plans and savings holdings.", icon: Landmark },
  { key: "revolut", label: "Revolut", hint: "Connect multi-currency and crypto exposure.", icon: Wallet },
] as const;

export function ImportPage() {
  const { importFromPlatform, holdings } = useLumens();

  return (
    <LumensShell title="Import Portfolio" subtitle="Connect brokers or add assets with mock integrations">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sources.map((source) => {
          const Icon = source.icon;
          return (
            <motion.section
              key={source.key}
              whileHover={{ y: -2, borderColor: "rgba(20,255,99,0.35)" }}
              className="rounded-2xl border border-white/10 bg-[#0f1413] p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#173724] text-[#67f39d]">
                  <Icon size={18} />
                </div>
                <span className="rounded-full bg-[#102a1c] px-2 py-1 text-xs text-[#7bf2a8]">AVAILABLE</span>
              </div>
              <h3 className="text-xl font-semibold">{source.label}</h3>
              <p className="mt-1 text-sm text-[#98a699]">{source.hint}</p>
              <button
                onClick={() => importFromPlatform(source.key)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#12ff60] px-3 py-2 text-sm font-medium text-[#0a170d]"
              >
                <CheckCircle2 size={14} />
                Import Mock Portfolio
              </button>
            </motion.section>
          );
        })}
      </div>

      <section className="mt-4 rounded-2xl border border-white/10 bg-[#0f1413] p-4">
        <h3 className="mb-2 text-2xl font-semibold">Imported Assets</h3>
        <div className="flex flex-wrap gap-2">
          {holdings.map((h) => (
            <span key={`${h.source}-${h.ticker}`} className="rounded-full border border-white/10 bg-[#0c110f] px-3 py-1 text-sm">
              {h.ticker} · {h.source}
            </span>
          ))}
        </div>
      </section>
    </LumensShell>
  );
}
