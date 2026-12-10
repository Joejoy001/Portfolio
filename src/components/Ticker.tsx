import { useReducedMotion, motion } from "motion/react";
import { useContent } from "../lib/store";

/**
 * The tool band. Two counters scrolling in opposite directions reads as
 * motion rather than a strip that just happens to move.
 */
export function Ticker() {
  const { ticker, toolStack } = useContent();
  const reduced = useReducedMotion();
  const extra = toolStack.flatMap((g) => g.items);
  const first = Array.from(new Set([...ticker, ...extra])).slice(0, 22);
  const second = [...first].reverse();

  const Row = ({ items, reverse = false }: { items: string[]; reverse?: boolean }) => {
    const row = [...items, ...items];
    return (
      <div className="relative overflow-hidden">
        <motion.div
          className="flex w-max items-center"
          animate={reduced ? undefined : { x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
          transition={{ duration: reverse ? 52 : 44, ease: "linear", repeat: Infinity }}
        >
          {row.map((t, i) => (
            <span key={`${t}-${i}`} className="flex items-center whitespace-nowrap">
              <span className="px-5 font-mono text-[0.68rem] font-medium uppercase tracking-[0.22em]">{t}</span>
              <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
            </span>
          ))}
        </motion.div>
      </div>
    );
  };

  return (
    <section aria-label="Tools I work with" className="relative overflow-hidden border-y border-ink/10 bg-ink py-4 text-cream/55">
      <Row items={first} />
      <div className="my-2 h-px bg-white/5" />
      <Row items={second} reverse />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-ink to-transparent" />
    </section>
  );
}
