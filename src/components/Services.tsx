import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useContent } from "../lib/store";
import { Icon, SectionHeading } from "./ui";
import { Check, Clock, Target } from "lucide-react";
import { Rise, Stagger, StaggerItem } from "./motion/prim";
import { ease } from "../lib/motion";
import { useCanHover } from "../lib/useCanHover";

export function Services() {
  const { services, deliverables } = useContent();
  const [open, setOpen] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches ? 0 : -1,
  );
  const reduced = useReducedMotion();
  const canHover = useCanHover();

  return (
    <section id="services" style={{ "--h": 1 } as React.CSSProperties}
      className="shell scroll-mt-28">
      <div className="container-x">
        <Rise>
          <SectionHeading eyebrow={services.eyebrow} title={services.heading} intro={services.intro} />
        </Rise>

        {/* Two columns on tablet, three across on larger screens. */}
        <Stagger className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3" each={0.09}>
          {services.items.map((s, i) => {
            const active = open === i;
            return (
              <StaggerItem key={s.n} className="h-full">
                <motion.article
                  onMouseEnter={() => {
                    if (canHover) setOpen(i);
                  }}
                  whileHover={reduced || !canHover ? undefined : { y: -4 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22 }}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border p-5 transition-colors duration-300 sm:p-6 ${
                    active
                      ? "border-ink bg-inverse text-inverse-fg shadow-[0_40px_80px_-56px_rgba(16,19,26,.9)]"
                      : "border-line bg-paper hover:border-ink/25"
                  }`}
                >
                  {/* ember wash on the active card */}
                  <AnimatePresence>
                    {active && (
                      <motion.span
                        aria-hidden
                        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[var(--accent)]/30 blur-3xl"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }}
                      />
                    )}
                  </AnimatePresence>

                  <div className="relative flex items-center justify-between">
                    <motion.span
                      animate={active ? { backgroundColor: "var(--accent-fill)", color: "var(--accent-ink)" } : {}}
                      className={`grid h-12 w-12 place-items-center rounded-xl ${
                        active ? "bg-[var(--accent-fill)] text-white" : "bg-cream-deep text-ink/62"
                      }`}
                    >
                      <Icon name={s.icon} size={21} />
                    </motion.span>
                    <span aria-hidden="true" className={`font-sans tabular-nums text-[0.8125rem] font-bold tracking-[0.18em] ${active ? "text-inverse-fg/85" : "text-ink/60"}`}>
                      {s.n}
                    </span>
                  </div>

                  <h3 id={`service-title-${i}`} className={`relative display mt-6 text-[1.28rem] leading-tight ${active ? "text-inverse-fg" : "text-ink"}`}>
                    {s.title}
                  </h3>
                  <p className={`mobile-justify relative mt-3 text-[0.9rem] leading-relaxed ${active ? "text-inverse-fg/65" : "text-muted"}`}>
                    {s.desc}
                  </p>

                  {/* Fine-pointer hover previews details; the disclosure button also works on touch and keyboard. */}
                  <motion.div
                    id={`service-details-${i}`}
                    aria-labelledby={`service-title-${i}`}
                    aria-hidden={!active}
                    initial={false}
                    animate={{ height: active ? "auto" : 0, opacity: active ? 1 : 0 }}
                    transition={{ duration: reduced ? 0 : 0.45, ease: ease.out }}
                    className="relative overflow-hidden"
                  >
                    <div className="mt-5 grid gap-3 border-t border-white/12 pt-4">
                      <div>
                        <p className="eyebrow flex items-center gap-1.5 text-[0.8125rem] text-inverse-fg/65">
                          <Target size={10} aria-hidden="true" /> Who it's for
                        </p>
                        <p className="mt-1 text-[0.8rem] font-semibold leading-snug text-inverse-fg/85">{s.who}</p>
                      </div>
                      <div>
                        <p className="eyebrow flex items-center gap-1.5 text-[0.8125rem] text-inverse-fg/65">
                          <Clock size={10} aria-hidden="true" /> Scope
                        </p>
                        <p className="mt-1 text-[0.8rem] font-semibold leading-snug text-inverse-fg/85">{s.scope}</p>
                      </div>
                    </div>
                  </motion.div>

                  <div className="relative mt-auto pt-6">
                    <button
                      type="button"
                      onClick={() => setOpen((current) => current === i ? -1 : i)}
                      aria-expanded={active}
                      aria-controls={`service-details-${i}`}
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-[0.8125rem] font-bold transition-colors ${
                        active
                          ? "bg-[var(--accent-fill)] text-white"
                          : "bg-cream-deep text-ink/67 group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)]"
                      }`}
                    >
                      {active ? "Hide service details" : "View service details"}
                    </button>
                  </div>
                </motion.article>
              </StaggerItem>
            );
          })}
        </Stagger>

        {/* deliverables */}
        <div className="mt-20">
          <Rise>
            <SectionHeading eyebrow={deliverables.eyebrow} title={deliverables.heading} />
          </Rise>
          <Stagger className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" each={0.06}>
            {deliverables.items.map((d) => (
              <StaggerItem key={d.title} className="h-full">
                <article className="group h-full rounded-[1.4rem] border border-line bg-paper p-5 transition-colors hover:border-ink/20 sm:p-6">
                  <div className="flex items-center justify-between">
                    <motion.span
                      whileHover={reduced || !canHover ? undefined : { rotate: -8, scale: 1.08 }}
                      transition={{ type: "spring", stiffness: 380, damping: 18 }}
                      className="grid h-11 w-11 place-items-center rounded-xl bg-cream-deep text-ink/75 transition-colors group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)]"
                    >
                      <Icon name={d.icon} size={20} />
                    </motion.span>
                    <motion.span
                      initial={{ opacity: 0, scale: 0.5 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3, type: "spring", stiffness: 400, damping: 18 }}
                    >
                      <Check size={16} className="text-ink/60 transition-colors group-hover:text-[var(--accent)]" strokeWidth={3} />
                    </motion.span>
                  </div>
                  <h3 className="display mt-5 text-[1.06rem] leading-snug text-ink">{d.title}</h3>
                  <p className="mobile-justify mt-2 text-[0.88rem] leading-relaxed text-muted">{d.desc}</p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
