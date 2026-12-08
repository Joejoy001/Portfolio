import { useContent } from "../lib/store";

export function Ticker() {
  const { ticker } = useContent();
  const row = [...ticker, ...ticker];
  return (
    <section aria-label="Tools I work with" className="border-y border-ink/10 bg-ink py-4 text-cream/60">
      <div className="relative overflow-hidden">
        <div className="marquee-track flex w-max items-center gap-0">
          {row.map((t, i) => (
            <span key={`${t}-${i}`} className="flex items-center whitespace-nowrap">
              <span className="px-5 font-mono text-[0.7rem] font-medium uppercase tracking-[0.22em]">{t}</span>
              <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
            </span>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-ink to-transparent" />
      </div>
    </section>
  );
}
