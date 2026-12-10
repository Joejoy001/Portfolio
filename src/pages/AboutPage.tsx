import { motion, useReducedMotion } from "motion/react";
import { useContent } from "../lib/store";
import { Eyebrow } from "../components/ui";
import { ArrowUpRight, BadgeCheck, CalendarDays, MapPin } from "lucide-react";
import { Link } from "../lib/router";
import { useImage } from "../lib/useImage";
import { mailtoFor } from "../lib/contact";
import { Rise } from "../components/motion/prim";
import { ease } from "../lib/motion";

/**
 * About page.
 *
 * Organisation follows the reference layout:
 *   eyebrow → heading + intro (beside the portrait) → Mission / Vision cards →
 *   My Approach (numbered row) → My Skills & Tools (bordered columns) → close.
 */
export function AboutPage() {
  const c = useContent();
  const { identity, about, toolStack, approach } = c;
  const portrait = useImage(identity.aboutImage);
  const reduced = useReducedMotion();

  const missionVision = [
    { label: "Mission", text: about.mission, icon: "◎" },
    { label: "Vision", text: about.vision, icon: "◉" },
  ];

  return (
    <>
      {/* ── statement: portrait on the left, copy on the right ───── */}
      <section className="relative overflow-hidden pb-14 pt-[6.5rem] sm:pt-28">
        <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-14">
          {/* portrait — contained, not floating, as in the reference */}
          <motion.div
            className="relative mx-auto w-full max-w-[22rem] lg:mx-0"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: ease.out, delay: 0.1 }}
          >
            <div className="overflow-hidden rounded-[1.4rem] bg-cream-deep ring-1 ring-line">
              {portrait ? (
                <img
                  src={portrait}
                  alt={`${identity.name}, ${identity.role}`}
                  className="aspect-[4/4.6] w-full object-cover object-top"
                />
              ) : (
                <div className="grid aspect-[4/4.6] w-full place-items-center">
                  <span className="display text-[5rem] font-extrabold text-ink/15">{identity.monogram}</span>
                </div>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-[0.76rem] font-bold text-ink/55">
                <MapPin size={12} className="accent-text" />
                {identity.location}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[0.76rem] font-bold text-ink/55">
                <BadgeCheck size={12} className="accent-text" />
                {identity.availability}
              </span>
            </div>
          </motion.div>

          {/* copy */}
          <div className="lg:pt-2">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: ease.out }}
            >
              <Eyebrow>{about.eyebrow}</Eyebrow>
              <h1 className="display mt-4 text-[clamp(2rem,4.4vw,3.3rem)] leading-[1.06] text-ink">
                {about.heading.split(" ").map((w, i) => {
                  const accent = /smarter|work|build/i.test(w);
                  return (
                    <motion.span
                      key={i}
                      className={`mr-[0.28em] inline-block ${accent ? "accent-word" : ""}`}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, ease: ease.out, delay: 0.15 + i * 0.05 }}
                    >
                      {w}
                    </motion.span>
                  );
                })}
              </h1>
            </motion.div>

            {about.intro.map((para, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: ease.out, delay: 0.35 + i * 0.1 }}
                className="mt-5 max-w-2xl text-[0.98rem] leading-relaxed text-ink/75"
              >
                {para}
              </motion.p>
            ))}

            {/* Mission / Vision sit beside the copy, as in the reference */}
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {missionVision.map((m, i) => (
                <motion.div
                  key={m.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: ease.out, delay: 0.6 + i * 0.08 }}
                  whileHover={reduced ? undefined : { y: -3 }}
                  className="rounded-xl border border-line bg-white px-4 py-3.5 transition-colors hover:border-ink/25"
                >
                  <span className="grid h-6 w-6 place-items-center rounded-md bg-cream-deep text-[0.8rem] font-bold text-[var(--accent)]">
                    {m.icon}
                  </span>
                  <p className="mt-2.5 text-[0.78rem] font-extrabold tracking-tight text-ink">{m.label}</p>
                  <p className="mt-1 text-[0.74rem] leading-snug text-muted">{m.text}</p>
                </motion.div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <a
                href={mailtoFor(identity.email, { service: "New project" })}
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[0.84rem] font-bold text-cream transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                {identity.email}
                <ArrowUpRight size={14} strokeWidth={2.8} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              {c.contact.calendly ? (
                <a
                  href={c.contact.calendly}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-[0.84rem] font-bold text-ink transition-colors hover:border-ink/30"
                >
                  <CalendarDays size={14} className="accent-text" />
                  Book a call
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-[0.84rem] font-bold text-ink transition-colors hover:border-ink/30"
                >
                  <CalendarDays size={14} className="accent-text" />
                  Book a call
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── My Approach ──────────────────────────────────────────── */}
      <section className="pb-16">
        <div className="container-x">
          <Rise>
            <Eyebrow>My Approach</Eyebrow>
            <h2 className="display mt-2.5 text-[clamp(1.6rem,3.2vw,2.25rem)] text-ink">
              Five steps, <span className="accent-word">repeated with care.</span>
            </h2>
          </Rise>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {approach.map((step, i) => (
              <motion.div
                key={step.n}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, ease: ease.out, delay: i * 0.07 }}
                whileHover={reduced ? undefined : { y: -4 }}
                className="group relative rounded-xl border border-line bg-white p-4 transition-colors hover:border-ink/25"
              >
                <div className="flex items-start justify-between">
                  <span className="grid h-7 w-7 place-items-center rounded-md bg-[var(--accent-soft)] text-[var(--accent)]">
                    <ArrowUpRight size={13} strokeWidth={3} className="transition-transform group-hover:-rotate-45" />
                  </span>
                  <span className="font-mono text-[0.68rem] font-bold text-ink/25">{step.n}</span>
                </div>
                <h3 className="display mt-4 text-[0.95rem] leading-snug text-ink">{step.title}</h3>
                <p className="mt-1.5 text-[0.76rem] leading-relaxed text-muted">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── My Skills & Tools ────────────────────────────────────── */}
      <section className="pb-16">
        <div className="container-x">
          <Rise>
            <Eyebrow>{about.skillsEyebrow}</Eyebrow>
            <h2 className="display mt-2.5 text-[clamp(1.6rem,3.2vw,2.25rem)] text-ink">
              The <span className="accent-word">arsenal.</span>
            </h2>
          </Rise>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {toolStack.map((group, gi) => (
              <motion.div
                key={group.group}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, ease: ease.out, delay: gi * 0.06 }}
                className="rounded-xl border border-line bg-white p-4"
              >
                <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.13em] text-ink/40">{group.group}</p>
                <ul className="mt-3 space-y-1.5">
                  {group.items.map((t, i) => (
                    <motion.li
                      key={t}
                      initial={{ opacity: 0, x: -6 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: gi * 0.05 + i * 0.03 }}
                      className="flex items-center gap-2 text-[0.8rem] font-semibold text-ink/70"
                    >
                      <span className="h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                      {t}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── close ────────────────────────────────────────────────── */}
      <section className="pb-20 md:pb-28">
        <div className="container-x">
          <Rise>
            <div className="rounded-[1.6rem] border border-line bg-cream-deep/50 px-6 py-10 text-center sm:px-10">
              <h2 className="display mx-auto max-w-2xl text-[clamp(1.5rem,3.2vw,2.1rem)] leading-snug text-ink">
                Curious how this could work for <span className="accent-word">your business?</span>
              </h2>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-[0.88rem] font-extrabold text-white transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  Let's talk
                  <ArrowUpRight size={15} strokeWidth={3} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/portfolio"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3 text-[0.88rem] font-bold text-ink transition-colors hover:border-ink/30"
                >
                  See the work
                </Link>
              </div>
            </div>
          </Rise>
        </div>
      </section>
    </>
  );
}
