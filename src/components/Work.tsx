import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useContent } from "../lib/store";
import { Chip, SectionHeading } from "./ui";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { Link } from "../lib/router";
import type { Project } from "../lib/types";
import { useImage } from "../lib/useImage";
import { Rise, Stagger, StaggerItem } from "./motion/prim";
import { ease } from "../lib/motion";
import { useCanHover } from "../lib/useCanHover";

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
    <div className="relative h-full w-full overflow-hidden bg-inverse">
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,.16) 1px, transparent 0)",
          backgroundSize: "18px 18px",
        }}
      />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <polyline
          points={nodes.slice(0, 8).map((n) => `${n.x},${n.y}`).join(" ")}
          fill="none"
          stroke="var(--accent)"
          strokeOpacity="0.5"
          strokeWidth="0.5"
          strokeDasharray="2 2"
        />
        {nodes.map((n, i) => (
          <motion.circle
            key={i}
            cx={n.x}
            cy={n.y}
            r={n.r / 3.2}
            fill={i % 4 === 0 ? "var(--accent-2)" : "rgba(255,255,255,.55)"}
            /* rule 9: these pulsed forever. A constant opacity keeps the
               diagram legible and stops the endless blinking. */
            opacity={i % 4 === 0 ? 0.95 : 0.6}
          />
        ))}
      </svg>
      {/* rule 8 allows a flat scrim for text over an image, not a fade —
          this is a solid band that only covers the label area */}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-inverse/85" />
      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-sans tabular-nums text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-white/70 backdrop-blur">
        <Sparkles size={9} className="text-[var(--accent)]" />
        {label}
      </div>
    </div>
  );
}

