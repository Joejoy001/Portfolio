import { useContent } from "../lib/store";
import { Rise, Magnetic, motion, useReducedMotion } from "./motion/prim";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { Link } from "../lib/router";

export function FinalCta() {
  const { finalCta, contact } = useContent();

  return (
    <section style={{ "--h": 1 } as React.CSSProperties}
      className="shell">
      <div className="container-x">
        <Rise>
          <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-center text-cream sm:px-12 md:py-20">
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute left-1/2 top-0 h-64 w-[46rem] -translate-x-1/2 rounded-full bg-[var(--accent)]/25 blur-3xl" />
              <div
                className="absolute inset-0 opacity-[0.35]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, rgba(255,255,255,.14) 1px, transparent 0)",
                  backgroundSize: "22px 22px",
                  maskImage: "radial-gradient(60% 60% at 50% 40%, black, transparent)",
                  WebkitMaskImage: "radial-gradient(60% 60% at 50% 40%, black, transparent)",
                }}
              />
            </div>

            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[0.8125rem] font-bold text-cream/70">
                <CalendarDays size={12} className="text-[var(--accent)]" />
                Available for new projects
              </span>
              <h2 className="display mt-6 text-[clamp(2rem,4.6vw,3.6rem)] text-cream">{finalCta.heading}</h2>
              <p className="mx-auto mt-4 max-w-xl text-[1rem] leading-relaxed text-cream/65">{finalCta.body}</p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Magnetic>
                  <Link
                    to="/contact"
                    className="group inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3.5 text-[0.95rem] font-bold text-white shadow-[0_20px_50px_-24px_rgba(244,87,13,.9)] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    {finalCta.primary}
                    <ArrowUpRight size={16} strokeWidth={2.8} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </Magnetic>
                <a
                  href={contact.links.find((l) => l.kind === "whatsapp")?.href ?? "#"}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-[0.95rem] font-bold text-cream transition-colors hover:bg-white/10"
                >
                  {finalCta.secondary}
                </a>
              </div>
            </div>
          </div>
        </Rise>
      </div>
    </section>
  );
}
