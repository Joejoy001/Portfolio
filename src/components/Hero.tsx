import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Portrait } from "./Portrait";
import { useContent } from "../lib/store";
import { Link } from "../lib/router";
import { ArrowUpRight, Quote, Star } from "lucide-react";
import { Counter } from "./motion/prim";
import { PointerGlow } from "./Chrome";
import { BrandMark, brandColor, type BrandKey } from "./BrandMark";
import { ease, rise } from "../lib/motion";
import { useCanHover } from "../lib/useCanHover";
import { useRef } from "react";

/**
 * Home hero.
 * Composition follows the reference — nav pill, availability tag, big headline
 * with the name in italic serif, portrait arching out of the middle, quote card
 * left, proof card right — but every element enters on its own beat and the
 * whole scene drifts with the pointer.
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
  const headline = stats[0] ?? { value: "32+", label: "Automations Shipped", to: 32, suffix: "+" };

  const lead = hero.titleLead.trim();
  const name = hero.titleName.trim();
  const tail = hero.titleTail.trim();

  return (
    <section ref={heroRef} style={{ "--h": 1 } as React.CSSProperties}
      className="shell relative overflow-hidden pt-[5.75rem] sm:pt-24">
      {/* drifting mesh + grid, the same five-layer idea as the motion reference */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 overflow-hidden">
        <motion.div
          className="absolute left-1/2 top-[15rem] h-[38rem] w-[72rem] -translate-x-1/2 rounded-[50%] blur-[70px]"
          style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--accent-soft) 95%, white), transparent)" }}
          animate={reduced ? undefined : { x: [-18, 18, -18], y: [0, -14, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-[6%] top-[6rem] h-[22rem] w-[22rem] rounded-full blur-[80px]"
          style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--accent) 22%, transparent), transparent)" }}
          animate={reduced ? undefined : { x: [0, -26, 0], y: [0, 20, 0] }}
          transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(17,19,23,.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,19,23,.05) 1px, transparent 1px)",
            backgroundSize: "76px 76px",
            maskImage: "radial-gradient(66% 52% at 50% 30%, black, transparent 78%)",
            WebkitMaskImage: "radial-gradient(66% 52% at 50% 30%, black, transparent 78%)",
          }}
        />
      </div>

      <PointerGlow />

      <div className="container-x">
        {/* kicker */}
        <motion.div
          className="flex justify-center"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: ease.out }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/85 px-4 py-1.5 shadow-sm backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="pulse-dot absolute inset-0 rounded-full bg-[var(--accent)]" />
            </span>
            <span className="text-[0.8125rem] font-bold tracking-tight text-ink">{hero.kicker}</span>
            <span className="wave-hand inline-block text-[0.85rem]">👋</span>
          </span>
        </motion.div>

        {/* headline — each line rises on its own beat */}
        <div className="mt-6 text-center">
          <h1 className="display display-xl mx-auto max-w-[42rem] text-[clamp(2.35rem,7.2vw,5.3rem)] text-ink">
            <motion.span
              className="block"
              initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 1.3, ease: ease.out, delay: 0.1 }}
            >
              {lead}
            </motion.span>
            <motion.span
              className="relative inline-block"
              initial={{ opacity: 0, y: 34, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.4, ease: ease.out, delay: 0.3 }}
            >
              <span className="accent-word">{name}</span>
              <motion.svg
                viewBox="0 0 240 14"
                preserveAspectRatio="none"
                aria-hidden
                className="absolute -bottom-1 left-0 h-[9px] w-full text-[var(--accent)]/45"
                initial={{ clipPath: "inset(0 100% 0 0)" }}
                animate={{ clipPath: "inset(0 0% 0 0)" }}
                transition={{ duration: 1.4, ease: ease.out, delay: 1.0 }}
              >
                <path d="M2 9.5C51 3.5 105 2 152 5c30 2 60 3.5 86 1.5" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
              </motion.svg>
            </motion.span>
            {tail ? (
              <motion.span
                className="block"
                initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 1.3, ease: ease.out, delay: 0.5 }}
              >
                {tail}
              </motion.span>
            ) : null}
          </h1>

          <motion.p
            className="eyebrow mt-5 text-ink/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.1, ease: ease.out, delay: 0.9 }}
          >
            {identity.role} <span className="mx-1.5 text-ink/35">/</span> {identity.role2}
          </motion.p>
        </div>

        {/* composition */}
        <div className="mt-8 grid grid-cols-1 items-center gap-5 sm:grid-cols-2 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24.5rem)_minmax(0,1fr)] lg:gap-3">
          {/* left: quote */}
          <motion.div
            style={reduced ? undefined : { y: cardLift }}
            className="order-2 sm:order-3 lg:order-1 lg:self-center lg:pr-2"
            initial={{ opacity: 0, x: -30, rotate: -3 }}
            animate={{ opacity: 1, x: 0, rotate: -1.6 }}
            transition={{ duration: 1.4, ease: ease.out, delay: 0.75 }}
          >
            <motion.figure
              whileHover={reduced || !canHover ? undefined : { rotate: 0, y: -4 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              className="relative mx-auto h-full max-w-[19.5rem] rounded-[1.4rem] border border-line bg-white/90 p-5 shadow-[0_28px_60px_-46px_rgba(17,19,23,.8)] backdrop-blur-sm sm:mx-0"
            >
              <span className="absolute -left-[3px] top-6 h-9 w-[3px] rounded-full bg-[var(--accent)]" />
              <Quote size={22} className="accent-text" strokeWidth={2.6} />
              <blockquote className="mt-3 text-[0.845rem] leading-relaxed text-ink/75">{hero.quote}</blockquote>
              <figcaption className="mt-4 flex items-center gap-2 border-t border-line pt-3">
                <span className="text-[0.8125rem] font-bold uppercase tracking-[0.12em] text-ink/45">{identity.name}</span>
                <span className="h-px flex-1 bg-line" />
                <span className="h-1.5 w-1.5 rounded-full bg-mint" />
              </figcaption>
            </motion.figure>
          </motion.div>

          {/* centre: portrait */}
          <div className="order-1 sm:col-span-2 lg:order-2 lg:col-span-1">
            <Portrait content={c} />
          </div>

          {/* right: proof */}
          <motion.div
            style={reduced ? undefined : { y: cardLift }}
            className="order-3 sm:order-4 lg:self-center lg:pl-2"
            initial={{ opacity: 0, x: 30, rotate: 3 }}
            animate={{ opacity: 1, x: 0, rotate: 1.6 }}
            transition={{ duration: 1.4, ease: ease.out, delay: 0.95 }}
          >
            <motion.div
              whileHover={reduced || !canHover ? undefined : { rotate: 0, y: -4 }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              className="relative mx-auto h-full max-w-[17rem] rounded-[1.4rem] border border-line bg-white/90 p-5 text-right shadow-[0_28px_60px_-46px_rgba(17,19,23,.8)] backdrop-blur-sm sm:ml-auto"
            >
              <div className="flex justify-end gap-1 text-[var(--accent)]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0.4, rotate: -30 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ delay: 1 + i * 0.07, type: "spring", stiffness: 380, damping: 18 }}
                  >
                    <Star size={14} fill="currentColor" strokeWidth={0} />
                  </motion.span>
                ))}
              </div>
              <p className="display mt-2.5 text-[2.35rem] leading-none text-ink">
                <Counter to={headline.to ?? 32} suffix={headline.suffix ?? "+"} decimals={headline.decimals ?? 0} />
              </p>
              <p className="mt-1.5 text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-ink/45">{headline.label}</p>
              <p className="mt-3.5 border-t border-line pt-3.5 text-[0.8rem] leading-relaxed text-muted">{hero.subhead}</p>
            </motion.div>
          </motion.div>
        </div>

        {/* CTAs — Portfolio + About, moved down from the portrait pills */}
        <motion.div
          className="mt-10 flex flex-wrap items-center justify-center gap-3"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: ease.out, delay: 1.25 }}
        >
          <Link
            to="/portfolio"
            className="group inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3.5 text-[0.95rem] font-bold text-white shadow-[0_18px_40px_-24px_var(--accent)] transition-all hover:-translate-y-0.5 hover:bg-[var(--accent-2)] active:scale-[0.98]"
          >
            {hero.ctaPrimary}
            <ArrowUpRight size={16} strokeWidth={2.8} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--color-ink)_16%,transparent)] bg-white/70 px-6 py-3.5 text-[0.95rem] font-bold text-ink transition-all hover:-translate-y-0.5 hover:border-ink/40 hover:bg-white active:scale-[0.98]"
          >
            {hero.ctaSecondary}
          </Link>
        </motion.div>

        {/* social row */}
        <motion.div
          className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.1, ease: ease.out, delay: 1.5 }}
        >
          <span className="eyebrow text-ink/45">Find me on</span>
          {c.contact.links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith("http") ? "_blank" : undefined}
              rel={l.href.startsWith("http") ? "noreferrer noopener" : undefined}
              title={l.kind === "email" ? identity.email : l.label}
              className="group inline-flex items-center gap-1.5 text-[0.8125rem] font-bold text-ink/45 transition-colors hover:text-ink"
            >
              <span className="text-ink/30 transition-colors group-hover:text-[var(--brand)]"
                style={{ ["--brand" as string]: brandColor(l.kind as BrandKey) }}
              >
                <BrandMark brand={l.kind as BrandKey} size={13} />
              </span>
              <span className="relative">
                {l.kind === "email" ? identity.email : l.label}
                <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-ink transition-all duration-300 group-hover:w-full" />
              </span>
            </a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
