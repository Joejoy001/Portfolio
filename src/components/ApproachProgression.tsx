import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useMotionValueEvent } from "motion/react";
import { useState } from "react";
import type { ApproachStep } from "../lib/types";
import { ease } from "../lib/motion";

/**
 * The approach, as a progression rather than five cards.
 *
 * Follows the `pinned-chapters` pattern from the design skill: the steps are
 * listed beside one frame, the page scrolls natively (never hijacked), and the
 * stage on the right advances as each step comes level with it. A connector
 * line draws itself down the list so the sequence reads as one path from
 * Discovery to Deploy.
 *
 * Motion rules honoured: opacity and transform only, one shared ease, no
 * bounce, and under reduced motion every step stands complete with no line
 * travel and no sticky panel.
 */

export function ApproachProgression({ steps }: { steps: ApproachStep[] }) {
  const reduced = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  /* progress runs from the moment the list's top reaches the middle of the
     viewport until its foot gets there — roughly one screen of travel per step */
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start center", "end center"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const lineScale = useTransform(smooth, [0, 1], [0, 1]);

  /* the label and the stage swap together, so they can never disagree */
  useMotionValueEvent(smooth, "change", (v) => {
    if (reduced) return;
    const next = Math.min(steps.length - 1, Math.max(0, Math.floor(v * steps.length)));
    if (next !== active) setActive(next);
  });

  if (reduced) {
    /* no pinning, no travel: the steps simply stand, each with its own number */
    return (
      <div className="mt-7 space-y-2">
        {steps.map((step) => (
          <div key={step.n} className="flex gap-4 rounded-xl border border-line bg-white p-4">
            <span className="font-mono text-[0.8125rem] font-bold text-[var(--accent)]">{step.n}</span>
            <div>
              <h3 className="display text-[0.98rem] leading-snug text-ink">{step.title}</h3>
              <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const current = steps[active];

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
      {/* ── the steps, with a line that draws down them ─────────────────── */}
      <div ref={trackRef} className="relative min-h-[26rem]">
        {/* the rail: a hairline the whole height, and the accent line that fills it */}
        <div aria-hidden className="absolute left-[0.62rem] top-1 bottom-1 w-px bg-line" />
        <motion.div
          aria-hidden
          className="absolute left-[0.62rem] top-1 bottom-1 w-px origin-top bg-[var(--accent)]"
          style={{ scaleY: reduced ? 1 : lineScale }}
        />

        <ol className="space-y-2">
          {steps.map((step, i) => {
            const done = i < active;
            const now = i === active;
            return (
              <li key={step.n}>
                <div className="relative flex gap-4 rounded-lg px-2 py-[1.15rem] transition-colors duration-200">
                  {/* node on the rail */}
                  <span
                    aria-hidden
                    className="relative z-10 mt-[0.15rem] grid h-5 w-5 shrink-0 place-items-center rounded-full border bg-cream transition-colors duration-200"
                    style={{
                      borderColor: done || now ? "var(--accent)" : "var(--color-line)",
                      background: now ? "var(--accent)" : "var(--color-cream)",
                    }}
                  >
                    <motion.span
                      className="h-1.5 w-1.5 rounded-full"
                      animate={{
                        backgroundColor: now
                          ? "#ffffff"
                          : done
                            ? "var(--accent)"
                            : "rgba(17,19,23,0.18)",
                      }}
                      transition={{ duration: 0.2, ease: ease.out }}
                    />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3
                        className="display text-[1.02rem] leading-snug transition-colors duration-200"
                        style={{ color: now || done ? "var(--color-ink)" : "rgba(17,19,23,.45)" }}
                      >
                        {step.title}
                      </h3>
                      <span className="font-mono text-[0.8125rem] font-bold text-ink/40">{step.n}</span>
                    </div>
                    {/* the description opens for the step you are on, and stays open once passed */}
                    <motion.p
                      className="text-[0.8125rem] leading-relaxed text-muted"
                      initial={false}
                      animate={{ opacity: now || done ? 1 : 0.45 }}
                      transition={{ duration: 0.25, ease: ease.out }}
                    >
                      {step.desc}
                    </motion.p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* ── the stage: one frame, advancing with the steps ─────────────── */}
      <div className="hidden lg:block">
        <div className="sticky top-24">
          <div className="relative overflow-hidden rounded-[1.4rem] border border-line bg-white p-7 shadow-[0_30px_70px_-60px_rgba(17,19,23,.6)]">
            {/* faint grid, so the stage reads as a workspace rather than a card */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.55]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(17,19,23,.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,19,23,.05) 1px, transparent 1px)",
                backgroundSize: "26px 26px",
              }}
            />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-ink/35">Stage</span>
                <span className="font-mono text-[0.8125rem] font-bold text-[var(--accent)]">
                  {current.n} / {steps[steps.length - 1].n}
                </span>
              </div>

              {/* the five-step meter across the stage */}
              <div className="mt-4 flex gap-1.5">
                {steps.map((s, i) => (
                  <motion.span
                    key={s.n}
                    className="h-[3px] flex-1 rounded-full"
                    animate={{ backgroundColor: i <= active ? "var(--accent)" : "rgba(17,19,23,.10)" }}
                    transition={{ duration: 0.3, ease: ease.out }}
                  />
                ))}
              </div>

              {/* the title and copy cross-fade in place — no slide, no bounce */}
              <div className="mt-8 min-h-[9.5rem]">
                <motion.div
                  key={current.n}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35, ease: ease.out }}
                >
                  <h3 className="display text-[clamp(1.35rem,2.4vw,1.85rem)] leading-[1.1] text-ink">
                    {current.title}
                  </h3>
                  <p className="mt-3 max-w-[24rem] text-[0.84rem] leading-relaxed text-muted">{current.desc}</p>
                </motion.div>
              </div>

              <div className="mt-6 flex items-center gap-2 text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-ink/45">
                <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
                Progressing
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
