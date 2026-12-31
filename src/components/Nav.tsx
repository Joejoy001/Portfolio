import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "../lib/router";
import { useContent } from "../lib/store";
import { Menu, X, ArrowUpRight, Moon, Sun } from "lucide-react";
import { useTheme } from "../lib/theme";
import { useScrollSpy } from "../lib/useScrollSpy";
import { motion, useReducedMotion } from "motion/react";
import { ease } from "../lib/motion";

const baseLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Services", to: "/#services" },
  { label: "Projects", to: "/portfolio" },
  { label: "Testimonials", to: "/#testimonials" },
  { label: "Contact", to: "/contact" },
];

function ThemeToggle({ className = "", overHero = false }: { className?: string; overHero?: boolean }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  const surface = overHero
    ? "border-white/20 bg-white/5 text-white hover:bg-white/10"
    : "border-line bg-paper text-ink hover:bg-[var(--color-bg-sunk)]";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      title={dark ? "Light mode" : "Dark mode"}
      className={`theme-toggle grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors ${surface} ${className}`}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

export function Nav() {
  const { pathname } = useLocation();
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overHero, setOverHero] = useState(pathname === "/");
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const content = useContent();
  const spy = useScrollSpy(["services", "testimonials"], 180);
  const reduced = useReducedMotion();

  const links = baseLinks.filter(
    (link) => link.to !== "/#testimonials" || content.testimonials.items.length > 0,
  );

  const isActive = (to: string) => {
    if (to === "/") return pathname === "/" && !spy;
    if (to.startsWith("/#")) return pathname === "/" && spy === to.slice(2);
    return pathname === to || (to === "/portfolio" && pathname.startsWith("/portfolio"));
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      const hero = document.querySelector<HTMLElement>(".hero-stage");
      setOverHero(pathname === "/" && Boolean(hero && hero.getBoundingClientRect().bottom > 56));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButtonRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50"
      initial={reduced ? false : { y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: ease.out, delay: 0.12 }}
    >
      <div
        className={`border-b backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 ${
          overHero
            ? "border-white/10 bg-[#090909]/60"
            : "border-line bg-[color-mix(in_srgb,var(--color-bg)_94%,transparent)]"
        } ${scrolled ? "shadow-[0_10px_28px_-24px_color-mix(in_srgb,var(--color-ink)_55%,transparent)]" : ""}`}
      >
        <nav
          aria-label="Primary navigation"
          className={`${overHero ? "mx-auto w-full max-w-[1000px] px-4 sm:px-8" : "container-x"} relative flex h-14 items-center justify-between gap-3`}
        >
          <Link
            to="/"
            className="group inline-flex items-center"
            aria-label={`${content.identity.monogram}. ${content.identity.name}, home`}
          >
            <span className={`font-sans text-[1.35rem] font-black leading-none tracking-[-0.08em] transition-opacity group-hover:opacity-70 ${overHero ? "text-white" : "text-ink"}`}>
              {content.identity.monogram}<span className="text-[var(--accent)]">.</span>
            </span>
          </Link>

          <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 md:flex lg:gap-8">
            {links.slice(0, 4).map((link) => (
              <Link
                key={link.to}
                to={link.to}
                aria-current={isActive(link.to) ? (link.to.startsWith("/#") ? "location" : "page") : undefined}
                className={`relative py-2 text-[0.78rem] font-semibold transition-colors after:absolute after:bottom-0.5 after:left-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-[var(--accent)] after:transition-transform ${
                  isActive(link.to)
                    ? "text-[var(--accent)] after:scale-x-100"
                    : overHero
                      ? "text-white/75 hover:text-white"
                      : "text-ink/70 hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2.5">
            <ThemeToggle overHero={overHero} />
            <Link
              to="/contact"
              className={`hidden min-h-9 items-center gap-1.5 rounded-full px-4 py-2 text-[0.76rem] font-bold transition-[background-color,transform] hover:-translate-y-0.5 sm:inline-flex ${
                overHero ? "bg-[#ff5b3c] text-white hover:bg-[#f04d30]" : "bg-inverse text-inverse-fg"
              }`}
            >
              Contact me
              <ArrowUpRight size={13} strokeWidth={2.7} />
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              className={`grid h-9 w-9 place-items-center rounded-full border transition-colors md:hidden ${
                overHero
                  ? "border-white/20 bg-white/5 text-white hover:bg-white/10"
                  : "border-line bg-paper text-ink hover:bg-[var(--color-bg-sunk)]"
              }`}
            >
              {open ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </nav>
      </div>

      <div
        id="mobile-navigation"
        inert={!open}
        className={`fixed inset-x-0 bottom-0 top-14 z-40 bg-black/40 backdrop-blur-[2px] transition-opacity md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
        aria-hidden={!open}
      >
        <div
          className={`mx-3 mt-3 rounded-[1.5rem] border border-line bg-paper p-4 shadow-2xl transition-transform duration-300 ${
            open ? "translate-y-0" : "-translate-y-3"
          }`}
          onClick={(event) => event.stopPropagation()}
        >
          <nav aria-label="Mobile primary navigation" className="grid gap-1">
            {links.map((link, index) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                aria-current={isActive(link.to) ? (link.to.startsWith("/#") ? "location" : "page") : undefined}
                className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-[0.98rem] font-bold transition-colors ${
                  isActive(link.to) ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-ink hover:bg-[var(--color-bg-sunk)]"
                }`}
              >
                <span>{link.label}</span>
                <span aria-hidden="true" className="font-mono text-[0.68rem] text-muted">0{index + 1}</span>
              </Link>
            ))}
          </nav>

          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <span className="text-[0.78rem] font-semibold text-muted">Appearance</span>
            <div className="flex items-center gap-1 rounded-full border border-line bg-[var(--color-bg)] p-1">
              <button
                type="button"
                onClick={() => setTheme("light")}
                aria-pressed={theme === "light"}
                className={`rounded-full px-3 py-1.5 text-[0.74rem] font-bold transition-colors ${
                  theme === "light" ? "bg-inverse text-inverse-fg" : "text-ink/65"
                }`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                aria-pressed={theme === "dark"}
                className={`rounded-full px-3 py-1.5 text-[0.74rem] font-bold transition-colors ${
                  theme === "dark" ? "bg-inverse text-inverse-fg" : "text-ink/65"
                }`}
              >
                Dark
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
