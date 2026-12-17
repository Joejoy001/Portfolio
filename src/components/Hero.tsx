import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Portrait } from "./Portrait";
import { useContent } from "../lib/store";
import { Link } from "../lib/router";
import { ArrowUpRight, Quote, Star } from "lucide-react";
import { Counter } from "./motion/prim";
import { BrandMark, type BrandKey } from "./BrandMark";
import { ease } from "../lib/motion";
import { useCanHover } from "../lib/useCanHover";
import { useRef } from "react";

/**
 * Home hero.
 *
 * Composition follows the approved art: a centred stack — availability pill,
 * "Hi, I'm" then the name in a large italic serif with a hand-drawn rule under
 * it, the role title, and then the portrait between two side cards. The location
 * line stays off the title stack. The signature rule, ring doodles, and dotted
 * availability row are the project's one repeating idea, so they live here
 * rather than being scattered site-wide.
 *
 * Mobile order is deliberate: pill, headline, portrait, then the two cards.
 * The art puts the quote on the left, but on a phone that would push the face
 * below the fold, so the portrait comes second and the cards follow.
 */
export function Hero() {
  const c = useContent();
  const { hero, identity, stats } = c;
  const reduced = useReducedMotion();
  const canHover = useCanHover();

  /* the two side cards drift slower than the portrait, so the hero has depth */
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const cardLift = useSpring(useTransform(heroProgress, [0, 1], [0, -46]), {
    stiffness: 80,
    damping: 24,
    mass: 0.5,
  });
  const headline = stats[0] ?? { value: "12+", label: "Automations Shipped", to: 12, suffix: "+" };

  const lead = hero.titleLead.trim();
  const name = hero.titleName.trim();
  const tail = hero.titleTail.trim();

  return (
    <section
      ref={heroRef}
      style={{ "--h": 1 } as React.CSSProperties}
      className="shell relative overflow-hidden pt-[5.25rem] sm:pt-24"
    >
      {/* The faint measurement grid stays: it draws 1px lines under a mask,
          not a colour wash, and it is the "systems" half of the idea. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, color-mix(in srgb, var(--color-ink) 5%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-ink) 5%, transparent) 1px, transparent 1px)",
            backgroundSize: "76px 76px",
            maskImage: "radial-gradient(66% 52% at 50% 30%, black, transparent 78%)",
            WebkitMaskImage: "radial-gradient(66% 52% at 50% 30%, black, transparent 78%)",
          }}
        />
      </div>

      <div className="container-x">
        {/* availability pill */}
        <motion.div
          className="flex justify-center"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: ease.out }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3.5 py-1.5 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            <span className="text-[0.78rem] font-semibold tracking-tight text-ink">{hero.kicker}</span>
          </span>
        </motion.div>

        {/* headline */}
        <div className="mt-5 text-center sm:mt-7">
          <h1 className="m-0">
            <motion.span
              className="display block text-[clamp(1.9rem,5vw,2.9rem)] leading-none text-ink"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: ease.out, delay: 0.08 }}
            >
              {lead}
            </motion.span>

            <motion.span
              className="relative mx-auto mt-1 inline-block max-w-full"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: ease.out, delay: 0.2 }}
            >
              <span className="accent-word block text-[clamp(2.6rem,9.2vw,5.6rem)] leading-[0.98]">
                {name}
              </span>
              {/* the hand-drawn rule — the site's one signature mark */}
              <motion.svg
                viewBox="0 0 300 12"
                preserveAspectRatio="none"
                aria-hidden
                className="absolute -bottom-1 left-0 h-[7px] w-full text-[var(--accent)]/55"
                initial={{ clipPath: "inset(0 100% 0 0)" }}
                animate={{ clipPath: "inset(0 0% 0 0)" }}
                transition={{ duration: 1.2, ease: ease.out, delay: 0.9 }}
              >
                <path
                  d="M2 8C56 3 120 1.5 178 4c34 1.5 76 2.5 120 1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </motion.svg>
            </motion.span>
          </h1>
          <motion.p
            className="mt-5 font-mono text-[0.78rem] tracking-[0.02em] text-ink/62"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: ease.out, delay: 0.7 }}
          >
            {identity.role} <span className="mx-1.5 text-ink/60">/</span> {identity.role2}
          </motion.p>
        </div>

        {/*
          COMPOSITION
          phone  : portrait, then quote, then proof — the face lands first
          tablet+: portrait centred with quote left / proof right
        */}
        <div className="mt-7 grid grid-cols-1 items-center gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,17rem)_minmax(0,1fr)] sm:gap-3 lg:mt-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)_minmax(0,1fr)]">
          {/* quote card */}
          <motion.div
            style={reduced ? undefined : { y: cardLift }}
            className="order-2 sm:order-1 sm:self-center"
            initial={{ opacity: 0, x: -18, rotate: -2.4 }}
            animate={{ opacity: 1, x: 0, rotate: -1.4 }}
            transition={{ duration: 1, ease: ease.out, delay: 0.6 }}
          >
            <motion.figure
              whileHover={reduced || !canHover ? undefined : { rotate: 0, y: -3 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              className="relative mx-auto w-full max-w-[21rem] rounded-2xl border border-line bg-paper p-4 shadow-[0_24px_50px_-42px_rgba(16,19,26,.85)] sm:p-5"
            >
              <Quote size={18} className="accent-text" strokeWidth={2.8} />
              <blockquote className="mt-2.5 text-[0.8rem] font-medium leading-relaxed text-ink/85">
                {hero.quote}
              </blockquote>
              <figcaption className="mt-3 flex items-center gap-2 border-t border-line pt-2.5">
                <span className="font-mono text-[0.75rem] font-medium uppercase tracking-[0.14em] text-ink/65">
                  {identity.name}
                </span>
                <span className="h-px flex-1 bg-line" />
                <span className="h-1.5 w-1.5 rounded-full bg-mint" />
              </figcaption>
            </motion.figure>
          </motion.div>

          {/* portrait + doodles */}
          <div className="order-1 sm:order-2">
            <Portrait content={c} />
          </div>

          {/* proof card */}
          <motion.div
            style={reduced ? undefined : { y: cardLift }}
            className="order-3 sm:self-center"
            initial={{ opacity: 0, x: 18, rotate: 0 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            transition={{ duration: 1, ease: ease.out, delay: 0.8 }}
          >
            <motion.div
              whileHover={reduced || !canHover ? undefined : { y: -3 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              className="relative mx-auto w-full max-w-[21rem] rounded-2xl border border-line bg-paper p-5 text-left shadow-[0_24px_50px_-42px_rgba(16,19,26,.85)] sm:ml-auto sm:p-6"
            >
              <div className="flex gap-1.5 text-[var(--accent)]" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.9 + i * 0.05, type: "spring", stiffness: 380, damping: 20 }}
                    aria-hidden="true"
                  >
                    <Star size={14} fill="currentColor" strokeWidth={0} />
                  </motion.span>
                ))}
              </div>
              <p className="display mt-3 text-[2.65rem] leading-none text-ink">
                <Counter to={headline.to ?? 12} suffix={headline.suffix ?? "+"} decimals={headline.decimals ?? 0} />
              </p>
              <p className="mt-1.5 font-sans text-[0.9rem] font-bold text-ink/85">
                {headline.label}
              </p>
              <p className="mt-4 border-t border-line pt-3 font-sans text-[0.9rem] font-medium leading-relaxed text-ink/80">
                {hero.subhead}
              </p>
            </motion.div>
          </motion.div>
        </div>

        {/* CTAs */}
        <motion.div
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: ease.out, delay: 1.1 }}
        >
          <Link
            to="/portfolio"
            className="mobile-cta group inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[var(--accent-fill)] px-6 py-3 text-[0.9rem] font-bold text-white shadow-[0_16px_34px_-22px_var(--accent)] transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[var(--accent-deep)] active:scale-[0.98]"
          >
            {hero.ctaPrimary}
            <ArrowUpRight size={15} strokeWidth={2.8} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <Link
            to="/about"
            className="mobile-cta inline-flex min-h-[46px] items-center gap-2 rounded-full border border-line bg-paper px-6 py-3 text-[0.9rem] font-bold text-ink transition-[transform,background-color,border-color] hover:-translate-y-0.5 hover:border-ink/30 active:scale-[0.98]"
          >
            {hero.ctaSecondary}
          </Link>
        </motion.div>

        {/* social row */}
        <motion.div
          className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 max-sm:flex-col max-sm:gap-y-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, ease: ease.out, delay: 1.3 }}
        >
          <span className="font-mono text-[0.75rem] uppercase tracking-[0.14em] text-ink/65 max-sm:hidden">Find me on</span>
          <div className="mobile-link-grid flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 sm:contents">
          {c.contact.links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith("http") ? "_blank" : undefined}
              rel={l.href.startsWith("http") ? "noreferrer noopener" : undefined}
              title={l.kind === "email" ? identity.email : l.label}
              className="group inline-flex min-h-[32px] min-w-0 items-center gap-1.5 text-[0.78rem] font-semibold text-ink/62 transition-colors hover:text-ink"
            >
              <span className="text-ink/60 transition-colors group-hover:text-[var(--accent)]">
                <BrandMark brand={l.kind as BrandKey} size={13} />
              </span>
              <span className="relative truncate">
                {l.kind === "email" ? identity.email : l.label}
                <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-inverse transition-[width] duration-300 group-hover:w-full" />
              </span>
            </a>
          ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
