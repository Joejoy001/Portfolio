import { motion, useReducedMotion } from "motion/react";
import { useContent } from "../lib/store";
import { Eyebrow } from "../components/ui";
import { ArrowUpRight, BadgeCheck, CalendarDays, Check, Mail, MapPin, Quote } from "lucide-react";
import { Link } from "../lib/router";
import { useImage } from "../lib/useImage";
import { mailtoFor } from "../lib/contact";
import { Counter, Rise, Stagger, StaggerItem, Words } from "../components/motion/prim";
import { ease } from "../lib/motion";

/**
 * About page — its own route, organised like the live site:
 *   intro statement + portrait → Mission / Vision → approach steps →
 *   skills & tools → close.
 */
export function AboutPage() {
  const c = useContent();
  const { identity, about, stats, toolStack, approach } = c;
  const portrait = useImage(identity.aboutImage);
  const reduced = useReducedMotion();

  return (
    <>
      {/* ── intro ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pb-14 pt-[6.5rem] sm:pt-28 md:pb-20">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-20 -z-10 h-[32rem] w-[32rem] rounded-full bg-[var(--accent-soft)]/80 blur-[100px]"
        />
        <div className="container-x grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
          <div>
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: ease.out }}
            >
              <Eyebrow>{about.eyebrow}</Eyebrow>
            </motion.div>
            <h1 className="display mt-4 text-[clamp(2rem,5vw,3.6rem)] leading-[1.06] text-ink">
              <Words
                text={about.heading}
                render={(w) => (/smarter/i.test(w) ? <span className="accent-word">{w}</span> : <span>{w}</span>)}
              />
            </h1>
            {about.intro.map((p, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: ease.out, delay: 0.35 + i * 0.12 }}
                className={`mt-5 max-w-xl leading-relaxed ${i === 0 ? "text-[1.04rem] text-ink/75" : "text-[0.95rem] text-muted"}`}
              >
                {p}
              </motion.p>
            ))}

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2"
            >
              <span className="inline-flex items-center gap-1.5 text-[0.8rem] font-bold text-ink/60">
                <MapPin size={13} className="accent-text" />
                {identity.location}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[0.8rem] font-bold text-ink/60">
                <BadgeCheck size={13} className="accent-text" />
                {identity.availability}
              </span>
            </motion.div>

            {/* the two things a visitor actually wants from an About page */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.6, ease: ease.out }}
              className="mt-7 flex flex-wrap items-center gap-2.5"
            >
              <a
                href={mailtoFor(identity.email, { service: "New project" })}
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[0.88rem] font-bold text-cream transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <Mail size={15} className="transition-transform group-hover:-rotate-6" />
                {identity.email}
              </a>
              {c.contact.calendly ? (
                <a
                  href={c.contact.calendly}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-[0.88rem] font-bold text-ink transition-colors hover:border-ink/30"
                >
                  <CalendarDays size={15} className="accent-text" />
                  Book a call
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-[0.88rem] font-bold text-ink transition-colors hover:border-ink/30"
                >
                  <CalendarDays size={15} className="accent-text" />
                  Book a call
                </Link>
              )}
            </motion.div>
          </div>

          {/* portrait blends straight into the page — no card, no arch */}
          <motion.div
            className="relative mx-auto w-full max-w-[26rem] lg:max-w-none"
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.1, ease: ease.out, delay: 0.15 }}
          >
            <motion.div
              aria-hidden
              className="absolute inset-x-6 bottom-6 top-16 rounded-[50%] bg-[var(--accent)]/12 blur-2xl"
              animate={reduced ? undefined : { scale: [1, 1.05, 1] }}
              transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            />
            {portrait ? (
              <motion.img
                src={portrait}
                alt={`${identity.name}, ${identity.role}`}
                className="relative w-full drop-shadow-[0_30px_50px_rgba(17,19,23,0.18)]"
                initial={{ y: 14 }}
                animate={{ y: 0 }}
                transition={{ duration: 1.4, ease: ease.out, delay: 0.2 }}
              />
            ) : (
              <div className="relative grid aspect-[4/5] w-full place-items-center rounded-[2rem] bg-cream-deep">
                <span className="display text-[5rem] font-extrabold text-ink/20">{identity.monogram}</span>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* ── mission / vision ──────────────────────────────────── */}
      <section className="container-x pb-16 md:pb-20">
        <Stagger className="grid gap-4 sm:grid-cols-2" each={0.1}>
          {[
            { label: "Mission", text: about.mission, n: "01" },
            { label: "Vision", text: about.vision, n: "02" },
          ].map((m) => (
            <StaggerItem key={m.label}>
              <div className="group relative h-full overflow-hidden rounded-[1.5rem] border border-line bg-white p-7 transition-colors hover:border-ink/20">
                <span className="absolute right-5 top-5 font-mono text-[0.7rem] font-bold tracking-[0.16em] text-ink/20">{m.n}</span>
                <span className="eyebrow accent-text">{m.label}</span>
                <p className="display mt-3 max-w-[22rem] text-[1.32rem] leading-snug text-ink">{m.text}</p>
                <span className="absolute inset-x-7 bottom-0 h-[2px] origin-left scale-x-0 bg-[var(--accent)] transition-transform duration-500 group-hover:scale-x-100" />
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* ── approach ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-y border-line bg-cream-deep/40 py-16 md:py-24">
        <div className="container-x">
          <Rise>
            <Eyebrow>My Approach</Eyebrow>
            <h2 className="display mt-3 text-[clamp(1.8rem,3.6vw,2.7rem)] text-ink">{about.approachHeading}</h2>
          </Rise>

          <div className="mt-10 grid gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
            {approach.map((step, i) => (
              <motion.div
                key={step.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, ease: ease.out, delay: i * 0.08 }}
                className="group relative bg-cream p-6 transition-colors duration-300 hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <span className="display text-[1.9rem] font-extrabold leading-none text-ink/12 transition-colors duration-300 group-hover:text-[var(--accent)]/35">
                    {step.n}
                  </span>
                  <motion.span
                    className="grid h-7 w-7 place-items-center rounded-full border border-line text-ink/25 transition-colors group-hover:border-[var(--accent)]/40 group-hover:text-[var(--accent)]"
                    whileHover={reduced ? undefined : { rotate: 90 }}
                  >
                    <Check size={12} strokeWidth={3} />
                  </motion.span>
                </div>
                <h3 className="display mt-5 text-[1rem] leading-snug text-ink">{step.title}</h3>
                <p className="mt-2 text-[0.84rem] leading-relaxed text-muted">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── skills & tools ────────────────────────────────────── */}
      <section className="container-x py-16 md:py-24">
        <Rise>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>{about.skillsEyebrow}</Eyebrow>
              <h2 className="display mt-3 text-[clamp(1.8rem,3.6vw,2.7rem)] text-ink">{about.skillsHeading}</h2>
            </div>
            <p className="font-mono text-[0.7rem] tracking-tight text-ink/35">
              {toolStack.reduce((n, g) => n + g.items.length, 0)} tools · {toolStack.length} disciplines
            </p>
          </div>
        </Rise>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {toolStack.map((group, gi) => (
            <motion.div
              key={group.group}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.55, ease: ease.out, delay: gi * 0.07 }}
              className="group"
            >
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                <h3 className="text-[0.68rem] font-extrabold uppercase tracking-[0.14em] text-ink/45">{group.group}</h3>
              </div>
              <ul className="mt-3.5 space-y-1.5">
                {group.items.map((t, i) => (
                  <motion.li
                    key={t}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: gi * 0.06 + i * 0.035 }}
                    whileHover={reduced ? undefined : { x: 3 }}
                    className="flex cursor-default items-center gap-2 border-b border-line/70 pb-1.5 text-[0.86rem] font-semibold text-ink/70 last:border-0"
                  >
                    <span className="font-mono text-[0.56rem] text-ink/20">{String(i + 1).padStart(2, "0")}</span>
                    {t}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── proof + close ─────────────────────────────────────── */}
      <section className="container-x pb-20 md:pb-28">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-stretch">
          <Rise>
            <div className="relative h-full overflow-hidden rounded-[1.7rem] bg-ink p-8 text-cream md:p-10">
              <Quote size={28} className="text-[var(--accent)]" strokeWidth={2.4} />
              <p className="display mt-4 max-w-lg text-[1.3rem] leading-snug text-cream/90">{c.hero.quote}</p>
              <div className="mt-6 grid grid-cols-2 gap-5 border-t border-white/12 pt-6 sm:grid-cols-4">
                {stats.map((s) => (
                  <div key={s.label}>
                    <p className="display text-[1.45rem] leading-none text-cream">
                      <Counter to={s.to ?? 0} suffix={s.suffix ?? ""} decimals={s.decimals ?? 0} />
                    </p>
                    <p className="mt-1 text-[0.66rem] font-bold leading-tight text-cream/45">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </Rise>

          <Rise delay={0.08}>
            <div className="flex h-full flex-col justify-between rounded-[1.7rem] border border-line bg-white p-8">
              <div>
                <p className="eyebrow text-ink/40">Next step</p>
                <h2 className="display mt-3 text-[1.5rem] leading-snug text-ink">{c.finalCta.heading}</h2>
              </div>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-[0.88rem] font-extrabold text-white transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  {c.finalCta.primary}
                  <ArrowUpRight size={15} strokeWidth={2.8} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/portfolio"
                  className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-[0.88rem] font-bold text-ink transition-colors hover:border-ink/30"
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
