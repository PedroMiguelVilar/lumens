"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, BookmarkCheck, Clock3, MessageSquareText, X } from "lucide-react";
import { LumensShell } from "@/components/lumens-shell";

type NewsItem = {
  id: string;
  category: "Macro" | "On-Chain" | "Earnings" | "Regulation";
  sentiment: "Bullish" | "Neutral" | "Bearish";
  title: string;
  source: string;
  minutesAgo: number;
  readTime: number;
  comments: number;
  summary: string;
  related: string[];
  image: string;
};

const news: NewsItem[] = [
  {
    id: "n1",
    category: "Macro",
    sentiment: "Bullish",
    title: "Institutional inflows accelerate after CPI surprise cools yields",
    source: "Bloomberg",
    minutesAgo: 7,
    readTime: 4,
    comments: 18,
    summary:
      "Large allocators rotated into mega-cap tech and BTC proxies after bond volatility eased in early US trading.",
    related: ["BTC", "NVDA", "MSFT"],
    image:
      "https://images.unsplash.com/photo-1640340434855-6084b1f4901c?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "n2",
    category: "Regulation",
    sentiment: "Neutral",
    title: "EU committee advances digital-asset custody framework to final vote",
    source: "Reuters",
    minutesAgo: 26,
    readTime: 3,
    comments: 7,
    summary:
      "The proposal clarifies reserve segregation and reporting timelines without adding new capital buffers this cycle.",
    related: ["BTC", "ETH"],
    image:
      "https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "n3",
    category: "Earnings",
    sentiment: "Bearish",
    title: "Guidance miss in auto supply chain pressures EV names pre-market",
    source: "WSJ",
    minutesAgo: 41,
    readTime: 5,
    comments: 31,
    summary:
      "Component backlog and margin pressure drove a weak outlook revision that hit EV-beta names in pre-market moves.",
    related: ["TSLA", "NVDA"],
    image:
      "https://images.unsplash.com/photo-1561414927-6d86591d0c4f?auto=format&fit=crop&w=1400&q=80",
  },
  {
    id: "n4",
    category: "On-Chain",
    sentiment: "Bullish",
    title: "Long-term BTC holder supply reaches new high amid exchange outflows",
    source: "Glassnode",
    minutesAgo: 58,
    readTime: 6,
    comments: 24,
    summary:
      "Dormancy and wallet-age indicators point to accumulation behavior, while exchange reserves trend to cycle lows.",
    related: ["BTC", "SOL"],
    image:
      "https://images.unsplash.com/photo-1621761191319-c6fb62004040?auto=format&fit=crop&w=1400&q=80",
  },
];

const categories: Array<"All" | NewsItem["category"]> = ["All", "Macro", "On-Chain", "Earnings", "Regulation"];

export function NewsPage() {
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [saved, setSaved] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (category === "All" ? news : news.filter((n) => n.category === category)),
    [category],
  );
  const selected = filtered.find((n) => n.id === selectedId) ?? news.find((n) => n.id === selectedId) ?? null;

  return (
    <LumensShell title="News Intelligence" subtitle="Track market-moving stories and asset-linked sentiment">
      <section className="mb-4 flex flex-wrap items-center gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              c === category
                ? "border-[#11ff61] bg-[#103d22] text-[#6dff9e]"
                : "border-white/10 bg-[#0d1210] text-[#8f9d90]"
            }`}
          >
            {c}
          </button>
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-3">
          {filtered.map((item) => {
            const isSaved = saved.includes(item.id);
            return (
              <motion.article
                key={item.id}
                whileHover={{ y: -2, borderColor: "rgba(20,255,99,0.3)" }}
                className="rounded-2xl border border-white/10 bg-[#0f1413] p-4"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Tag tone={item.sentiment}>{item.sentiment}</Tag>
                    <Tag tone="Neutral">{item.category}</Tag>
                  </div>
                  <button
                    onClick={() =>
                      setSaved((prev) => (prev.includes(item.id) ? prev.filter((v) => v !== item.id) : [...prev, item.id]))
                    }
                    className="rounded-lg border border-white/10 p-2"
                  >
                    {isSaved ? <BookmarkCheck size={15} className="text-[#6dff9e]" /> : <Bookmark size={15} />}
                  </button>
                </div>
                <button onClick={() => setSelectedId(item.id)} className="w-full text-left">
                  <h3 className="text-xl font-semibold leading-snug">{item.title}</h3>
                </button>
                <div className="mt-3 overflow-hidden rounded-xl border border-white/10">
                  <Image src={item.image} alt={item.title} width={1200} height={520} className="h-44 w-full object-cover" />
                </div>
                <p className="mt-2 text-[#9aa79b]">{item.summary}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[#7d8a7e]">
                  <span>{item.source}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock3 size={13} /> {item.minutesAgo}m ago
                  </span>
                  <span>{item.readTime} min read</span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquareText size={13} /> {item.comments}
                  </span>
                </div>
              </motion.article>
            );
          })}
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#0f1413] p-4">
          <h3 className="mb-2 text-2xl font-semibold">Saved Watch</h3>
          <div className="space-y-2">
            {saved.length === 0 ? (
              <p className="text-[#8f9d90]">No saved stories yet.</p>
            ) : (
              saved.map((id) => {
                const story = news.find((n) => n.id === id);
                if (!story) return null;
                return (
                  <button
                    key={id}
                    onClick={() => setSelectedId(id)}
                    className="block w-full rounded-xl border border-white/10 bg-[#0d1210] p-3 text-left"
                  >
                    <p className="text-sm text-[#77e7a6]">{story.category}</p>
                    <p className="font-medium">{story.title}</p>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.aside
            initial={{ x: 360, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 360, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed right-0 top-0 z-40 h-full w-full max-w-md border-l border-white/10 bg-[#0c100f] p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex gap-2">
                <Tag tone={selected.sentiment}>{selected.sentiment}</Tag>
                <Tag tone="Neutral">{selected.category}</Tag>
              </div>
              <button onClick={() => setSelectedId(null)} className="rounded-lg border border-white/10 p-2">
                <X size={15} />
              </button>
            </div>
            <h4 className="text-2xl font-semibold leading-snug">{selected.title}</h4>
            <div className="mt-3 overflow-hidden rounded-xl border border-white/10">
              <Image src={selected.image} alt={selected.title} width={1200} height={620} className="h-52 w-full object-cover" />
            </div>
            <p className="mt-3 text-[#9aa79b]">{selected.summary}</p>
            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="mb-2 text-sm uppercase tracking-[0.12em] text-[#7f8e82]">Related Assets</p>
              <div className="flex flex-wrap gap-2">
                {selected.related.map((asset) => (
                  <span key={asset} className="rounded-full border border-white/10 bg-[#0f1413] px-3 py-1 text-sm">
                    {asset}
                  </span>
                ))}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </LumensShell>
  );
}

function Tag({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "Bullish" | "Neutral" | "Bearish";
}) {
  const style =
    tone === "Bullish"
      ? "border-[#1cff72]/30 bg-[#123520] text-[#77f4a7]"
      : tone === "Bearish"
        ? "border-[#ff8d8d]/30 bg-[#31191b] text-[#ffb0b0]"
        : "border-white/10 bg-[#1b2120] text-[#a0ada2]";
  return <span className={`rounded-full border px-2 py-0.5 text-xs ${style}`}>{children}</span>;
}
