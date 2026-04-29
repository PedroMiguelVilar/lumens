import type { AssetMetadata } from "@/lib/asset-logos";

type LogoHealthItem = {
  symbol: string;
  metadata?: AssetMetadata;
};

export function LogoHealthPanel({
  items,
  title = "Logo Health",
}: {
  items: LogoHealthItem[];
  title?: string;
}) {
  if (process.env.NODE_ENV !== "development") return null;

  const sorted = [...items].sort((a, b) => a.symbol.localeCompare(b.symbol));

  return (
    <details className="mt-4 rounded-xl border border-amber-300/30 bg-[#1a1408] p-3 text-sm text-amber-100">
      <summary className="cursor-pointer select-none font-medium text-amber-200">{title} (dev only)</summary>
      <div className="mt-3 space-y-3">
        {sorted.map((item) => {
          const checks = item.metadata?.providerChecks ?? [];
          return (
            <article key={item.symbol} className="rounded-lg border border-white/10 bg-black/20 p-2.5">
              <p className="font-semibold text-amber-100">{item.symbol}</p>
              <p className="text-xs text-amber-200/90">
                source: {item.metadata?.logoSource ?? "unknown"} | selected: {item.metadata?.logo ?? "none"}
              </p>
              {checks.length > 0 ? (
                <ul className="mt-2 space-y-1 text-xs">
                  {checks.map((c) => (
                    <li key={`${item.symbol}-${c.name}-${c.url}`} className="rounded bg-black/25 px-2 py-1">
                      {c.name}: {c.status}
                      {c.responseMs !== null ? ` (${c.responseMs}ms)` : ""}
                      {c.httpStatus ? ` [${c.httpStatus}]` : ""}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-amber-200/80">No provider check data.</p>
              )}
            </article>
          );
        })}
      </div>
    </details>
  );
}
