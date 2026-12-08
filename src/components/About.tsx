import { useContent } from "../lib/store";
import { Portrait } from "./Portrait";
import { Eyebrow, Reveal } from "./ui";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import { Link } from "../lib/router";
import { useImage } from "../lib/useImage";

export function About() {
  const c = useContent();
  const { identity, hero, stats, ticker } = c;
  const tools = Array.from(new Set(ticker));
  const heroSrc = useImage(identity.heroImage);

  return (
    <section id="about" className="relative scroll-mt-28 py-20 md:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16">
        {/* left: portrait + stat strip */}
        <Reveal>
          <div className="relative">
            <div className="relative mx-auto max-w-[24rem]">
              <div
                aria-hidden
                className="absolute -inset-3 rounded-[2.4rem] border border-line bg-white/60"
                style={{ transform: "rotate(-3deg)" }}
              />
              <div className="relative overflow-hidden rounded-[2rem] bg-cream-deep">
                {heroSrc ? (
                  <img
                    src={heroSrc}
                    alt={identity.name}
                    className="aspect-[4/5] w-full object-cover object-center"
                  />
                ) : (
                  <div className="grid aspect-[4/5] w-full place-items-center bg-[radial-gradient(120%_80%_at_50%_0%,color-mix(in_srgb,var(--accent)_18%,white),#efeade)]">
                    <Portrait content={c} className="max-w-[17rem] scale-90" />
                  </div>
                )}
              </div>
              <div className="absolute -bottom-5 left-1/2 flex w-[92%] -translate-x-1/2 items-center justify-between gap-2 rounded-2xl bg-ink px-4 py-3 text-cream shadow-[0_24px_50px_-30px_rgba(17,19,23,.9)]">
                <div>
                  <p className="eyebrow text-[0.58rem] text-cream/45">Based in</p>
                  <p className="text-[0.82rem] font-bold">{identity.location}</p>
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[0.68rem] font-bold text-cream/90">
                  <BadgeCheck size={13} className="text-[var(--accent)]" />
                  {identity.availability}
                </span>
              </div>
            </div>
          </div>
        </Reveal>

        {/* right: copy */}
        <div className="lg:pl-4">
          <Reveal delay={60}>
            <Eyebrow>About</Eyebrow>
            <h2 className="display mt-4 text-[clamp(2rem,4vw,3.1rem)] text-ink">
              Hi, I'm <span className="accent-word">{identity.name}</span>
            </h2>
            <p className="mt-5 max-w-xl text-[1.06rem] leading-relaxed text-ink/75">{hero.subhead}</p>
            <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-muted">{hero.quote}</p>
          </Reveal>

          <Reveal delay={120}>
            <div className="mt-7 flex flex-wrap gap-2">
              {tools.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-line bg-white px-3 py-1.5 font-mono text-[0.66rem] font-medium uppercase tracking-[0.12em] text-ink/60"
                >
                  {t}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={180}>
            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-7 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="display text-[1.9rem] leading-none text-ink">
                    <span className="accent-text">−</span>
                    {s.value}
                  </p>
                  <p className="mt-1.5 text-[0.72rem] font-bold leading-snug text-muted">{s.label}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[0.9rem] font-bold text-cream transition-transform hover:-translate-y-0.5"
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
          </Reveal>
        </div>
      </div>
    </section>
  );
}
