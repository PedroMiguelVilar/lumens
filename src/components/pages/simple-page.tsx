import { LumensShell } from "@/components/lumens-shell";

export function SimplePage({
  title,
  subtitle,
  cards,
}: {
  title: string;
  subtitle: string;
  cards: { title: string; text: string }[];
}) {
  return (
    <LumensShell title={title} subtitle={subtitle}>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <section key={card.title} className="rounded-2xl border border-white/10 bg-[#0f1413] p-4">
            <h3 className="mb-2 text-xl font-semibold">{card.title}</h3>
            <p className="text-[#98a699]">{card.text}</p>
          </section>
        ))}
      </div>
    </LumensShell>
  );
}
