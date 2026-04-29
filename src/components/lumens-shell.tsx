"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bell,
  Compass,
  Gauge,
  History,
  Import,
  LayoutGrid,
  Newspaper,
  Search,
  Settings,
} from "lucide-react";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/markets", label: "Markets", icon: Compass },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/analytics", label: "Analytics", icon: Gauge },
  { href: "/import", label: "Import", icon: Import },
  { href: "/alerts", label: "Alerts", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
];

const dashboardTabs = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/heatmap", label: "Heatmap" },
  { href: "/dashboard/flows", label: "Flows" },
  { href: "/dashboard/insights", label: "Insights" },
];

export function LumensShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isDashboardSection = pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  return (
    <main className="min-h-screen bg-[#070b0a] text-[#e9f2e9]">
      <div className="flex min-h-screen">
        <aside className="hidden w-56 border-r border-white/10 bg-[#050706] lg:flex lg:flex-col">
          <div className="px-7 py-6">
            <Link href="/dashboard" className="text-3xl font-semibold tracking-wide text-[#14ff63]">
              LUMENS
            </Link>
          </div>
          <nav className="space-y-1 px-4 text-base">
            {nav.map((item) => {
              const active = pathname === item.href || (item.href === "/dashboard" && pathname === "/");
              const Icon = item.icon;
              return (
                <motion.div key={item.href} whileHover={{ x: 2 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 rounded-xl px-4 py-2.5 transition ${
                      active ? "bg-[#0f361f] text-[#72ffab]" : "text-[#859086] hover:bg-white/5"
                    }`}
                  >
                    <Icon size={18} />
                    {item.label}
                  </Link>
                </motion.div>
              );
            })}
          </nav>
        </aside>

        <section className="flex-1">
          <header className="sticky top-0 z-20 border-b border-white/10 bg-[#070b0a]/90 backdrop-blur">
            <div className="flex items-center justify-between px-5 py-3 lg:px-8">
              <div className="flex items-center gap-6">
                <p className="text-3xl font-semibold tracking-wide text-[#14ff63] lg:hidden">LUMENS</p>
                {isDashboardSection ? (
                  <div className="hidden items-center gap-6 text-base text-[#9ca99d] md:flex">
                    {dashboardTabs.map((tab) => {
                      const active = pathname === tab.href;
                      return (
                        <Link key={tab.href} href={tab.href} className={active ? "text-[#14ff63]" : ""}>
                          {tab.label}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-[#0f1413] px-4 py-2 md:flex md:w-80">
                  <Search size={17} className="text-[#77847a]" />
                  <span className="text-[#77847a]">Search assets...</span>
                </div>
                <IconButton icon={<Bell size={17} />} />
              </div>
            </div>
          </header>

          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="px-5 py-5 lg:px-8"
          >
            <div className="mb-4">
              <motion.h1 initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 }} className="text-3xl font-semibold">
                {title}
              </motion.h1>
              <motion.p initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 }} className="text-[#8ea08e]">
                {subtitle}
              </motion.p>
            </div>
            {children}
          </motion.div>
        </section>
      </div>
    </main>
  );
}

function IconButton({ icon }: { icon: React.ReactNode }) {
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
