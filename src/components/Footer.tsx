import { useContent } from "../lib/store";
import { Link } from "../lib/router";
import { ArrowUpRight, Lock } from "lucide-react";
import { BrandMark, brandColor, type BrandKey } from "./BrandMark";

const cols = [
  {
    title: "Explore",
    links: [
      { label: "Home", to: "/" },
      { label: "About", to: "/about" },
      { label: "Services", to: "/#services" },
      { label: "Projects", to: "/portfolio" },
    ],
  },
  {
    title: "More",
    links: [
      { label: "Testimonials", to: "/#testimonials" },
      { label: "ROI calculator", to: "/#roi" },
      { label: "Contact", to: "/contact" },
    ],
  },
];

export function Footer() {
  const { identity, footer, contact } = useContent();

  return (
    <footer className="border-t border-line bg-cream-deep/60">
      <div className="container-x py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--accent)] text-white">
                <span className="display text-[0.8rem] font-extrabold">{identity.monogram}</span>
              </span>
              <span className="display text-[1rem] font-extrabold uppercase tracking-[0.14em] text-ink">
                {identity.firstName}
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-[0.86rem] leading-relaxed text-muted">{footer.note}</p>

            {/* every channel, named, so nothing is hidden behind an icon */}
            <div className="mt-5 flex flex-wrap gap-2">
              {contact.links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target={l.href.startsWith("http") ? "_blank" : undefined}
                  rel={l.href.startsWith("http") ? "noreferrer noopener" : undefined}
                  title={l.kind === "email" ? identity.email : l.label}
                  className="group inline-flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-2.5 pr-3.5 text-[0.78rem] font-bold text-ink/60 transition-all hover:-translate-y-0.5 hover:border-ink/25 hover:text-ink"
                  style={{ ["--brand" as string]: brandColor(l.kind as BrandKey) }}
                >
                  <span className="text-[var(--brand)] opacity-70 transition-opacity group-hover:opacity-100">
                    <BrandMark brand={l.kind as BrandKey} size={14} />
                  </span>
                  {l.kind === "email" ? "Email" : l.label}
                </a>
              ))}
            </div>
          </div>

          {cols.map((col) => (
            <div key={col.title}>
              <p className="eyebrow text-ink/40">{col.title}</p>
              <ul className="mt-4 grid gap-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-[0.88rem] font-semibold text-ink/70 transition-colors hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className="eyebrow text-ink/40">Get in touch</p>
            <ul className="mt-4 grid gap-2.5">
              {contact.links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target={l.href.startsWith("http") ? "_blank" : undefined}
                    rel={l.href.startsWith("http") ? "noreferrer noopener" : undefined}
                    className="group inline-flex items-center gap-2 text-[0.88rem] font-semibold text-ink/70 transition-colors hover:text-ink"
                  >
                    <span className="text-ink/35 transition-colors group-hover:text-[var(--brand)]"
                      style={{ ["--brand" as string]: brandColor(l.kind as BrandKey) }}
                    >
                      <BrandMark brand={l.kind as BrandKey} size={13} />
                    </span>
                    <span className="break-all">{l.kind === "email" ? identity.email : l.label}</span>
                    <ArrowUpRight
                      size={12}
                      className="shrink-0 text-ink/25 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 sm:flex-row sm:items-center">
          <p className="text-[0.78rem] text-muted">
            © {new Date().getFullYear()} {identity.name}. {identity.role}.
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-[0.78rem] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" />
              {identity.availability}
            </span>
            <Link
              to="/admin"
              aria-label="Admin panel"
              className="flex items-center gap-1 text-[0.74rem] font-semibold text-ink/30 transition-colors hover:text-ink/60"
            >
              <Lock size={11} />
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
