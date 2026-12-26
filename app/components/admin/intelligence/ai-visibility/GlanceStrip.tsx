import { Badge, type Tone } from "./parts";

export type GlanceItem = {
  id: string;
  title: string;
  tone: Tone;
  status: string;
  headline: string;
  detail: string;
  next: string;
};

/**
 * "Where things stand": one card per evidence source, above the detailed sections. Status, one headline fact, its
 * period or source, and the next step. It repeats nothing it cannot back up and never combines the four sources:
 * the progress line counts sources that are connected, it is not a score.
 */
export function GlanceStrip({ items, progress }: { items: GlanceItem[]; progress: string }) {
  return (
    <section aria-labelledby="glance-title" className="mt-6">
      <h2 id="glance-title" className="font-serif text-2xl">Where things stand</h2>
      <p className="mt-1 text-sm text-[#1a1816]/70">{progress}</p>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((it, i) => (
          <li key={it.id} className="flex">
            <a
              href={`#${it.id}`}
              className="flex w-full flex-col border border-[#1a1816]/15 bg-white/70 p-4 hover:border-[#6b1f1f]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b1f1f]"
            >
              <span className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#5a5049]"><span aria-hidden="true" className="mr-1 text-[#6b1f1f]">{i + 1}</span>{it.title}</span>
                <Badge tone={it.tone}>{it.status}</Badge>
              </span>
              <span className="mt-3 font-serif text-2xl leading-tight">{it.headline}</span>
              <span className="mb-4 mt-1 text-xs text-[#5a5049]">{it.detail}</span>
              <span className="mt-auto border-t border-[#1a1816]/10 pt-3 text-xs text-[#1a1816]/75"><span className="font-semibold uppercase tracking-widest text-[#5a5049]">Next </span>{it.next}</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