export function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  const src = useImage(project.image);
  const reduced = useReducedMotion();
  const canHover = useCanHover();

  return (
    <StaggerItem className="h-full">
      <motion.div
        whileHover={reduced || !canHover ? undefined : { y: -10 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="h-full"
      >
        <Link
          to={`/portfolio/${project.slug}`}
          className="group flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-line bg-paper transition-colors duration-300 hover:border-ink/20 hover:shadow-[0_44px_80px_-56px_rgba(16,19,26,.8)]"
        >
          <div className="relative aspect-[16/10] overflow-hidden">
            <motion.div
              className="h-full w-full"
              initial={{ scale: 1 }}
              whileHover={reduced || !canHover ? undefined : { scale: 1.06 }}
              transition={{ duration: 1.0, ease: ease.out }}
            >
              {src ? (
                /* width/height reserve the box so the card never jumps (rule: no CLS) */
                <img src={src} alt={project.title} width={800} height={600} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              ) : (
                <WorkflowArt seed={index + 3} label={project.category} />
              )}
            </motion.div>

            <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[0.8125rem] font-bold uppercase tracking-[0.1em] text-[#10131a] backdrop-blur">
              {project.category}
            </span>

            {/* the arrow sweeps in on hover */}
            <motion.span
              className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-[var(--accent-fill)] text-white shadow-lg"
              initial={false}
              whileHover={reduced || !canHover ? undefined : { rotate: 45 }}
            >
              <motion.span
                initial={{ x: -4, y: 4, opacity: 0 }}
                whileInView={{ x: 0, y: 0, opacity: 0 }}
                className="absolute inset-0 grid place-items-center"
              />
              <ArrowUpRight size={16} strokeWidth={2.8} />
            </motion.span>

            {/* result ribbon slides up */}
            <div className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-inverse/95 to-ink/60 p-3 transition-transform duration-300 group-hover:translate-y-0">
              <p className="text-[0.8125rem] font-bold text-inverse-fg/90">
                <span className="text-[var(--accent-2)]">Result: </span>
                {project.result}
              </p>
            </div>
          </div>

          <div className="flex flex-1 flex-col p-5">
            <h3 className="display text-[1.1rem] leading-snug text-ink transition-colors group-hover:text-[var(--accent)]">
              {project.title}
            </h3>
            <p className="mobile-justify mt-2 line-clamp-2 text-[0.84rem] leading-relaxed text-muted">{project.problem}</p>
            <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
              {project.tools.slice(0, 4).map((t) => (
                <Chip key={t}>{t}</Chip>
              ))}
              {project.tools.length > 4 && <Chip>+{project.tools.length - 4}</Chip>}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5">
              <p className="text-[0.8125rem] font-bold text-ink/75">
                <span className="text-[var(--accent)]">Result: </span>
                {project.result}
              </p>
            </div>
          </div>
        </Link>
      </motion.div>
    </StaggerItem>
  );
}

function StackedProjectCard({
  project,
  index,
  total,
  progress,
}: {
  project: Project;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const src = useImage(project.image);
  const reduced = useReducedMotion();
  const projectHref = `/portfolio/${project.slug}`;
  const slot = 1 / Math.max(total - 1, 1);
  const entryStart = index === 0 ? 0 : Math.max(0, index * slot - slot * 0.14);
  const entryEnd = Math.max(entryStart + 0.001, Math.min(1, index * slot + slot * 0.14));
  const fadeStart = (index + 1) * slot - slot * 0.15;
  const fadeEnd = (index + 1) * slot + slot * 0.15;
  const fadesOut = index < total - 1;
  const opacity = useTransform(
    progress,
    [entryStart, entryEnd, fadeStart, fadeEnd],
    [1, 1, 1, fadesOut ? 0.035 : 1],
  );
  const scale = useTransform(
    progress,
    [entryStart, entryEnd, fadeStart, fadeEnd],
    [index === 0 ? 1 : 0.97, 1, 1, fadesOut ? 0.96 : 1],
  );
  const y = useTransform(
    progress,
    [entryStart, entryEnd, fadeStart, fadeEnd],
    [index === 0 ? 0 : 22, 0, 0, fadesOut ? -14 : 0],
  );

  return (
    <motion.article
      style={reduced ? undefined : { opacity, scale, y }}
      className="grid h-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#121212] text-white shadow-[0_28px_100px_-60px_rgba(0,0,0,.92)] md:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]"
    >
      <div className="order-2 flex min-h-[18rem] flex-col justify-between p-5 sm:order-1 sm:p-7 lg:p-8">
        <div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-white/10 px-3 py-1 text-[0.64rem] font-bold uppercase tracking-[0.12em] text-white/75">
              {project.category}
            </span>
            {project.tools[0] && (
              <span className="rounded-full border border-white/10 px-3 py-1 text-[0.64rem] font-bold uppercase tracking-[0.12em] text-white/75">
                {project.tools[0]}
              </span>
            )}
          </div>
          <h3 className="mt-3 max-w-[25rem] font-sans text-[clamp(1.55rem,3vw,2.45rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
            {project.title}
          </h3>
        </div>

        <div className="mt-8">
          <p className="line-clamp-4 max-w-[30rem] text-[0.85rem] leading-relaxed text-white/65 sm:text-[0.92rem]">
            {project.problem}
          </p>
          <p className="mt-3 line-clamp-2 text-[0.74rem] font-semibold leading-relaxed text-white/65">
            Outcome: {project.result}
          </p>
          <Link
            to={projectHref}
            className="mt-5 inline-flex items-center gap-1.5 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-[#ff6244] underline decoration-[#ff6244]/45 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
          >
            View details <ArrowUpRight size={14} strokeWidth={2.5} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <Link
        to={projectHref}
        aria-label={`${project.category} — view ${project.title} project`}
        className="group relative order-1 block aspect-[16/9] overflow-hidden bg-inverse sm:order-2 md:aspect-auto md:min-h-[26rem]"
      >
        {src ? (
          <img
            src={src}
            alt=""
            width={1200}
            height={750}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
          />
        ) : (
          <WorkflowArt seed={index + 3} label={project.category} />
        )}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
      </Link>
    </motion.article>
  );
}

export function WorkSection({ stacked = false }: { stacked?: boolean }) {
  const { work, projects } = useContent();
  const [cat, setCat] = useState("All");
  const reduced = useReducedMotion();
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: stackProgress } = useScroll({
    target: stackRef,
    // A 99% endpoint keeps Motion on its cross-browser scroll listener rather
    // than native keyframe offsets, which must stay inside the 0–1 range.
    offset: ["start start", "end 99%"],
  });
  const cats = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];
  const shown = projects.filter((p) => cat === "All" || p.category === cat);
  const visible = stacked || cat !== "All" ? shown : shown.slice(0, 3);

  return (
    <section
      id="work"
      style={{ "--h": 1 } as React.CSSProperties}
      className={stacked ? "relative scroll-mt-20 py-16 sm:py-20" : "shell scroll-mt-28 overflow-hidden bg-cream-deep/50"}
    >
      <div className="container-x">
        <Rise>
          <SectionHeading
            eyebrow={work.eyebrow}
            title={work.heading}
            intro={work.intro}
            actions={
              <div role="group" aria-label="Filter projects by category" className="relative flex flex-wrap gap-1 rounded-full border border-line bg-paper p-1">
                {cats.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCat(c)}
                    aria-pressed={cat === c}
                    aria-controls="featured-projects"
                    className={`relative rounded-full px-4 py-2 text-[0.8125rem] font-bold transition-colors ${
                      cat === c ? "text-inverse-fg" : "text-ink/67 hover:text-ink"
                    }`}
                  >
                    {cat === c && (
                      <motion.span
                        layoutId="work-filter"
                        className="absolute inset-0 rounded-full bg-inverse"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative">{c}</span>
                  </button>
                ))}
              </div>
            }
          />
        </Rise>

        {stacked ? (
          <div ref={stackRef} id="featured-projects" className="mt-10">
            <AnimatePresence initial={false} mode="popLayout">
              {visible.map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={reduced ? false : { opacity: 0, y: 24, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97, transition: { duration: reduced ? 0 : 0.2 } }}
                  transition={{ duration: reduced ? 0 : 0.7, ease: ease.out, delay: reduced ? 0 : i * 0.07 }}
                  className="sticky pb-4"
                  style={{ top: `${5.5 + i * 1.15}rem`, zIndex: i + 1 }}
                >
                  <StackedProjectCard project={p} index={i} total={visible.length} progress={stackProgress} />
                </motion.div>
              ))}
            </AnimatePresence>
            <div aria-hidden="true" className="h-[35vh] min-h-32" />
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <motion.div id="featured-projects" layout className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 22, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.24 } }}
                  transition={{ duration: 0.85, ease: ease.out, delay: i * 0.09 }}
                >
                  <ProjectCard project={p} index={i} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        )}

        <Rise delay={0.05}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/portfolio"
              className="group inline-flex items-center gap-2 rounded-full bg-inverse px-5 py-3 text-[0.86rem] font-bold text-inverse-fg transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            >
              View all projects
              <ArrowUpRight size={15} strokeWidth={2.8} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Rise>
      </div>
    </section>
  );
}
