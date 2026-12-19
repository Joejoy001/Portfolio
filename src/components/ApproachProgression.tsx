import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useMotionValueEvent } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { ApproachStep } from "../lib/types";
import { ease } from "../lib/motion";

/**
 * The approach as five cards, dealt across the top and unveiled one at a time
 * as the page scrolls.
 *
 * The cards are all present in the layout from the start, so nothing jumps or
 * reflows; scrolling deals them in left to right, Discovery → Deploy, at about
 * 60% of a screen per card. The stage underneath then tracks whichever card is
 * in play.
 *
 * Motion: opacity and transform only, one shared ease, no bounce. Under
 * reduced motion every card stands complete and the stage shows all five.
 */

export function ApproachProgression({ steps }: { steps: ApproachStep[] }) {
  const reduced = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement>(null);
  const [dealt, setDealt] = useState(reduced ? steps.length : 0);

  /* the runway: the section is deliberately tall (see AboutPage) so each card
     gets a generous slice of scroll. Progress 0→1 deals all five. */
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 0.9", "end 0.75"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 30, mass: 0.5 });

  useMotionValueEvent(smooth, "change", (v) => {
    if (reduced) return;
    /* even fifths: card n is dealt when the scroll reaches n/5 of the runway,
       with a small dead zone at the top so the first card is not on screen
       before the section has settled */
    const next = Math.min(steps.length, Math.max(0, Math.floor(v * steps.length + 0.02)));
    if (next !== dealt) setDealt(next);
  });

  /* the connector across the five cards fills with the same progress */
  const railScale = useTransform(smooth, [0, 1], [0, 1]);

  return (
    <div ref={trackRef} className="relative mt-10 lg:min-h-[340vh]">
      {/* on desktop the whole block pins while the runway scrolls past, so the
          cards are dealt in place rather than drifting up the screen */}
      <div className="lg:sticky lg:top-24">
      {/* ── the five cards ─────────────────────────────────────────────── */}
      <div className="relative">
        {/* the rail behind the cards, joining them left to right */}
        <div aria-hidden className="absolute inset-x-0 top-[1.15rem] hidden h-px bg-line lg:block" />
        <motion.div
          aria-hidden
          className="absolute left-0 top-[1.15rem] hidden h-px w-full origin-left bg-[var(--accent)] lg:block"
          style={{ scaleX: reduced ? 1 : railScale }}
        />

        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map((step, i) => {
            const shown = reduced || i < dealt;
            const isNext = !reduced && i === dealt;
            return (
              <motion.li
                key={step.n}
                /* present in the layout from the start, so nothing reflows */
                initial={false}
                animate={{
                  opacity: shown ? 1 : isNext ? 0.55 : 0.22,
                  y: shown ? 0 : 10,
                  filter: shown ? "blur(0px)" : "blur(1.5px)",
                }}
                transition={{ duration: 0.9, ease: ease.out }}
                className="relative"
              >
                <div
                  className="group relative flex h-full flex-col rounded-xl border bg-paper p-4 transition-colors duration-300"
                  style={{ borderColor: shown ? "var(--color-line)" : "color-mix(in srgb, var(--color-line) 55%, transparent)" }}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className="grid h-7 w-7 place-items-center rounded-md transition-colors duration-300"
                      style={{
                        background: shown ? "var(--accent-fill)" : "var(--accent-soft)",
                        color: shown ? "var(--accent-ink)" : "var(--accent)",
                      }}
                    >
                      <ArrowUpRight size={13} strokeWidth={3} className="transition-transform duration-300 group-hover:-rotate-45" />
                    </span>
                    <span className="font-sans tabular-nums text-[0.8125rem] font-bold text-ink/62">{step.n}</span>
                  </div>
                  <h3 className="display mt-4 text-[0.98rem] leading-snug text-ink">{step.title}</h3>
                  <p className="mobile-justify mt-1.5 text-[0.8125rem] leading-relaxed text-muted">{step.desc}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>

      {/* ── the stage: follows whichever card has been dealt ───────────── */}
      <div className="mt-5">
        <div className="relative overflow-hidden rounded-[1.4rem] border border-line bg-paper p-6 shadow-[0_30px_70px_-60px_rgba(16,19,26,.6)] sm:p-7">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.5]"
            style={{
              backgroundImage:
                "linear-gradient(to right, color-mix(in srgb, var(--color-ink) 5.5%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-ink) 5.5%, transparent) 1px, transparent 1px)",
              backgroundSize: "26px 26px",
            }}
          />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="eyebrow text-ink/65">Stage</span>
              <span className="font-sans tabular-nums text-[0.8125rem] font-bold text-[var(--accent)]">
                {steps[Math.max(0, Math.min(steps.length - 1, dealt - 1))].n} / {steps[steps.length - 1].n}
              </span>
            </div>

            {/* five ticks, filling as the cards are dealt */}
            <div className="mt-4 flex gap-1.5">
              {steps.map((s, i) => (
                <motion.span
                  key={s.n}
                  className="h-[3px] flex-1 rounded-full"
                  animate={{ backgroundColor: i < dealt ? "var(--accent)" : "var(--color-line)" }}
                  transition={{ duration: 0.5, ease: ease.out }}
                />
              ))}
            </div>

            <div className="mt-6 min-h-[5.5rem]">
              <motion.div
                key={reduced ? "all" : dealt}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, ease: ease.out }}
              >
                {reduced ? (
                  <p className="mobile-justify max-w-[42rem] text-[0.86rem] leading-relaxed text-muted">
                    Five steps, repeated with care — from discovery through to deploy and scale.
                  </p>
                ) : (
                  <>
                    <h3 className="display text-[clamp(1.2rem,2.2vw,1.6rem)] leading-[1.15] text-ink">
                      {(steps[Math.max(0, Math.min(steps.length - 1, dealt - 1))] ?? steps[0]).title}
                    </h3>
                    <p className="mobile-justify mt-2 max-w-[40rem] text-[0.86rem] leading-relaxed text-muted">
                      {(steps[Math.max(0, Math.min(steps.length - 1, dealt - 1))] ?? steps[0]).desc}
                    </p>
                  </>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
