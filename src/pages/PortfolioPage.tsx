import { useState } from "react";
import { useContent } from "../lib/store";
import { ProjectCard } from "../components/Work";
import { Rise, Stagger, StaggerItem } from "../components/motion/prim";
import { ArrowUpRight } from "lucide-react";
import { Link } from "../lib/router";

export function PortfolioPage() {
  const { projects, finalCta } = useContent();
  const [cat, setCat] = useState("All");
  const cats = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];
  const shown = projects.filter((p) => cat === "All" || p.category === cat);

  return (
    <div className="pt-[5.5rem]">
      {/* header */}
      <section className="relative overflow-hidden border-b border-line py-14 md:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-[26rem] w-[50rem] -translate-x-1/2 rounded-[50%] bg-[var(--accent-soft)]/60 blur-3xl"
        />
        <div className="container-x relative">
          <Rise>
            <p className="eyebrow text-ink/67">Portfolio</p>
            <h1 className="display mt-3 max-w-2xl text-[clamp(2.4rem,6vw,4.2rem)] text-ink">
              Selected <span className="accent-word">projects</span>
            </h1>
            <p className="mobile-justify mt-4 max-w-xl text-[1.02rem] leading-relaxed text-muted">
              A glimpse into recent AI automations, system workflows, and web builds delivered for clients across
              industries.
            </p>
          </Rise>

          <Rise delay={0.08}>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-1.5 rounded-full border border-line bg-paper p-1">
                {cats.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCat(c)}
                    aria-pressed={cat === c}
                    aria-controls="portfolio-projects"
                    className={`rounded-full px-4 py-2 text-[0.8rem] font-bold transition-colors ${
                      cat === c ? "bg-inverse text-inverse-fg" : "text-ink/67 hover:text-ink"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <span aria-live="polite" aria-atomic="true" className="font-sans tabular-nums text-[0.8125rem] uppercase tracking-[0.14em] text-ink/65">
                {shown.length} {shown.length === 1 ? "project" : "projects"}
              </span>
            </div>
          </Rise>
        </div>
      </section>

      {/* grid */}
      <section id="portfolio-projects" aria-labelledby="portfolio-projects-heading" className="py-12 md:py-16">
        <h2 id="portfolio-projects-heading" className="sr-only">Project case studies</h2>
        <Stagger className="container-x grid gap-5 sm:grid-cols-2 lg:grid-cols-3" each={0.06}>
          {shown.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} />
          ))}
        </Stagger>
      </section>

      {/* cta */}
      <section className="pb-20">
        <div className="container-x">
          <div className="flex flex-col items-center justify-between gap-4 rounded-[1.75rem] border border-line bg-paper px-6 py-8 text-center sm:flex-row sm:text-left">
            <div>
              <h2 className="display text-[1.5rem] text-ink">Want a system like one of these?</h2>
              <p className="mt-1 text-[0.9rem] text-muted">Tell me what is slowing your team down.</p>
            </div>
            <Link
              to="/contact"
              className="group inline-flex items-center gap-2 rounded-full bg-[var(--accent-fill)] px-5 py-3 text-[0.9rem] font-bold text-white transition-transform hover:-translate-y-0.5"
            >
              {finalCta.primary}
              <ArrowUpRight size={15} strokeWidth={2.8} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
