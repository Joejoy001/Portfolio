import { motion, useReducedMotion } from "motion/react";
import { useContent } from "../lib/store";
import { Eyebrow } from "./ui";
import { ArrowUpRight, BadgeCheck, MapPin } from "lucide-react";
import { Link } from "../lib/router";
import { useImage } from "../lib/useImage";
import { Counter, Rise, Stagger, StaggerItem } from "./motion/prim";
import { ease } from "../lib/motion";

export function About() {
  const c = useContent();
  const { identity, hero, stats, toolStack } = c;
  const aboutSrc = useImage(identity.aboutImage);
  const portraitSrc = useImage(identity.heroImage);
  const reduced = useReducedMotion();
  const img = aboutSrc || portraitSrc;

  return (
    <section id="about" className="relative scroll-mt-28 overflow-hidden py-20 md:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-24 h-[26rem] w-[26rem] rounded-full bg-[var(--accent-soft)]/70 blur-[90px]"
      />

      <div className="container-x relative grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
        {/* left: portrait, dark card to match the studio backdrop */}
        <Rise>
          <div className="relative mx-auto max-w-[24rem]">
            <motion.div
              aria-hidden
              className="absolute -inset-3 rounded-[2.4rem] border border-line bg-white/70"
              initial={{ rotate: 0 }}
              whileInView={{ rotate: -3 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: ease.out }}
            />
            <motion.div
              className="relative overflow-hidden rounded-[1.9rem] bg-[#0b0c0e] ring-1 ring-black/20"
              whileHover={reduced ? undefined : { scale: 1.015 }}
              transition={{ type: "spring", stiffness: 180, damping: 22 }}
            >
              {img ? (
                <motion.img
                  src={img}
                  alt={`${identity.name}, ${identity.role}`}
                  initial={{ scale: 1.1 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5, ease: ease.out }}
                  className="aspect-[4/5] w-full object-cover object-top"
                />
              ) : (
                <div className="grid aspect-[4/5] w-full place-items-center">
                  <span className="display text-[4rem] font-extrabold text-white/70">{identity.monogram}</span>
                </div>
              )}
              <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#070809] to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2 rounded-xl bg-white/10 px-3.5 py-2.5 ring-1 ring-white/20 backdrop-blur-md">
                <span className="flex items-center gap-1.5 text-[0.7rem] font-bold text-white/80">
                  <MapPin size={12} className="text-[var(--accent-2)]" />
                  {identity.location}
                </span>
                <span className="flex items-center gap-1 text-[0.66rem] font-bold text-white/85">
                  <BadgeCheck size={12} className="text-[var(--accent-2)]" />
                  {identity.availability}
                </span>
              </div>
            </motion.div>
          </div>
        </Rise>

        {/* right: copy */}
        <div className="lg:pl-2">
          <Rise delay={0.05}>
            <Eyebrow>About</Eyebrow>
            <h2 className="display mt-4 text-[clamp(2rem,4vw,3.1rem)] text-ink">
              Hi, I'm <span className="accent-word">{identity.name}</span>
            </h2>
            <p className="mt-5 max-w-xl text-[1.06rem] leading-relaxed text-ink/75">{hero.subhead}</p>
            <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-muted">{hero.quote}</p>
          </Rise>

          {/* the complete stack, grouped */}
          <div className="mt-8">
            <Rise delay={0.08}>
              <div className="mb-3 flex items-center gap-2">
                <span className="eyebrow text-ink/40">The full stack</span>
                <span className="h-px flex-1 bg-line" />
                <span className="font-mono text-[0.62rem] text-ink/30">
                  {toolStack.reduce((n, g) => n + g.items.length, 0)} tools
                </span>
              </div>
            </Rise>
            <Stagger className="grid gap-x-6 gap-y-4 sm:grid-cols-2" each={0.055}>
              {toolStack.map((g) => (
                <StaggerItem key={g.group}>
                  <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.12em] text-ink/35">{g.group}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {g.items.map((t) => (
                      <motion.span
                        key={t}
                        whileHover={reduced ? undefined : { y: -2, scale: 1.04 }}
                        transition={{ type: "spring", stiffness: 400, damping: 22 }}
                        className="cursor-default rounded-full border border-line bg-white px-2.5 py-1 font-mono text-[0.66rem] font-medium tracking-tight text-ink/65"
                      >
                        {t}
                      </motion.span>
                    ))}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          {/* stats */}
          <Stagger className="mt-9 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-7 sm:grid-cols-4" each={0.07}>
            {stats.map((s) => (
              <StaggerItem key={s.label}>
                <p className="display text-[1.9rem] leading-none text-ink">
                  <span className="accent-text">−</span>
                  <Counter to={s.to ?? 0} suffix={s.suffix ?? ""} decimals={s.decimals ?? 0} />
                </p>
                <p className="mt-1.5 text-[0.72rem] font-bold leading-snug text-muted">{s.label}</p>
              </StaggerItem>
            ))}
          </Stagger>

          <Rise delay={0.1}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[0.9rem] font-bold text-cream transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                Work with me
                <ArrowUpRight size={15} strokeWidth={2.6} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-[0.9rem] font-bold text-ink transition-colors hover:border-ink/30"
              >
                See selected work
              </Link>
            </div>
          </Rise>
        </div>
      </div>
    </section>
  );
}
