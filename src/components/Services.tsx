import { useState } from "react";
import { useContent } from "../lib/store";
import { Icon, Reveal, SectionHeading, Eyebrow } from "./ui";
import { ArrowRight, Check, Target, Clock } from "lucide-react";
import { Link } from "../lib/router";

export function Services() {
  const { services, deliverables } = useContent();
  const [active, setActive] = useState(0);
  const current = services.items[active];

  return (
    <section id="services" className="relative scroll-mt-28 py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading eyebrow={services.eyebrow} title={services.heading} intro={services.intro} />
        </Reveal>

        {/* interactive list + detail */}
        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="grid gap-3">
            {services.items.map((s, i) => {
              const on = i === active;
              return (
                <Reveal key={s.n} delay={i * 70}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-expanded={on}
                    className={`group w-full rounded-[1.4rem] border p-5 text-left transition-all duration-300 ${
                      on
                        ? "border-ink bg-ink text-cream shadow-[0_28px_60px_-40px_rgba(17,19,23,.85)]"
                        : "border-line bg-white hover:border-ink/25"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-colors ${
                          on ? "bg-[var(--accent)] text-white" : "bg-cream-deep text-ink/70 group-hover:bg-[var(--accent-soft)]"
                        }`}
                      >
                        <Icon name={s.icon} size={20} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono text-[0.64rem] font-bold tracking-[0.16em] ${
                              on ? "text-[var(--accent-2)]" : "text-ink/35"
                            }`}
                          >
                            {s.n}
                          </span>
                          <span
                            className={`h-px flex-1 ${on ? "bg-cream/15" : "bg-line"}`}
                            aria-hidden
                          />
                        </div>
                        <h3 className={`mt-1.5 display text-[1.22rem] leading-tight ${on ? "text-cream" : "text-ink"}`}>
                          {s.title}
                        </h3>
                        <p
                          className={`mt-2 text-[0.9rem] leading-relaxed ${
                            on ? "text-cream/65" : "text-muted"
                          }`}
                        >
                          {s.desc}
                        </p>
                        <div
                          className={`grid overflow-hidden transition-all duration-300 ${
                            on ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <div className="min-h-0">
                            <div className="grid gap-3 border-t border-cream/12 pt-4 sm:grid-cols-2">
                              <div>
                                <p className="eyebrow flex items-center gap-1.5 text-[0.58rem] text-cream/40">
                                  <Target size={11} /> Who it's for
                                </p>
                                <p className="mt-1 text-[0.82rem] font-semibold leading-snug text-cream/85">{s.who}</p>
                              </div>
                              <div>
                                <p className="eyebrow flex items-center gap-1.5 text-[0.58rem] text-cream/40">
                                  <Clock size={11} /> Scope
                                </p>
                                <p className="mt-1 text-[0.82rem] font-semibold leading-snug text-cream/85">{s.scope}</p>
                              </div>
                            </div>
                            <Link
                              to="/contact"
                              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-[0.78rem] font-extrabold text-white"
                            >
                              Start this project
                              <ArrowRight size={13} strokeWidth={3} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>

          {/* detail panel */}
          <Reveal delay={120}>
            <div className="sticky top-28 overflow-hidden rounded-[1.75rem] border border-line bg-white">
              <div className="relative overflow-hidden bg-ink p-7 text-cream">
                <div
                  aria-hidden
                  className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[var(--accent)]/25 blur-2xl"
                />
                <Eyebrow className="[&_.eyebrow]:text-cream/45">{`Service ${current.n}`}</Eyebrow>
                <h3 className="display mt-3 text-[1.7rem] text-cream">{current.title}</h3>
                <p className="mt-3 text-[0.92rem] leading-relaxed text-cream/70">{current.desc}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {["Audit", "Build", "Test", "Handover"].map((step, i) => (
                    <span
                      key={step}
                      className="flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5 text-[0.72rem] font-bold text-cream/80"
                    >
                      <span className="grid h-4 w-4 place-items-center rounded-full bg-[var(--accent)] text-[0.55rem] font-black text-white">
                        {i + 1}
                      </span>
                      {step}
                    </span>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 p-7 sm:grid-cols-2">
                <div>
                  <p className="eyebrow text-[0.6rem] text-ink/40">Who it's for</p>
                  <p className="mt-1.5 text-[0.9rem] font-semibold leading-relaxed text-ink">{current.who}</p>
                </div>
                <div>
                  <p className="eyebrow text-[0.6rem] text-ink/40">Scope</p>
                  <p className="mt-1.5 text-[0.9rem] font-semibold leading-relaxed text-ink">{current.scope}</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* deliverables */}
        <div className="mt-20">
          <Reveal>
            <SectionHeading eyebrow={deliverables.eyebrow} title={deliverables.heading} />
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {deliverables.items.map((d, i) => (
              <Reveal key={d.title} delay={i * 55}>
                <article className="card group h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_30px_60px_-45px_rgba(17,19,23,.6)]">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream-deep text-ink/75 transition-colors group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)]">
                      <Icon name={d.icon} size={20} />
                    </span>
                    <Check size={16} className="text-ink/15 transition-colors group-hover:text-[var(--accent)]" strokeWidth={3} />
                  </div>
                  <h3 className="display mt-5 text-[1.06rem] leading-snug text-ink">{d.title}</h3>
                  <p className="mt-2 text-[0.88rem] leading-relaxed text-muted">{d.desc}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
