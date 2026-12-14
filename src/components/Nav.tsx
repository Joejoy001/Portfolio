import { useEffect, useState } from "react";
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

/**
 * Light/dark switch.
 *
 * The nav sits on an ink-filled bar in both themes, so the button is styled
 * for a dark background regardless of theme. It therefore does NOT use the
 * theme's ink token — it stays white/translucent on purpose.
 */
function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      title={dark ? "Light mode" : "Dark mode"}
      className={`theme-toggle h-9 w-9 shrink-0 rounded-full bg-white/10 text-inverse-fg transition-colors hover:bg-white/20 ${className}`}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

export function Nav() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const content = useContent();
  const { pathname } = useLocation();
  const spy = useScrollSpy(["services", "testimonials"], 180);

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
      transition={{ duration: 1.1, ease: ease.out, delay: 0.2 }}
    >
      <div className="container-x pt-3 md:pt-5">
        <nav
          className={`flex items-center justify-between gap-3 rounded-full pl-4 pr-2 py-2 transition-all duration-300 md:pl-5 ${
            scrolled || open
              ? "bg-inverse/95 text-inverse-fg shadow-[0_18px_40px_-24px_rgba(0,0,0,0.85)] backdrop-blur-md"
              : "bg-inverse text-inverse-fg"
          }`}
        >
          {/* left: home pill + links */}
          <div className="flex items-center gap-1 md:gap-1.5">
            <Link
              to="/"
              className={`hidden rounded-full px-4 py-2 text-[0.82rem] font-bold transition-colors sm:inline-flex ${
                isActive("/") ? "bg-[var(--accent-fill)] text-white" : "text-inverse-fg/70 hover:text-inverse-fg"
              }`}
            >
              Home
            </Link>
            {links.slice(1, 3).map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`hidden rounded-full px-3.5 py-2 text-[0.82rem] font-semibold transition-colors md:inline-flex ${
                  isActive(l.to) ? "text-inverse-fg" : "text-inverse-fg/65 hover:text-inverse-fg"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* center monogram */}
          <Link to="/" className="group flex items-center gap-2.5" aria-label={`${content.identity.name} — home`}>
            <span className="display text-[1.05rem] font-bold tracking-[-0.02em] text-inverse-fg transition-opacity group-hover:opacity-70">
              {content.identity.monogram}
              <span className="text-[var(--accent)]">{"//"}</span>
            </span>
          </Link>

          {/* right links */}
          <div className="flex items-center gap-1.5">
            {links.slice(3, 4).map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`hidden rounded-full px-3.5 py-2 text-[0.82rem] font-semibold transition-colors md:inline-flex ${
                  isActive(l.to) ? "text-inverse-fg" : "text-inverse-fg/65 hover:text-inverse-fg"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <ThemeToggle className="hidden sm:grid" />
            <Link
              to="/contact"
              className="hidden items-center gap-1.5 rounded-full bg-[var(--accent-fill)] px-4 py-2 text-[0.82rem] font-bold text-white transition-transform hover:-translate-y-0.5 sm:inline-flex"
            >
              Contact me
              <ArrowUpRight size={14} strokeWidth={2.8} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-inverse-fg transition-colors hover:bg-white/20 md:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </div>

      {/* mobile sheet */}
      <div
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity md:hidden ${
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
                <span className="font-sans tabular-nums text-[0.8125rem] text-ink/62">0{i + 1}</span>
              </Link>
            ))}
          </div>

          {/* the toggle lives on the sheet too, since the nav bar hides it below sm */}
          <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
            <span className="text-[0.82rem] font-semibold text-muted">Appearance</span>
            <div className="flex items-center gap-1 rounded-full border border-line bg-paper p-1">
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={`rounded-full px-3 py-1.5 text-[0.78rem] font-bold transition-colors ${
                  theme === "light" ? "bg-ink text-cream" : "text-ink/60"
                }`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`rounded-full px-3 py-1.5 text-[0.78rem] font-bold transition-colors ${
                  theme === "dark" ? "bg-ink text-cream" : "text-ink/60"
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
