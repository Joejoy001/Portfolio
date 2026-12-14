import { useContent } from "../lib/store";
import { Rise, Magnetic, motion, useReducedMotion } from "./motion/prim";
import { ArrowUpRight } from "lucide-react";
import { Link } from "../lib/router";

export function FinalCta() {
  const { finalCta, contact } = useContent();

  return (
    <section style={{ "--h": 1 } as React.CSSProperties}
      className="shell">
      <div className="container-x">
        <Rise>
          <div className="relative overflow-hidden rounded-[2rem] bg-inverse px-6 py-14 text-center text-inverse-fg sm:px-12 md:py-20">
            <div aria-hidden className="pointer-events-none absolute inset-0">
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
              {/* no badge here: the hero already announces availability, and
                  the footer repeats it. A third copy on the closing panel was
                  the same sentence in three places on one page. */}
              <h2 className="display mt-6 text-[clamp(2rem,4.6vw,3.6rem)] text-inverse-fg">{finalCta.heading}</h2>
              <p className="mx-auto mt-4 max-w-xl text-[1rem] leading-relaxed text-inverse-fg/65">{finalCta.body}</p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Magnetic>
                  <Link
                    to="/contact"
                    className="group inline-flex items-center gap-2 rounded-full bg-[var(--accent-fill)] px-6 py-3.5 text-[0.95rem] font-bold text-white shadow-[0_20px_50px_-24px_rgba(14,111,102,.9)] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    {finalCta.primary}
                    <ArrowUpRight size={16} strokeWidth={2.8} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </Magnetic>
                <a
                  href={contact.links.find((l) => l.kind === "whatsapp")?.href ?? "#"}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-[0.95rem] font-bold text-inverse-fg transition-colors hover:bg-white/10"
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
