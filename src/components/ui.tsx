import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  Bot,
  ChartNoAxesCombined,
  FileText,
  LayoutTemplate,
  LifeBuoy,
  Plug,
  Workflow,
  type LucideIcon,
} from "lucide-react";

/* ------------------------------- reveal ------------------------------- */

export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  as?: "div" | "section" | "li" | "article" | "header";
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setSeen(true);
            io.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const style = { "--reveal-delay": `${delay}ms` } as CSSProperties;

  return (
    // @ts-expect-error dynamic tag
    <Tag ref={ref} style={style} className={`reveal ${seen ? "is-in" : ""} ${className}`}>
      {children}
    </Tag>
  );
}

/* ------------------------------- buttons ------------------------------- */

type BtnProps = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "accent" | "dark" | "ghost" | "light";
  size?: "md" | "lg";
  className?: string;
  icon?: boolean;
  type?: "button" | "submit";
  target?: string;
  rel?: string;
  disabled?: boolean;
};

export function Button({
  children,
  href,
  onClick,
  variant = "accent",
  size = "md",
  className = "",
  icon = true,
  type = "button",
  target,
  rel,
  disabled,
}: BtnProps) {
  const base =
    "group inline-flex items-center justify-center gap-2 rounded-full font-bold transition-[transform,background-color,border-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent disabled:opacity-50";
  const sizes = {
    md: "px-5 py-2.5 text-[0.92rem]",
    lg: "px-6 py-3.5 text-[0.98rem]",
  }[size];
  const variants = {
    accent:
      "bg-[var(--accent-fill)] text-white shadow-[0_10px_30px_-12px_color-mix(in_srgb,var(--accent)_70%,transparent)] hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-12px_color-mix(in_srgb,var(--accent)_75%,transparent)]",
    dark: "bg-inverse text-inverse-fg hover:bg-inverse hover:-translate-y-0.5",
    ghost:
      "border border-[color-mix(in_srgb,var(--color-ink)_16%,transparent)] text-ink hover:border-ink/40 hover:bg-paper/60",
    light: "bg-paper text-ink hover:bg-cream hover:-translate-y-0.5 shadow-sm",
  }[variant];

  const inner = (
    <>
      <span>{children}</span>
      {icon && (
        <ArrowUpRight
          size={16}
          strokeWidth={2.6}
          className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      )}
    </>
  );

  if (href) {
    return (
      <a href={href} target={target} rel={rel} className={`${base} ${sizes} ${variants} ${className}`}>
        {inner}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${sizes} ${variants} ${className}`}>
      {inner}
    </button>
  );
}

/* ------------------------------- headings ------------------------------- */

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <span className="eyebrow text-muted">{children}</span>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  tone = "ink",
  actions,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  tone?: "ink" | "light";
  actions?: ReactNode;
}) {
  const light = tone === "light";
  return (
    <div
      className={`flex flex-col gap-6 ${
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"
      }`}
    >
      <div className={align === "center" ? "max-w-2xl" : "max-w-2xl"}>
        <div className={align === "center" ? "flex justify-center" : ""}>
          <Eyebrow className={light ? "[&_.eyebrow]:text-inverse-fg/50" : ""}>{eyebrow}</Eyebrow>
        </div>
        <h2
          className={`display mt-4 text-[clamp(2.1rem,4.4vw,3.4rem)] ${
            light ? "text-inverse-fg" : "text-ink"
          }`}
        >
          {title}
        </h2>
        {intro && (
          <p className={`mt-4 max-w-xl text-[1.02rem] leading-relaxed ${light ? "text-inverse-fg/65" : "text-muted"} ${align === "center" ? "" : "mobile-justify"}`}>
            {intro}
          </p>
        )}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
}

/* ------------------------------- misc ------------------------------- */

export function Chip({
  children,
  tone = "cream",
  className = "",
}: {
  children: ReactNode;
  tone?: "cream" | "ink" | "accent" | "outline";
  className?: string;
}) {
  const tones = {
    cream: "bg-cream-deep/70 text-ink/62 border border-transparent",
    ink: "bg-ink/6 text-ink/62 border border-transparent",
    accent: "bg-[var(--accent-soft)] text-[color-mix(in_srgb,var(--accent)_85%,black)] border border-transparent",
    outline: "border border-line text-muted",
  }[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.8125rem] font-bold tracking-wide ${tones} ${className}`}
    >
      {children}
    </span>
  );
}

export const iconMap: Record<string, LucideIcon> = {
  workflow: Workflow,
  layout: LayoutTemplate,
  bot: Bot,
  plug: Plug,
  file: FileText,
  chart: ChartNoAxesCombined,
  lifebuoy: LifeBuoy,
};

export function Icon({ name, size = 20, className = "" }: { name: string; size?: number; className?: string }) {
  const Cmp = iconMap[name] ?? Workflow;
  return <Cmp size={size} strokeWidth={1.8} className={className} />;
}

export function Stars({ count = 5, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={`flex gap-1 ${className}`} aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <svg key={i} width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.6l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.7l-5.9 3.1 1.2-6.6L2.4 9.6l6.7-.9z" />
        </svg>
      ))}
    </div>
  );
}

/** Hand-drawn underline used under accent words. */
export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 16"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute ${className}`}
      aria-hidden
    >
      <path
        d="M3 11C36 4 78 2.5 116 5.5c26 2 60 4.5 101 1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Monogram({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`display inline-flex items-center justify-center tracking-tight ${className}`}>{text}</span>
  );
}
