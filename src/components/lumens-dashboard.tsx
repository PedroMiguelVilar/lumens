"use client";

import { motion } from "framer-motion";
import {
  Bell,
  CircleUserRound,
  Compass,
  Gauge,
  History,
  LayoutGrid,
  LogOut,
  Plus,
  Search,
  Settings,
} from "lucide-react";

const holdings = [
  { asset: "Bitcoin", ticker: "BTC", price: "$64,320.12", qty: "12.45 BTC", value: "$800,785.49", change: "+2.3%" },
  { asset: "Ethereum", ticker: "ETH", price: "$3,450.88", qty: "84.22 ETH", value: "$290,560.10", change: "+1.4%" },
  { asset: "Solana", ticker: "SOL", price: "$142.15", qty: "1,104.20 SOL", value: "$156,962.03", change: "-0.8%" },
];

const news = [
  "Institutional inflow reaches record highs",
  "Spot ETF appetite remains strong in US session",
  "Macro volatility expected around CPI release",
];

export function LumensDashboard() {
  return (
    <main className="min-h-screen bg-[#070b0a] text-[#e9f2e9]">
      <div className="flex min-h-screen">
        <aside className="hidden w-56 border-r border-white/10 bg-[#050706] lg:flex lg:flex-col">
          <div className="px-7 py-6">
            <p className="text-3xl font-semibold tracking-wide text-[#14ff63]">LUMENS</p>
          </div>
          <nav className="space-y-1 px-4 text-base">
            <NavItem icon={<LayoutGrid size={18} />} label="Dashboard" active />
            <NavItem icon={<Gauge size={18} />} label="Analytics" />
            <NavItem icon={<Compass size={18} />} label="Markets" />
            <NavItem icon={<History size={18} />} label="History" />
            <NavItem icon={<Settings size={18} />} label="Settings" />
          </nav>
          <div className="mt-auto px-5 pb-6">
            <button className="mb-5 inline-flex w-full items-center justify-center rounded-xl border border-[#0cff62]/50 py-2.5 text-sm font-medium text-[#75ffa9]">
              Create Portfolio
            </button>
            <button className="inline-flex items-center gap-2 px-4 py-2 text-sm text-[#9ca99d]">
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </aside>

        <section className="flex-1">
          <header className="sticky top-0 z-20 border-b border-white/10 bg-[#070b0a]/90 backdrop-blur">
            <div className="flex items-center justify-between px-5 py-3 lg:px-8">
              <div className="flex items-center gap-8">
                <p className="text-3xl font-semibold tracking-wide text-[#14ff63] lg:hidden">LUMENS</p>
                <div className="hidden items-center gap-6 text-base text-[#9ca99d] md:flex">
                  <button className="text-[#14ff63]">Portfolio</button>
                  <button>Markets</button>
                  <button>News</button>
                  <button>Analytics</button>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#0f1413] px-4 py-2 md:flex md:w-80">
                  <Search size={17} className="text-[#77847a]" />
                  <span className="text-[#77847a]">Search assets...</span>
                </div>
                <IconCircle icon={<Bell size={17} />} />
                <IconCircle icon={<CircleUserRound size={17} />} />
              </div>
            </div>
          </header>

          <div className="grid gap-4 px-5 py-5 lg:grid-cols-[1.55fr_0.75fr] lg:px-8">
            <div className="space-y-4">
              <InteractivePanel className="rounded-3xl border border-white/10 bg-[#0f1413] p-5">
                <p className="text-sm uppercase tracking-[0.22em] text-[#879486]">Total Net Worth</p>
                <div className="mt-2 flex items-end gap-4">
                  <h1 className="text-5xl font-semibold leading-none text-[#15ff66]">$1,248,592.42</h1>
                  <span className="mb-1 text-3xl font-medium text-[#38f783]">+4.2%</span>
                </div>
              </InteractivePanel>

              <InteractivePanel className="rounded-3xl border border-white/10 bg-[#0f1413] p-5">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-4xl font-semibold">Performance</p>
                    <p className="text-xl text-[#869284]">24-hour yield overview</p>
                  </div>
                  <div className="flex gap-2 text-base">
                    <Chip label="1D" />
                    <Chip label="1W" active />
                    <Chip label="1M" />
                  </div>
                </div>
                <MarketChart />
              </InteractivePanel>

              <InteractivePanel className="rounded-3xl border border-white/10 bg-[#0f1413] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-3xl font-semibold">Core Assets</p>
                  <button className="rounded-xl border border-white/10 px-3 py-2 text-sm text-[#95a493]">Filter</button>
                </div>
                <div className="overflow-hidden rounded-2xl border border-white/10">
                  <table className="w-full text-left">
                    <thead className="bg-[#0b100f] text-xs uppercase tracking-[0.12em] text-[#738171]">
                      <tr>
                        <th className="px-4 py-3">Asset</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Holdings</th>
                        <th className="px-4 py-3">Value</th>
                        <th className="px-4 py-3">24h</th>
                      </tr>
                    </thead>
                    <tbody>
                      {holdings.map((row, i) => (
                        <motion.tr
                          key={row.ticker}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.06 + i * 0.06 }}
                          whileHover={{ backgroundColor: "rgba(20,255,99,0.06)" }}
                          className="cursor-pointer border-t border-white/10"
                        >
                          <td className="px-4 py-4">
                            <p className="text-xl font-medium">{row.asset}</p>
                            <p className="text-sm text-[#7e8b7e]">{row.ticker}</p>
                          </td>
                          <td className="px-4 py-4 text-xl">{row.price}</td>
                          <td className="px-4 py-4 text-xl">{row.qty}</td>
                          <td className="px-4 py-4 text-xl">{row.value}</td>
                          <td className={`px-4 py-4 text-xl ${row.change.startsWith("+") ? "text-[#27ff77]" : "text-[#ff7a7a]"}`}>{row.change}</td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </InteractivePanel>
            </div>

            <div className="space-y-4">
              <Card title="Market Sentiment">
                <div className="mb-3 flex items-center justify-between text-sm text-[#889589]">
                  <span>EXTREME FEAR</span>
                  <span>GREED</span>
                </div>
                <div className="mb-4 h-2 rounded-full bg-gradient-to-r from-[#ff5151] via-[#c4b22e] to-[#24ff78]" />
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-5xl text-[#22ff74]">78</p>
                  <span className="rounded-full bg-[#103b24] px-3 py-1 text-sm text-[#67f69a]">OPTIMISTIC</span>
                </div>
                <ul className="space-y-2 text-lg text-[#b5c0b5]">
                  <li className="flex justify-between"><span>Global Inflow</span><span className="text-[#53ff8b]">High</span></li>
                  <li className="flex justify-between"><span>Institutional</span><span>Neutral</span></li>
                  <li className="flex justify-between"><span>Volatility</span><span className="text-[#ff9f79]">Rising</span></li>
                </ul>
              </Card>

              <Card title="Asset News">
                <div className="space-y-4">
                  {news.map((item) => (
                    <article key={item} className="border-b border-white/10 pb-3">
                      <p className="mb-1 text-xs uppercase tracking-[0.14em] text-[#6feea1]">Analysis</p>
                      <p className="text-xl leading-snug">{item}</p>
                    </article>
                  ))}
                </div>
              </Card>

              <Card title="Yield Engine">
                <p className="mb-4 text-lg text-[#a2afa3]">Optimized strategies are generating +12.4% APY across 4 pools.</p>
                <button className="w-full rounded-xl border border-[#14ff63]/70 py-3 text-lg font-medium text-[#81ffad]">
                  Rebalance Engine
                </button>
              </Card>
            </div>
          </div>
        </section>
      </div>

      <motion.button
        whileHover={{ scale: 1.06, boxShadow: "0 0 48px rgba(18,255,96,0.5)" }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 grid h-14 w-14 place-items-center rounded-full bg-[#12ff60] text-[#0a170d] shadow-[0_0_40px_rgba(18,255,96,0.35)]"
      >
        <Plus size={26} />
      </motion.button>
    </main>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode; label: string; active?: boolean }) {
  return (
    <motion.button
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.98 }}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left transition ${
        active ? "bg-[#0f361f] text-[#72ffab]" : "text-[#859086] hover:bg-white/5"
      }`}
    >
      {icon}
      {label}
    </motion.button>
  );
}

function IconCircle({ icon }: { icon: React.ReactNode }) {
  return (
    <motion.button
      whileHover={{ scale: 1.06, borderColor: "rgba(20,255,99,0.45)" }}
      whileTap={{ scale: 0.95 }}
      className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-[#0f1413] text-[#9eab9f]"
    >
      {icon}
    </motion.button>
  );
}

function Chip({ label, active = false }: { label: string; active?: boolean }) {
  return (
    <motion.button
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      className={`rounded-full border px-3 py-1 ${active ? "border-[#11ff61] bg-[#103d22] text-[#6dff9e]" : "border-white/10 text-[#8f9d90]"}`}
    >
      {label}
    </motion.button>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.section
      whileHover={{ y: -2, borderColor: "rgba(20,255,99,0.32)" }}
      transition={{ duration: 0.18 }}
      className="rounded-3xl border border-white/10 bg-[#0f1413] p-4"
    >
      <h3 className="mb-3 text-3xl font-semibold">{title}</h3>
      {children}
    </motion.section>
  );
}

function InteractivePanel({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <motion.section
      whileHover={{ y: -2, borderColor: "rgba(20,255,99,0.26)" }}
      transition={{ duration: 0.2 }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

function MarketChart() {
  return (
    <div className="h-[300px] overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(180deg,#0c120f,#0b100e)]">
      <svg viewBox="0 0 1000 420" className="h-full w-full">
        <defs>
          <linearGradient id="lineGreen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22ff75" />
            <stop offset="100%" stopColor="#0ee45d" />
          </linearGradient>
          <linearGradient id="areaGreen" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(34,255,117,0.35)" />
            <stop offset="100%" stopColor="rgba(34,255,117,0.02)" />
          </linearGradient>
        </defs>
        <motion.path
          d="M0,290 C120,220 210,340 310,250 C410,145 510,390 620,305 C710,230 770,80 860,160 C920,210 960,250 1000,300 L1000,420 L0,420 Z"
          fill="url(#areaGreen)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        />
        <motion.path
          d="M0,290 C120,220 210,340 310,250 C410,145 510,390 620,305 C710,230 770,80 860,160 C920,210 960,250 1000,300"
          fill="none"
          stroke="url(#lineGreen)"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      </svg>
    </div>
  );
}
