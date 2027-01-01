import { motion, useReducedMotion } from "motion/react";
import { ArrowDown, Hand } from "lucide-react";
import { useContent } from "../lib/store";
import { Link } from "../lib/router";
import { ease } from "../lib/motion";

export function Hero() {
  const content = useContent();
  const { identity, hero } = content;
  const reduced = useReducedMotion();
  const nameParts = hero.titleName.trim().split(/\s+/).filter(Boolean);
  const firstName = nameParts.shift() || identity.firstName;
  const lastName = nameParts.join(" ");
  const role = hero.titleTail.trim() || identity.role;
  const roleArticle = /^[aeiou]/i.test(role.trim()) ? "an" : "a";
  const phone = getPublicPhone(content.contact.links);
  const motionProps = reduced
    ? { initial: false as const }
    : { initial: { opacity: 0, y: 18 } };

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="hero-stage relative isolate min-h-0 overflow-hidden border-b border-white/10 bg-[#090909] text-white md:min-h-svh"
    >
      <div aria-hidden="true" className="hero-atmosphere pointer-events-none absolute inset-0" />
      <img
        aria-hidden="true"
        alt=""
        src="/hero/hero-backdrop.png"
        width={1440}
        height={720}
        decoding="async"
        fetchPriority="high"
        draggable={false}
        className="hero-artwork pointer-events-none absolute"
      />
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="hero-artwork-shade pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-14 bg-[#090909]/25" />

      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1000px] flex-col px-5 pb-5 pt-[5.25rem] md:min-h-svh md:pt-[6.75rem] sm:px-8 sm:pb-7 lg:pt-[5.75rem]">
        <div className="flex flex-1 items-start md:items-center">
          <motion.div
            {...motionProps}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0 : 0.75, ease: ease.out }}
            className="relative z-10 w-full max-w-[38rem] pb-2 md:pb-10 lg:pb-14"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p className="flex items-center gap-2 text-[0.8125rem] font-semibold leading-[1.45] tracking-normal text-white/95 sm:text-[1rem]">
                <span aria-hidden="true" className="grid h-5 w-5 place-items-center text-[#ffc96b]">
                  <Hand size={17} strokeWidth={2.2} className="-rotate-12" />
                </span>
                Hello, there
              </p>
              <span className="inline-flex items-center gap-2 text-[0.75rem] font-semibold text-white/65 sm:text-[0.78rem]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#ff6547] shadow-[0_0_12px_rgba(255,101,71,.65)]" />
                {hero.kicker || identity.availability}
              </span>
            </div>

            <h1
              id="hero-title"
              aria-label={`${hero.titleLead.trim() || "I'm"} ${hero.titleName || identity.name}`}
              className="mt-3 max-w-full text-balance font-sans text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[1.15] tracking-[-0.025em] text-white sm:mt-6 sm:leading-[1.05]"
            >
              <span>{hero.titleLead.trim() || "I'm"}</span>{" "}
              <span>{firstName}</span>{" "}
              {lastName && <span className="hero-name-accent">{lastName}</span>}
            </h1>

            <p className="mt-2 max-w-[39rem] text-[clamp(1.35rem,2.6vw,1.95rem)] font-semibold leading-[1.22] tracking-[-0.01em] text-white/95 sm:mt-4">
              I am {roleArticle} {role}
            </p>
            <p className="mt-4 max-w-[30rem] text-[0.82rem] leading-[1.65] text-white/70 sm:text-[0.94rem]">
              {hero.subhead}
            </p>

            <div className="mt-4 flex items-center gap-3 md:mt-8">
              <Link
                to="/contact"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/70 px-6 py-3 text-[0.88rem] font-semibold text-white transition-[background-color,border-color,transform] hover:-translate-y-0.5 hover:border-white hover:bg-white/10 active:translate-y-0"
              >
                {hero.ctaSecondary || "Contact me"}
              </Link>
              <Link
                to="/portfolio"
                aria-label={hero.ctaPrimary || "View projects"}
                title={hero.ctaPrimary || "View projects"}
                className="group grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white/70 transition-[color,border-color,transform] hover:-translate-y-0.5 hover:border-white/70 hover:text-white"
              >
                <ArrowDown size={20} strokeWidth={1.5} className="transition-transform duration-300 group-hover:translate-y-0.5" />
              </Link>
            </div>
          </motion.div>
        </div>

        <div className="relative z-10 mt-4 grid gap-4 border-t border-white/15 pt-4 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-5 lg:ml-[40%] lg:mt-0 lg:grid-cols-[1.1fr_1fr_1.15fr] lg:gap-0 lg:border-t-0 lg:pt-0">
          <ContactDetail label="Email" value={identity.email} href={`mailto:${identity.email}`} />
          {phone ? (
            <ContactDetail label="Phone" value={phone.label} href={phone.href} />
          ) : (
            <ContactDetail label="Availability" value={hero.kicker || identity.availability} />
          )}
          <ContactDetail label="Address" value={identity.location} />
        </div>
      </div>
    </section>
  );
}

function ContactDetail({ label, value, href }: { label: string; value: string; href?: string }) {
  const content = (
    <>
      <span className="block text-[0.64rem] font-bold uppercase tracking-[0.15em] text-white/55 sm:text-[0.68rem]">{label}</span>
      <span className="mt-1 block break-words text-[0.74rem] font-semibold leading-snug text-white/90 sm:text-[0.78rem]">{value}</span>
    </>
  );

  return href ? (
    <a href={href} className="min-w-0 transition-colors hover:text-white lg:border-l lg:border-white/15 lg:pl-5 lg:first:border-l-0 lg:first:pl-0">
      {content}
    </a>
  ) : (
    <div className="min-w-0 lg:border-l lg:border-white/15 lg:pl-5 lg:first:border-l-0 lg:first:pl-0">{content}</div>
  );
}

function getPublicPhone(links: ReturnType<typeof useContent>["contact"]["links"]) {
  const href = links.find((link) => link.kind === "whatsapp")?.href;
  if (!href) return null;

  try {
    const url = new URL(href);
    const raw = url.searchParams.get("phone") || url.pathname.split("/").filter(Boolean).at(-1) || "";
    const digits = raw.replace(/\D/g, "");
    if (!digits) return null;
    const label = digits.replace(/^234(\d{3})(\d{3})(\d{4})$/, "+234 $1 $2 $3");
    return { href: `tel:+${digits}`, label };
  } catch {
    return null;
  }
}
