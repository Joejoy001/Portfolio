import { useMemo, useState } from "react";
import { useContent } from "../lib/store";
import { Chip, Reveal, SectionHeading } from "./ui";
import { ArrowUpRight, ImageIcon, Sparkles } from "lucide-react";
import { Link } from "../lib/router";
import type { Project } from "../lib/types";
import { useImage } from "../lib/useImage";

/** Workflow-style illustration used until a real screenshot is uploaded. */
export function WorkflowArt({ seed = 0, label = "workflow" }: { seed?: number; label?: string }) {
  const nodes = useMemo(() => {
    const rand = (i: number) => {
      const x = Math.sin((seed + 1) * 97.3 + i * 41.7) * 10000;
      return x - Math.floor(x);
    };
    return Array.from({ length: 11 }).map((_, i) => ({
      x: 6 + rand(i) * 84,
      y: 8 + rand(i + 50) * 78,
      r: 4 + (i % 2),
    }));
  }, [seed]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(120%_100%_at_20%_0%,#1d2128,#0f1115)]">
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,.16) 1px, transparent 0)",
          backgroundSize: "18px 18px",
        }}
      />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <polyline
          points={nodes
            .slice(0, 8)
            .map((n) => `${n.x},${n.y}`)
            .join(" ")}
          fill="none"
          stroke="#f4570d"
          strokeOpacity="0.5"
          strokeWidth="0.5"
          strokeDasharray="2 2"
        />
        {nodes.map((n, i) => (
          <circle
            key={i}
            cx={n.x}
            cy={n.y}
            r={n.r / 3.2}
            fill={i % 4 === 0 ? "#f4570d" : "rgba(255,255,255,.55)"}
          />
        ))}
      </svg>
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(15,17,21,.85),transparent_55%)]" />
      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[0.56rem] font-bold uppercase tracking-[0.14em] text-white/70 backdrop-blur">
        <Sparkles size={9} className="text-[var(--accent)]" />
        {label}
      </div>
    </div>
  );
}

export function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  const src = useImage(project.image);
  return (
    <Reveal delay={Math.min(index * 60, 240)} as="article" className="h-full">
      <Link
        to={`/portfolio/${project.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-line bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-ink/20 hover:shadow-[0_40px_70px_-50px_rgba(17,19,23,.75)]"
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          {src ? (
            <img
              src={src}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <WorkflowArt seed={index + 3} label={project.category} />
          )}
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[0.62rem] font-extrabold uppercase tracking-[0.1em] text-ink backdrop-blur">
            {project.category}
          </span>
          <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
            <ArrowUpRight size={15} strokeWidth={2.8} />
          </span>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <h3 className="display text-[1.1rem] leading-snug text-ink transition-colors group-hover:text-[var(--accent)]">
            {project.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-[0.84rem] leading-relaxed text-muted">{project.problem}</p>
          <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
            {project.tools.slice(0, 4).map((t) => (
              <Chip key={t}>{t}</Chip>
            ))}
            {project.tools.length > 4 && <Chip>+{project.tools.length - 4}</Chip>}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5">
            <p className="text-[0.74rem] font-bold text-ink/60">
              <span className="accent-text">Result · </span>
              {project.result}
            </p>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

export function WorkSection() {
  const { work, projects } = useContent();
  const [cat, setCat] = useState("All");
  const cats = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];
  const shown = projects.filter((p) => cat === "All" || p.category === cat);
  const visible = cat === "All" ? shown.slice(0, 3) : shown;

  return (
    <section id="work" className="scroll-mt-28 bg-cream-deep/50 py-20 md:py-28">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow={work.eyebrow}
            title={work.heading}
            intro={work.intro}
            actions={
              <div className="flex flex-wrap gap-1.5 rounded-full border border-line bg-white p-1">
                {cats.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCat(c)}
                    className={`rounded-full px-4 py-2 text-[0.78rem] font-bold transition-colors ${
                      cat === c ? "bg-ink text-cream" : "text-ink/55 hover:text-ink"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            }
          />
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} />
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[0.86rem] font-bold text-cream transition-transform hover:-translate-y-0.5"
          >
            View all projects
            <ArrowUpRight size={15} strokeWidth={2.8} />
          </Link>
        </div>
      </div>
    </section>
  );
}
