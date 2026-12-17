import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronRight } from "lucide-react";
import { useContent } from "../lib/store";
import { Link } from "../lib/router";
import { Rise } from "../components/motion/prim";
import { serviceLandings, type ServiceLanding } from "../lib/servicePages";

export function ServicesHubPage() {
  return (
    <div className="pt-[5.5rem]">
      <section className="py-12 md:py-16">
        <div className="container-x">
          <Rise>
            <p className="eyebrow text-muted">Choose a starting point</p>
            <h1 className="display mt-2 text-[clamp(1.7rem,3.5vw,2.5rem)] text-ink">Services built around real workflows.</h1>
          </Rise>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {serviceLandings.map((service, index) => (
              <Rise key={service.slug} delay={index * 0.04}>
                <Link
                  to={`/services/${service.slug}`}
                  className="group flex h-full min-h-[15rem] flex-col rounded-[1.5rem] border border-line bg-paper p-6 transition-all hover:-translate-y-1 hover:border-ink/25 hover:shadow-[0_30px_70px_-55px_rgba(16,19,26,.65)]"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream-deep text-ink/75 transition-colors group-hover:bg-[var(--accent-soft)] group-hover:text-[var(--accent)]">
                    <Check size={19} strokeWidth={2.8} />
                  </span>
                  <h2 className="display mt-5 text-[1.22rem] leading-snug text-ink">{service.title}</h2>
                  <p className="mt-2 flex-1 text-[0.9rem] leading-relaxed text-muted">{service.short}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[0.84rem] font-bold text-[var(--accent)]">
                    Explore this service <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Rise>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-cream-deep/45 py-12 md:py-16">
        <div className="container-x grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-start">
          <Rise>
            <p className="eyebrow text-muted">How projects start</p>
            <h2 className="display mt-2 text-[clamp(1.7rem,3.5vw,2.4rem)] text-ink">Start with one process.</h2>
          </Rise>
          <Rise delay={0.06}>
            <p className="max-w-2xl text-[0.98rem] leading-relaxed text-muted">
              We identify the friction, agree what a good result looks like, then choose the simplest approach that fits. Work can be scoped and delivered remotely, with clear reviews and handover along the way.
            </p>
            <Link to="/about" className="mt-5 inline-flex items-center gap-2 text-[0.88rem] font-bold text-ink transition-colors hover:text-[var(--accent)]">
              How I work <ArrowRight size={15} />
            </Link>
          </Rise>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-x">
          <div className="rounded-[1.75rem] bg-inverse px-6 py-10 text-center text-inverse-fg sm:px-10 sm:py-12">
            <p className="eyebrow text-inverse-fg/65">Remote projects welcome</p>
            <h2 className="display mx-auto mt-3 max-w-2xl text-[clamp(1.8rem,4vw,2.8rem)] text-inverse-fg">
              Not sure which service fits? Tell me what is slowing you down.
            </h2>
            <Link to="/contact" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--accent-fill)] px-5 py-3 text-[0.9rem] font-bold text-white">
              Start a conversation <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ServiceLandingPage({ service }: { service: ServiceLanding }) {
  const { projects, identity } = useContent();
  const related = service.relatedProjects
    .map((slug) => projects.find((project) => project.slug === slug))
    .filter((project): project is NonNullable<typeof project> => Boolean(project));

  return (
    <article className="pt-[5.5rem]">
      <header className="relative overflow-hidden border-b border-line bg-cream-deep/35">
        <div className="container-x py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-2 text-[0.8125rem] font-semibold text-muted">
            <Link to="/" className="transition-colors hover:text-ink">Home</Link>
            <ChevronRight size={13} aria-hidden />
            <Link to="/services" className="transition-colors hover:text-ink">Services</Link>
            <ChevronRight size={13} aria-hidden />
            <span aria-current="page" className="text-ink">{service.title}</span>
          </nav>

          <Rise>
            <p className="eyebrow text-ink/67">{service.kicker} · {identity.location} · Remote worldwide</p>
            <h1 className="display mt-3 max-w-4xl text-[clamp(2.2rem,5.4vw,4rem)] text-ink">{service.heading}</h1>
            <p className="mt-5 max-w-3xl text-[1.02rem] leading-relaxed text-muted">{service.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/contact" className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-fill)] px-5 py-3 text-[0.9rem] font-bold text-white transition-transform hover:-translate-y-0.5">
                Discuss this service <ArrowUpRight size={15} />
              </Link>
              <Link to="/portfolio" className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-5 py-3 text-[0.9rem] font-bold text-ink transition-colors hover:border-ink/30">
                View project examples <ArrowRight size={15} />
              </Link>
            </div>
          </Rise>
        </div>
      </header>

      <section className="py-12 md:py-16">
        <div className="container-x grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
          <Rise>
            <p className="eyebrow text-muted">A good fit if</p>
            <h2 className="display mt-2 text-[clamp(1.65rem,3vw,2.25rem)] text-ink">The process is getting in the way.</h2>
            <ul className="mt-6 grid gap-3">
              {service.bestFor.map((item) => (
                <li key={item} className="flex gap-3 rounded-xl border border-line bg-paper p-4 text-[0.9rem] leading-relaxed text-ink/80">
                  <Check size={16} className="mt-0.5 shrink-0 text-[var(--accent)]" strokeWidth={3} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Rise>

          <Rise delay={0.06}>
            <p className="eyebrow text-muted">What the work can include</p>
            <h2 className="display mt-2 text-[clamp(1.65rem,3vw,2.25rem)] text-ink">A practical system, not a black box.</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {service.deliverables.map((item, index) => (
                <article key={item.title} className="rounded-[1.2rem] border border-line bg-paper p-5">
                  <span className="font-sans text-[0.78rem] font-bold text-[var(--accent)]">0{index + 1}</span>
                  <h3 className="display mt-3 text-[1.05rem] leading-snug text-ink">{item.title}</h3>
                  <p className="mt-2 text-[0.86rem] leading-relaxed text-muted">{item.description}</p>
                </article>
              ))}
            </div>
          </Rise>
        </div>
      </section>

      <section className="border-y border-line bg-cream-deep/45 py-12 md:py-16">
        <div className="container-x">
          <Rise>
            <p className="eyebrow text-muted">The process</p>
            <h2 className="display mt-2 max-w-2xl text-[clamp(1.7rem,3.5vw,2.5rem)] text-ink">A clear route from question to handover.</h2>
          </Rise>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {service.approach.map((step, index) => (
              <Rise key={step.title} delay={index * 0.05}>
                <li className="h-full rounded-[1.3rem] border border-line bg-paper p-5">
                  <span className="font-sans text-[0.78rem] font-bold tracking-wide text-[var(--accent)]">STEP 0{index + 1}</span>
                  <h3 className="display mt-3 text-[1.12rem] text-ink">{step.title}</h3>
                  <p className="mt-2 text-[0.88rem] leading-relaxed text-muted">{step.description}</p>
                </li>
              </Rise>
            ))}
          </ol>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-12 md:py-16">
          <div className="container-x">
            <Rise>
              <p className="eyebrow text-muted">Related work</p>
              <h2 className="display mt-2 text-[clamp(1.7rem,3.5vw,2.5rem)] text-ink">See how it works in practice.</h2>
            </Rise>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {related.map((project) => (
                <Link key={project.slug} to={`/portfolio/${project.slug}`} className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-paper p-5 transition-colors hover:border-ink/25">
                  <span>
                    <span className="eyebrow text-muted">{project.category}</span>
                    <span className="display mt-1 block text-[1.1rem] text-ink">{project.title}</span>
                    <span className="mt-1 block text-[0.84rem] leading-relaxed text-muted">{project.result}</span>
                  </span>
                  <ArrowRight size={18} className="shrink-0 text-[var(--accent)] transition-transform group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-line py-12 md:py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[0.72fr_1.28fr]">
          <Rise>
            <p className="eyebrow text-muted">Questions</p>
            <h2 className="display mt-2 text-[clamp(1.7rem,3.5vw,2.5rem)] text-ink">A few things to know before we start.</h2>
          </Rise>
          <div className="grid gap-3">
            {service.faqs.map((faq) => (
              <details key={faq.question} className="group rounded-2xl border border-line bg-paper p-5 open:border-ink/25">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[0.98rem] font-bold text-ink">
                  {faq.question}
                  <ArrowRight size={16} className="shrink-0 text-[var(--accent)] transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-3 max-w-3xl text-[0.9rem] leading-relaxed text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-14 md:pb-20">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[1.75rem] bg-inverse px-6 py-10 text-inverse-fg sm:px-10">
            <div aria-hidden className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-[var(--accent)]/25 blur-3xl" />
            <div className="relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
              <div>
                <p className="eyebrow text-inverse-fg/65">Nigeria-based · Remote worldwide</p>
                <h2 className="display mt-2 max-w-2xl text-[clamp(1.65rem,3.5vw,2.5rem)] text-inverse-fg">Want to see if this fits your workflow?</h2>
                <p className="mt-2 text-[0.9rem] text-inverse-fg/70">Share what is happening today and what you want to improve.</p>
              </div>
              <Link to="/contact" className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--accent-fill)] px-5 py-3 text-[0.9rem] font-bold text-white">
                Contact Ayomide <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
          <Link to="/services" className="mt-6 inline-flex items-center gap-2 text-[0.88rem] font-bold text-ink/65 transition-colors hover:text-[var(--accent)]">
            <ArrowLeft size={14} /> Back to all services
          </Link>
        </div>
      </section>
    </article>
  );
}

