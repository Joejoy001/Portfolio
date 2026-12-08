import { useState } from "react";
import type { SiteContent } from "../lib/types";
import { useImage } from "../lib/useImage";
import { ArrowUpRight } from "lucide-react";

type Props = {
  content: SiteContent;
  className?: string;
  /** "hero" renders the big arch; "mini" renders a small framed avatar */
  size?: "hero" | "mini";
};

/**
 * The centrepiece portrait, built to match the reference layout:
 * an accent arch behind the photo, with a floating status card and a
 * two-part CTA strip pinned to the photo's base.
 */
export function Portrait({ content, className = "", size = "hero" }: Props) {
  const { identity, hero } = content;
  const [failed, setFailed] = useState(false);
  const imgSrc = useImage(identity.heroImage);
  const hasImage = Boolean(imgSrc) && !failed;

  if (size === "mini") {
    return (
      <div className={`relative h-11 w-11 overflow-hidden rounded-full ring-2 ring-white ${className}`}>
        {hasImage ? (
          <img src={imgSrc} alt={identity.name} className="h-full w-full object-cover" onError={() => setFailed(true)} />
        ) : (
          <div className="grid h-full w-full place-items-center bg-[var(--accent)] text-white">
            <span className="display text-sm font-extrabold">{identity.monogram}</span>
          </div>
        )}
      </div>
    );
  }

  const archClass =
    identity.heroShape === "circle"
      ? "rounded-[999px]"
      : identity.heroShape === "squircle"
        ? "rounded-[26%]"
        : "rounded-t-[999px] rounded-b-[2rem]";

  return (
    <figure className={`relative mx-auto w-full max-w-[25.5rem] ${className}`}>
      {/* dotted halo behind the arch */}
      <div
        aria-hidden
        className="absolute -inset-x-10 -top-8 bottom-10 -z-10 rounded-t-[999px]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--accent) 28%, transparent) 1px, transparent 0)",
          backgroundSize: "16px 16px",
          maskImage: "radial-gradient(70% 70% at 50% 50%, black, transparent 72%)",
          WebkitMaskImage: "radial-gradient(70% 70% at 50% 50%, black, transparent 72%)",
        }}
      />

      {/* arch */}
      <div
        className={`relative overflow-hidden ${archClass} bg-[var(--accent)] shadow-[0_48px_90px_-46px_color-mix(in_srgb,var(--accent)_65%,#111317)]`}
        style={{ aspectRatio: "3 / 3.7" }}
      >
        {/* soft light from the top + dotted texture */}
        <div
          aria-hidden
          className="absolute inset-0 z-[1] opacity-30"
          style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,.85) 1px, transparent 0)",
            backgroundSize: "15px 15px",
            maskImage: "radial-gradient(80% 60% at 50% 12%, black, transparent 70%)",
            WebkitMaskImage: "radial-gradient(80% 60% at 50% 12%, black, transparent 70%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{ background: "radial-gradient(110% 60% at 50% 0%, rgba(255,255,255,.34), transparent 62%)" }}
        />

        {hasImage ? (
          <img
            src={imgSrc}
            alt={identity.name}
            onError={() => setFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        ) : (
          <Placeholder content={content} />
        )}

        {/* scrim for the CTA strip */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[38%] bg-gradient-to-t from-ink/70 via-ink/15 to-transparent"
        />

        {/* CTA strip pinned inside the arch */}
        <div className="absolute inset-x-3 bottom-3 z-[3] flex items-center gap-1.5 rounded-full bg-white/15 p-1.5 ring-1 ring-white/25 backdrop-blur-md sm:inset-x-4 sm:bottom-4">
          <a
            href="#/portfolio"
            className="group flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 text-[0.82rem] font-extrabold text-white shadow-[0_10px_24px_-14px_rgba(0,0,0,.8)] transition-colors hover:bg-[var(--accent-2)]"
          >
            Portfolio
            <ArrowUpRight
              size={13}
              strokeWidth={3.2}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
          <a
            href="#/contact"
            className="flex flex-1 items-center justify-center rounded-full py-2.5 text-[0.82rem] font-bold text-white/95 transition-colors hover:bg-white/15"
          >
            Hire me
          </a>
        </div>
      </div>

      {/* floating "available" card */}
      <div className="absolute -left-2 top-[26%] z-10 hidden items-center gap-2 rounded-full bg-white px-3.5 py-2 shadow-[0_18px_44px_-26px_rgba(17,19,23,.55)] ring-1 ring-black/5 sm:flex lg:-left-7">
        <span className="relative grid h-2.5 w-2.5 place-items-center">
          <span className="pulse-dot absolute inset-0 rounded-full bg-[var(--accent)]" />
        </span>
        <span className="text-[0.72rem] font-extrabold text-ink">{hero.kicker}</span>
      </div>

      {/* floating "currently" card */}
      <figcaption className="absolute -right-2 bottom-[24%] z-10 hidden max-w-[12.5rem] rounded-2xl bg-ink/95 px-4 py-3 text-cream shadow-[0_26px_54px_-32px_rgba(17,19,23,.95)] backdrop-blur sm:block lg:-right-7">
        <p className="eyebrow text-[0.58rem] text-cream/45">Currently</p>
        <p className="mt-1 text-[0.79rem] font-bold leading-snug">{hero.currently}</p>
      </figcaption>

      {/* little sparkle accent */}
      <span aria-hidden className="absolute -left-6 bottom-16 hidden text-[var(--accent)]/50 lg:block">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3v5M12 16v5M3 12h5M16 12h5" strokeLinecap="round" />
        </svg>
      </span>
    </figure>
  );
}

function Placeholder({ content }: { content: SiteContent }) {
  const { identity, hero } = content;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-14 text-center text-white">
      <span className="display relative text-[6rem] font-extrabold leading-none tracking-tight text-white/95 drop-shadow-sm">
        {identity.monogram}
      </span>
      <p className="relative mt-2 max-w-[15rem] text-[0.8rem] font-semibold leading-snug text-white/85">
        {hero.titleName}
      </p>
      <p className="relative mt-1 text-[0.64rem] font-bold uppercase tracking-[0.16em] text-white/55">
        {identity.role}
      </p>
      <span className="relative mt-4 rounded-full bg-white/20 px-3 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white/90 ring-1 ring-white/30">
        Your photo goes here
      </span>
    </div>
  );
}
