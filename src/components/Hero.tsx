import { Portrait } from "./Portrait";
import { useContent } from "../lib/store";
import { Link } from "../lib/router";
import { ArrowUpRight, Quote, Star } from "lucide-react";

/**
 * Home hero — the centre of attention.
 * Composition follows the reference: a dark nav pill, a "Hello" tag, a large
 * headline with an accent name, a portrait arching out of the middle with a
 * CTA strip on it, a quote card on the left and a proof card on the right.
 */
export function Hero() {
  const c = useContent();
  const { hero, identity, stats } = c;
  const headline = stats[0]?.value ?? "41+";
  const headlineLabel = stats[0]?.label ?? "Automations Shipped";

  return (
    <section className="relative overflow-hidden pb-12 pt-[5.75rem] sm:pt-24 md:pb-16">
      {/* ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[18rem] h-[36rem] w-[70rem] -translate-x-1/2 rounded-[50%] bg-[var(--accent-soft)]/75 blur-[60px]" />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(17,19,23,.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,19,23,.045) 1px, transparent 1px)",
            backgroundSize: "76px 76px",
            maskImage: "radial-gradient(68% 52% at 50% 28%, black, transparent 78%)",
            WebkitMaskImage: "radial-gradient(68% 52% at 50% 28%, black, transparent 78%)",
          }}
        />
      </div>

      <div className="container-x">
        {/* kicker */}
        <div className="flex justify-center">
          <a
            href="#/contact"
            className="group inline-flex items-center gap-2 rounded-full border border-line bg-white/85 px-4 py-1.5 shadow-sm backdrop-blur transition-colors hover:border-[var(--accent)]/45"
          >
            <span className="relative flex h-2 w-2">
              <span className="pulse-dot absolute inset-0 rounded-full bg-[var(--accent)]" />
            </span>
            <span className="text-[0.76rem] font-extrabold tracking-tight text-ink">{hero.kicker}</span>
            <span className="wave-hand inline-block text-[0.85rem]">👋</span>
          </a>
        </div>

        {/* headline */}
        <div className="mt-6 text-center">
          <h1 className="display mx-auto max-w-[42rem] text-[clamp(2.35rem,7.2vw,5.3rem)] text-ink">
            {hero.titleTail ? (
              <>
                <span className="block">
                  {hero.titleLead ? <span>{hero.titleLead} </span> : null}
                  <span className="relative inline-block">
                    <span className="accent-word">{hero.titleName}</span>
                    <Underline />
                  </span>
                </span>
                <span className="block">{hero.titleTail}</span>
              </>
            ) : (
              <>
                {hero.titleLead ? <span className="block">{hero.titleLead}</span> : null}
                <span className="relative inline-block">
                  <span className="accent-word">{hero.titleName}</span>
                  <Underline />
                </span>
              </>
            )}
          </h1>
          <p className="eyebrow mt-5 text-ink/45">
            {identity.role} <span className="mx-1.5 text-ink/20">/</span> {identity.role2}
          </p>
        </div>

        {/* composition */}
        <div className="mt-8 grid grid-cols-1 items-center gap-5 sm:grid-cols-2 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,25.5rem)_minmax(0,1fr)] lg:gap-3">
          {/* left: mini quote card + trust line */}
          <div className="order-2 sm:order-3 lg:order-1 lg:pr-2">
            <figure className="relative mx-auto h-full max-w-[19.5rem] rounded-[1.4rem] border border-line bg-white/90 p-5 shadow-[0_28px_60px_-46px_rgba(17,19,23,.8)] backdrop-blur-sm sm:mx-0 lg:-rotate-[1.6deg]">
              <span className="absolute -left-[3px] top-6 h-9 w-[3px] rounded-full bg-[var(--accent)]" />
              <Quote size={22} className="accent-text" strokeWidth={2.6} />
              <blockquote className="mt-3 text-[0.845rem] leading-relaxed text-ink/75">{hero.quote}</blockquote>
              <figcaption className="mt-4 flex items-center gap-2 border-t border-line pt-3">
                <span className="text-[0.66rem] font-extrabold uppercase tracking-[0.12em] text-ink/45">
                  {identity.name}
                </span>
                <span className="h-px flex-1 bg-line" />
                <span className="h-1.5 w-1.5 rounded-full bg-mint" />
              </figcaption>
            </figure>
          </div>

          {/* centre: portrait */}
          <div className="order-1 sm:col-span-2 lg:order-2 lg:col-span-1">
            <Portrait content={c} />
          </div>

          {/* right: proof card */}
          <div className="order-3 sm:order-4 lg:pl-2">
            <div className="relative mx-auto h-full max-w-[17rem] rounded-[1.4rem] border border-line bg-white/90 p-5 text-right shadow-[0_28px_60px_-46px_rgba(17,19,23,.8)] backdrop-blur-sm sm:ml-auto lg:rotate-[1.6deg]">
              <div className="flex justify-end gap-1 text-[var(--accent)]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} fill="currentColor" strokeWidth={0} />
                ))}
              </div>
              <p className="display mt-2.5 text-[2.35rem] leading-none text-ink">{headline}</p>
              <p className="mt-1.5 text-[0.66rem] font-extrabold uppercase tracking-[0.14em] text-ink/45">
                {headlineLabel}
              </p>
              <p className="mt-3.5 border-t border-line pt-3.5 text-[0.8rem] leading-relaxed text-muted">
                {hero.subhead}
              </p>
            </div>
          </div>
        </div>

        {/* CTAs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/contact"
            className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[0.95rem] font-bold text-cream shadow-[0_18px_40px_-24px_rgba(17,19,23,.9)] transition-transform hover:-translate-y-0.5"
          >
            {hero.ctaPrimary}
            <ArrowUpRight
              size={16}
              strokeWidth={2.6}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--color-ink)_16%,transparent)] px-6 py-3.5 text-[0.95rem] font-bold text-ink transition-colors hover:border-ink/40 hover:bg-white/70"
          >
            {hero.ctaSecondary}
          </Link>
        </div>

        {/* social row */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <span className="eyebrow text-ink/25">Find me on</span>
          {c.contact.links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target={l.href.startsWith("http") ? "_blank" : undefined}
              rel={l.href.startsWith("http") ? "noreferrer noopener" : undefined}
              className="text-[0.78rem] font-bold text-ink/45 underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              {l.kind === "email" ? "Email" : l.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}


function Underline() {
  return (
    <svg
      viewBox="0 0 240 14"
      preserveAspectRatio="none"
      aria-hidden
      className="absolute -bottom-1 left-0 h-[9px] w-full text-[var(--accent)]/40"
    >
      <path
        d="M2 9.5C51 3.5 105 2 152 5c30 2 60 3.5 86 1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
