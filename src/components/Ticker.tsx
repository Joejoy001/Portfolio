import { useReducedMotion, motion } from "motion/react";
import { useContent } from "../lib/store";

/**
 * One continuous band of tools. A single row, duplicated once so the loop is
 * seamless — no second counter-scroll, no divider.
 */
export function Ticker() {
  const { ticker, toolStack } = useContent();
  const reduced = useReducedMotion();

  const seen = new Set<string>();
  const items = [...ticker, ...toolStack.flatMap((g) => g.items)]
    .map((t) => t.trim())
    .filter((t) => t && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase()));

  const row = [...items, ...items];

  return (
    <section
      aria-label="Tools I work with"
      className="relative overflow-hidden border-y border-ink/10 bg-inverse py-3.5 text-inverse-fg/55"
    >
      <div className="relative overflow-hidden">
        <motion.div
          className="flex w-max items-center"
          animate={reduced ? undefined : { x: ["0%", "-50%"] }}
          transition={reduced ? { duration: 0 } : { duration: Math.max(34, items.length * 2.6), ease: "linear", repeat: Infinity }}
        >
          {row.map((t, i) => (
            <span key={`${t}-${i}`} className="flex items-center whitespace-nowrap">
              <span className="px-5 font-sans tabular-nums text-[0.8125rem] font-medium uppercase tracking-[0.22em]">{t}</span>
              <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
            </span>
          ))}
        </motion.div>
      </div>

      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-inverse to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-inverse to-transparent" />
    </section>
  );
}
