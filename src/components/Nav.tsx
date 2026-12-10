import { useEffect, useState } from "react";
import { Link, useLocation } from "../lib/router";
import { useContent } from "../lib/store";
import { Monogram } from "./ui";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { useScrollSpy } from "../lib/useScrollSpy";
import { motion, useReducedMotion } from "motion/react";
import { ease } from "../lib/motion";

const baseLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/#about" },
  { label: "Services", to: "/#services" },
  { label: "Projects", to: "/portfolio" },
  { label: "Testimonials", to: "/#testimonials" },
  { label: "Contact", to: "/contact" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const content = useContent();
  const { pathname } = useLocation();
  const spy = useScrollSpy(["about", "services", "testimonials"], 180);

  // drop the Testimonials link while that section has nothing to show
  const links = baseLinks.filter(
    (l) => l.to !== "/#testimonials" || content.testimonials.items.length > 0,
  );

  const isActive = (to: string) => {
    if (to === "/") return pathname === "/" && !spy;
    if (to.startsWith("/#")) return pathname === "/" && spy === to.slice(2);
    return pathname === to || (to === "/portfolio" && pathname.startsWith("/portfolio"));
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50"
      initial={{ y: -70, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: ease.out, delay: 0.15 }}
    >
      <div className="container-x pt-3 md:pt-5">
        <nav
          className={`flex items-center justify-between gap-3 rounded-full pl-4 pr-2 py-2 transition-all duration-300 md:pl-5 ${
            scrolled || open
              ? "bg-ink/95 text-cream shadow-[0_18px_40px_-24px_rgba(17,19,23,0.85)] backdrop-blur-md"
              : "bg-ink text-cream"
          }`}
        >
          {/* left: home pill + links */}
          <div className="flex items-center gap-1 md:gap-1.5">
            <Link
              to="/"
              className={`hidden rounded-full px-4 py-2 text-[0.82rem] font-bold transition-colors sm:inline-flex ${
                isActive("/") ? "bg-[var(--accent)] text-white" : "text-cream/70 hover:text-cream"
              }`}
            >
              Home
            </Link>
            {links.slice(1, 3).map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`hidden rounded-full px-3.5 py-2 text-[0.82rem] font-semibold transition-colors md:inline-flex ${
                  isActive(l.to) ? "text-cream" : "text-cream/65 hover:text-cream"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* center monogram */}
          <Link to="/" className="group flex items-center gap-2.5" aria-label={`${content.identity.name} — home`}>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--accent)] text-white transition-transform duration-300 group-hover:rotate-[-8deg]">
              <Monogram text={content.identity.monogram} className="text-[0.82rem] font-extrabold" />
            </span>
            <span className="display text-[1.02rem] font-extrabold uppercase tracking-[0.14em] text-cream">
              {content.identity.firstName}
            </span>
          </Link>

          {/* right links */}
          <div className="flex items-center gap-1.5">
            {links.slice(3, 5).map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`hidden rounded-full px-3.5 py-2 text-[0.82rem] font-semibold transition-colors md:inline-flex ${
                  isActive(l.to) ? "text-cream" : "text-cream/65 hover:text-cream"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <Link
              to="/contact"
              className="hidden items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-[0.82rem] font-bold text-white transition-transform hover:-translate-y-0.5 sm:inline-flex"
            >
              Contact
              <ArrowUpRight size={14} strokeWidth={2.8} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-cream transition-colors hover:bg-white/20 md:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </div>

      {/* mobile sheet */}
      <div
        className={`fixed inset-0 z-40 bg-ink/60 backdrop-blur-sm transition-opacity md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
      >
        <div
          className={`mx-3 mt-[4.6rem] rounded-[1.6rem] bg-cream p-5 shadow-2xl transition-transform duration-300 ${
            open ? "translate-y-0" : "-translate-y-4"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="grid gap-1">
            {links.map((l, i) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-3.5 py-3 text-[1.02rem] font-bold text-ink transition-colors hover:bg-cream-deep"
              >
                <span>{l.label}</span>
                <span className="font-mono text-[0.68rem] text-ink/35">0{i + 1}</span>
              </Link>
            ))}
          </div>
          <a
            href={content.contact.links.find((l) => l.kind === "email")?.href ?? "#"}
            className="mt-3 flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-bold text-white"
          >
            Send a brief
            <ArrowUpRight size={15} strokeWidth={2.6} />
          </a>
        </div>
      </div>
    </motion.header>
  );
}
