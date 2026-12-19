import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUpRight, Heart, Layers3 } from "lucide-react";
import { useContent } from "../lib/store";
import { Link } from "../lib/router";
import { Counter } from "./motion/prim";
import { useImage } from "../lib/useImage";
import { useCanHover } from "../lib/useCanHover";
import { ease } from "../lib/motion";

export function Hero() {
  const content = useContent();
  const { identity, hero } = content;
  const reduced = useReducedMotion();
  const centered = content.theme.heroLayout === "centered";
  const nameParts = hero.titleName.trim().split(/\s+/).filter(Boolean);
  const firstLine = nameParts.shift() || identity.firstName;
  const secondLine = nameParts.join(" ");

  return (
    <section className="relative overflow-hidden border-b border-line bg-[var(--color-bg)] pt-[3.5rem]">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, color-mix(in srgb, var(--color-ink) 5%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-ink) 5%, transparent) 1px, transparent 1px)",
            backgroundSize: "38px 38px",
            maskImage: "linear-gradient(to bottom, black 0%, black 78%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 78%, transparent 100%)",
          }}
        />
      </div>

      <div
        className={`container-x relative z-[2] grid min-h-[27rem] grid-cols-1 items-center gap-7 py-7 sm:gap-8 sm:py-8 md:min-h-[calc(100svh-12rem)] md:py-7 ${
          centered
            ? "md:grid-cols-1 md:justify-items-center lg:gap-10"
            : "lg:gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,1fr)]"
        }`}
      >
        <div className={`min-w-0 ${centered ? "mx-auto max-w-2xl text-center" : "max-sm:text-center"}`}>
          <motion.div
            className={`flex ${centered ? "justify-center" : "justify-start max-sm:justify-center"}`}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: ease.out }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3.5 py-1.5 shadow-[0_5px_15px_-12px_color-mix(in_srgb,var(--color-ink)_40%,transparent)]">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" />
              <span className="text-[0.76rem] font-semibold tracking-tight text-ink">
                {hero.kicker || identity.availability}
              </span>
            </span>
          </motion.div>

          <motion.div
            className="mt-5 sm:mt-6"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: ease.out, delay: 0.1 }}
          >
            {hero.titleLead.trim() && (
              <p className="mb-1 text-[1.05rem] font-semibold tracking-tight text-muted sm:text-[1.15rem]">
                {hero.titleLead}
              </p>
            )}
            <h1
              aria-label={[hero.titleLead, hero.titleName, hero.titleTail].filter(Boolean).join(" ")}
              className="relative inline-block max-w-full font-sans text-[clamp(3.4rem,8vw,5.45rem)] font-black leading-[0.91] tracking-[-0.075em] text-ink lg:text-[clamp(5.2rem,8.2vw,7rem)]"
            >
              <span className="block">{firstLine}</span>
              {secondLine && (
                <span className={`hero-name-last relative mt-1 block w-fit max-w-full pb-2 ${centered ? "mx-auto" : "max-sm:mx-auto"}`}>
                  {secondLine}<span className="text-[var(--accent)]">.</span>
                  <svg
                    aria-hidden
                    viewBox="0 0 300 18"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-0.5 left-[2%] h-3 w-[98%] text-[var(--accent)]"
                  >
                    <path d="M3 12C70 4 148 3 218 8c28 2 52 2 79 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    <path d="M44 16c59-7 130-8 205-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity=".62" />
                  </svg>
                </span>
              )}
              {hero.titleTail.trim() && (
                <span className="mt-2 block text-[clamp(1.1rem,2vw,1.35rem)] font-semibold leading-tight tracking-[-0.02em] text-muted">
                  {hero.titleTail}
                </span>
              )}
            </h1>
          </motion.div>

          <motion.p
            className={`mt-4 text-[0.92rem] font-bold leading-relaxed text-ink sm:text-[0.98rem] ${centered ? "text-center" : "max-sm:text-center"}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: ease.out, delay: 0.22 }}
          >
            {identity.role}
            <span className="mx-2 text-[var(--accent)]">/</span>
            {identity.role2}
          </motion.p>

          <motion.p
            className={`mt-2 max-w-[34rem] text-[0.83rem] leading-[1.75] text-muted sm:text-[0.9rem] ${centered ? "mx-auto" : "mobile-justify max-sm:mx-auto"}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: ease.out, delay: 0.3 }}
          >
            {hero.subhead}
          </motion.p>

          <motion.div
            className={`mt-5 flex flex-wrap gap-3 ${centered ? "justify-center" : "max-sm:justify-center"}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: ease.out, delay: 0.42 }}
          >
            <Link
              to="/portfolio"
              className="mobile-cta group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent-fill)] px-5 py-3 text-[0.82rem] font-bold text-white shadow-[0_14px_30px_-19px_var(--accent)] transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[var(--accent-deep)] active:scale-[0.98]"
            >
              {hero.ctaPrimary}
              <ArrowDown size={14} strokeWidth={2.8} className="transition-transform group-hover:translate-y-0.5" />
            </Link>
            <Link
              to="/contact"
              className="mobile-cta inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ink/25 bg-paper px-5 py-3 text-[0.82rem] font-bold text-ink transition-[transform,background-color,border-color] hover:-translate-y-0.5 hover:border-ink/45 hover:bg-[var(--color-bg-sunk)] active:scale-[0.98]"
            >
              {hero.ctaSecondary}
              <ArrowUpRight size={14} strokeWidth={2.8} />
            </Link>
          </motion.div>
        </div>

        <div className={`w-full ${centered ? "mt-2 max-w-[28rem]" : ""}`}>
          <HeroPortrait content={content} />
        </div>
      </div>

    </section>
  );
}

function HeroPortrait({ content }: { content: ReturnType<typeof useContent> }) {
  const { identity, stats } = content;
  const src = useImage(identity.heroImage);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  const canHover = useCanHover();
  const stat = stats[0] ?? { value: "12+", label: "Automations shipped", to: 12, suffix: "+" };
  const imageShape = identity.heroShape === "circle"
    ? "rounded-full"
    : identity.heroShape === "arch"
      ? "rounded-t-[999px] rounded-b-none"
      : "rounded-[0.35rem]";

  return (
    <div className="relative mx-auto w-full max-w-[24rem] px-2 pb-3 pt-2 sm:max-w-[25rem] md:max-w-[23rem] lg:max-w-[34rem]">
      <motion.figure
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, rotate: 7 }}
        animate={{ opacity: 1, y: 0, rotate: 3.2 }}
        transition={{ duration: 1, ease: ease.out, delay: 0.2 }}
        whileHover={reduced || !canHover ? undefined : { rotate: 1.5, y: -4 }}
        className="relative ml-auto w-[82%] rounded-[var(--radius-card)] border border-[color-mix(in_srgb,var(--color-line)_65%,transparent)] bg-paper p-2 pb-3 shadow-[0_24px_48px_-30px_color-mix(in_srgb,var(--color-ink)_45%,transparent)] sm:p-2.5 sm:pb-3.5 lg:w-[90%]"
      >
        <span
          aria-hidden
          className="absolute -top-4 left-[35%] z-10 h-8 w-[36%] rotate-[-5deg] border-x border-white/30 bg-[color-mix(in_srgb,var(--color-bg-sunk)_55%,#d9c895)] opacity-75 shadow-sm"
        />
        <div className={`relative overflow-hidden bg-[var(--color-bg-sunk)] ${imageShape}`}>
          {src && !failed ? (
            <img
              src={src}
              alt={`${identity.name}, ${identity.role}`}
              width={800}
              height={900}
              decoding="async"
              fetchPriority="high"
              onError={() => setFailed(true)}
              className="aspect-[0.96/1] w-full object-cover object-[50%_16%]"
              draggable={false}
            />
          ) : (
            <div className="grid aspect-[0.96/1] w-full place-items-center bg-[var(--color-bg-sunk)] text-ink">
              <span className="font-sans text-[4rem] font-black tracking-[-0.08em]">{identity.monogram}</span>
            </div>
          )}
        </div>
        <figcaption className="flex min-h-8 items-center justify-center gap-2 pt-2 font-hand text-[1.35rem] font-semibold leading-none text-ink sm:text-[1.55rem]">
          {identity.name}
          <Heart size={17} className="mt-1 text-[var(--accent)]" strokeWidth={1.9} />
        </figcaption>
      </motion.figure>

      <svg aria-hidden viewBox="0 0 90 64" className="pointer-events-none absolute -right-1 top-0 h-[4.2rem] w-[5.9rem] text-[var(--accent)]">
        <path d="M16 42C23 31 23 20 28 8M37 43C48 28 58 20 70 14M47 54c12-6 24-7 37-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3" />
      </svg>
      <svg aria-hidden viewBox="0 0 100 55" className="pointer-events-none absolute -left-1 top-[38%] h-14 w-24 -rotate-6 text-[var(--accent)]">
        <path d="M3 42c18 5 29-4 41-19 9-11 14-17 19-13 7 5-3 16-9 12-6-4 5-13 13-9 9 4 14 9 29 1M83 11l12 3-7 10" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
      </svg>

      <motion.aside
        initial={{ opacity: 0, y: 12, x: -6 }}
        animate={{ opacity: 1, y: 0, x: 0 }}
        transition={{ duration: 0.75, ease: ease.out, delay: 0.65 }}
        className="absolute bottom-[17%] left-0 z-20 flex min-h-[3.5rem] items-center gap-2.5 rounded-xl border border-line bg-paper px-3 py-2 shadow-[0_14px_30px_-20px_color-mix(in_srgb,var(--color-ink)_45%,transparent)] sm:left-1"
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
          <Layers3 size={17} strokeWidth={2.2} />
        </span>
        <span className="leading-tight">
          <span className="block font-sans text-[1.02rem] font-extrabold tracking-tight text-ink">
            <Counter to={stat.to ?? 12} suffix={stat.suffix ?? "+"} decimals={stat.decimals ?? 0} />
          </span>
          <span className="block max-w-[8.5rem] text-[0.66rem] font-medium text-muted">{stat.label}</span>
        </span>
      </motion.aside>
    </div>
  );
}
