import { useContent } from "../lib/store";
import { Link, useLocation } from "../lib/router";
import { WorkflowArt } from "../components/Work";
import { Chip } from "../components/ui";
import { Rise } from "../components/motion/prim";
import { ArrowLeft, ArrowUpRight, ArrowRight, Sparkles, Target, Wrench, TrendingUp, Check } from "lucide-react";
import { useEffect } from "react";
import type { Project } from "../lib/types";
import { useImage } from "../lib/useImage";

function Block({
  icon,
  kicker,
  title,
  children,
  delay = 0,
}: {
  icon: React.ReactNode;
  kicker: string;
  title: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <Rise delay={delay}>
      <section className="grid gap-5 border-t border-line py-9 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10">
        <div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            {icon}
          </span>
          <p className="eyebrow mt-3 text-ink/65">{kicker}</p>
          <h2 className="display mt-1 text-[1.15rem] text-ink">{title}</h2>
        </div>
        <div className="mobile-justify text-[0.98rem] leading-relaxed text-ink/75">{children}</div>
      </section>
    </Rise>
  );
}

export function ProjectPage({ slug }: { slug: string }) {
  const { projects, work } = useContent();
  const project = projects.find((p) => p.slug === slug) as Project | undefined;
  const { navigate } = useLocation();
  const heroSrc = useImage(project?.image ?? "");

  useEffect(() => {
    if (!project) navigate("/portfolio");
  }, [project, navigate]);

  if (!project) return null;

  const index = projects.findIndex((p) => p.id === project.id);
  const next = projects[(index + 1) % projects.length];

  return (
    <article className="pt-[5.5rem]">
      {/* hero */}
      <header className="border-b border-line bg-cream-deep/40">
        <div className="container-x py-10 md:py-14">
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-1.5 text-[0.8rem] font-bold text-ink/62 transition-colors hover:text-ink"
          >
            <ArrowLeft size={14} strokeWidth={2.8} />
            All Projects
          </Link>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-center">
            <Rise>
              <Chip tone="accent">{project.category}</Chip>
              <h1 className="display mt-4 max-w-2xl text-[clamp(1.9rem,4.4vw,3.2rem)] text-ink">
                Case Study: <span className="accent-word">{project.title}</span>
              </h1>
              <p className="mobile-justify mt-5 max-w-xl text-[1rem] leading-relaxed text-ink/62">{project.problem}</p>

              <div className="mt-7 grid max-w-lg gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-paper p-4">
                  <p className="eyebrow text-[0.8125rem] text-ink/65">Category</p>
                  <p className="mt-1.5 text-[0.82rem] font-semibold leading-snug text-ink/80">
                    {project.category}, {project.tools.length} tools
                  </p>
                </div>
                <div className="rounded-2xl bg-inverse p-4 text-inverse-fg">
                  <p className="eyebrow text-[0.8125rem] text-inverse-fg/65">The result</p>
                  <p className="mt-1.5 text-[0.82rem] font-semibold leading-snug">{project.result}</p>
                </div>
              </div>
            </Rise>

            <Rise delay={0.08}>
              <div className="overflow-hidden rounded-[1.5rem] border border-line bg-inverse shadow-[0_40px_80px_-50px_rgba(16,19,26,.9)]">
                <div className="aspect-[16/11]">
                  {heroSrc ? (
                    <img src={heroSrc} alt={project.title} width={1200} height={800} loading="eager" decoding="async" className="h-full w-full object-cover" />
                  ) : (
                    <WorkflowArt seed={index + 5} label={project.category} />
                  )}
                </div>
              </div>
            </Rise>
          </div>
        </div>
      </header>

      {/* body */}
      <div className="container-x max-w-5xl">
        <Block icon={<Wrench size={17} />} kicker="Tools used" title="Stack">
          <div className="flex flex-wrap gap-1.5">
            {project.toolsFull.map((t) => (
              <Chip key={t} tone="outline">
                {t}
              </Chip>
            ))}
          </div>
        </Block>

        <Block icon={<Sparkles size={17} />} kicker="Overview" title="What it does" delay={0.04}>
          <p>{project.overview}</p>
        </Block>

        <Block icon={<Target size={17} />} kicker="The problem" title="Where it started" delay={0.06}>
          <p>{project.problem}</p>
        </Block>

        <Block icon={<ArrowRight size={17} />} kicker="The solution" title="How it works" delay={0.08}>
          <p>{project.solution}</p>
        </Block>

        <Block icon={<TrendingUp size={17} />} kicker="Outcome & impact" title="What changed" delay={0.1}>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {project.impact.map((it) => (
              <li key={it} className="flex gap-2.5 rounded-xl bg-paper/60 p-3 ring-1 ring-line">
                <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[var(--accent-fill)] text-white">
                  <Check size={10} strokeWidth={4} />
                </span>
                <span className="text-[0.88rem] leading-snug text-ink/80">{it}</span>
              </li>
            ))}
          </ul>
        </Block>
      </div>

      {/* cta + next */}
      <section className="py-14">
        <div className="container-x max-w-5xl">
          <div className="relative overflow-hidden rounded-[1.75rem] bg-inverse px-6 py-10 text-inverse-fg sm:px-10">
            <div aria-hidden className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[var(--accent)]/30 blur-3xl" />
            <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="display text-[1.6rem] text-inverse-fg">Want a system like this for your business?</h2>
                <p className="mt-1 text-[0.9rem] text-inverse-fg/60">Let's scope it in a 30-minute call.</p>
              </div>
              <Link
                to="/contact"
                className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--accent-fill)] px-5 py-3 text-[0.9rem] font-bold text-white transition-transform hover:-translate-y-0.5"
              >
                Let's talk
                <ArrowUpRight size={15} strokeWidth={2.8} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          <Link
            to={`/portfolio/${next.slug}`}
            className="group mt-6 flex items-center justify-between gap-4 rounded-2xl border border-line bg-paper p-5 transition-colors hover:border-ink/25"
          >
            <div>
              <p className="eyebrow text-ink/62">Next project</p>
              <p className="display mt-1 text-[1.1rem] text-ink">{next.title}</p>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream-deep text-ink transition-transform group-hover:translate-x-1">
              <ArrowRight size={18} strokeWidth={2.6} />
            </span>
          </Link>

          <p className="mt-6 text-center text-[0.8125rem] text-muted">{work.intro}</p>
        </div>
      </section>
    </article>
  );
}
