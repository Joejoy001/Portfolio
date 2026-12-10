import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { SiteContent } from "../lib/types";
import { useImage } from "../lib/useImage";
import { ArrowUpRight } from "lucide-react";

type Props = {
  content: SiteContent;
  className?: string;
  size?: "hero" | "mini";
};

/**
 * The centrepiece portrait.
 *
 * The photo is shot on a black studio backdrop, so the arch around it is dark
 * too — the background dissolves into the panel instead of fighting it, and
 * the rim light reads as part of the composition. A warm ember glow sits
 * behind the shoulders, the CTA strip is pinned inside the frame, and the
 * whole thing floats with a slow breathing motion.
 */
export function Portrait({ content, className = "", size = "hero" }: Props) {
  const { identity, hero } = content;
  const [failed, setFailed] = useState(false);
  const imgSrc = useImage(identity.heroImage);
  const hasImage = Boolean(imgSrc) && !failed;
  const reduced = useReducedMotion();

  if (size === "mini") {
    return (
      <div className={`relative h-11 w-11 overflow-hidden rounded-full ring-2 ring-white ${className}`}>
        {hasImage ? (
          <img src={imgSrc} alt={identity.name} className="h-full w-full object-cover object-top" onError={() => setFailed(true)} />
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
        : "rounded-t-[999px] rounded-b-[1.75rem]";

  return (
    <figure className={`relative mx-auto w-full max-w-[24.5rem] ${className}`}>
      {/* ember glow behind the panel */}
      <div
        aria-hidden
        className="absolute -inset-6 -z-10 rounded-[999px] opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(58% 46% at 50% 62%, color-mix(in srgb, var(--accent) 55%, transparent), transparent 72%)",
        }}
      />

      {/* thin rotating ring, off by default for reduced motion */}
      <motion.div
        aria-hidden
        className="absolute -inset-3 -z-10 rounded-[999px] border border-dashed border-[var(--accent)]/25"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
      />

      <motion.div
        className={`relative overflow-hidden ${archClass} bg-[#0b0c0e] shadow-[0_60px_110px_-50px_rgba(9,10,12,.85)] ring-1 ring-white/10`}
        style={{ aspectRatio: "3 / 3.85" }}
        animate={reduced ? undefined : { y: [0, -9, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      >
        {hasImage ? (
          <motion.img
            src={imgSrc}
            alt={`${identity.name}, ${identity.role}`}
            onError={() => setFailed(true)}
            initial={{ scale: 1.08, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        ) : (
          <Placeholder content={content} />
        )}

        {/* vignette, then a warm rim from the lower-left to match the photo */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 20%, transparent 45%, rgba(6,7,9,.55) 100%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#070809] via-[#070809]/55 to-transparent"
        />

        {/* CTA strip pinned inside the frame */}
        <div className="absolute inset-x-3 bottom-3 z-[3] flex items-center gap-1.5 rounded-full bg-white/10 p-1.5 ring-1 ring-white/20 backdrop-blur-md sm:inset-x-4 sm:bottom-4">
          <a
            href="#/portfolio"
            className="group flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 text-[0.82rem] font-extrabold text-white shadow-[0_10px_24px_-14px_rgba(0,0,0,.9)] transition-colors hover:bg-[var(--accent-2)]"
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
      </motion.div>

      {/* availability chip */}
      <motion.div
        initial={{ opacity: 0, x: -14, scale: 0.94 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ delay: 0.9, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -left-2 top-[24%] z-10 hidden items-center gap-2 rounded-full bg-white px-3.5 py-2 shadow-[0_18px_44px_-26px_rgba(17,19,23,.55)] ring-1 ring-black/5 sm:flex lg:-left-7"
      >
        <span className="relative grid h-2.5 w-2.5 place-items-center">
          <span className="pulse-dot absolute inset-0 rounded-full bg-[var(--accent)]" />
        </span>
        <span className="text-[0.72rem] font-extrabold text-ink">{hero.kicker}</span>
      </motion.div>

      {/* currently card */}
      <motion.figcaption
        initial={{ opacity: 0, x: 16, scale: 0.94 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ delay: 1.05, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -right-2 bottom-[23%] z-10 hidden max-w-[12.5rem] rounded-2xl bg-ink/95 px-4 py-3 text-cream shadow-[0_26px_54px_-32px_rgba(17,19,23,.95)] ring-1 ring-white/10 backdrop-blur sm:block lg:-right-7"
      >
        <p className="eyebrow text-[0.58rem] text-cream/45">Currently</p>
        <p className="mt-1 text-[0.79rem] font-bold leading-snug">{hero.currently}</p>
      </motion.figcaption>
    </figure>
  );
}

function Placeholder({ content }: { content: SiteContent }) {
  const { identity, hero } = content;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-14 text-center text-white">
      <span className="display relative text-[6rem] font-extrabold leading-none tracking-tight text-white/95">
        {identity.monogram}
      </span>
      <p className="relative mt-2 max-w-[15rem] text-[0.8rem] font-semibold leading-snug text-white/85">{hero.titleName}</p>
      <p className="relative mt-1 text-[0.64rem] font-bold uppercase tracking-[0.16em] text-white/55">{identity.role}</p>
      <span className="relative mt-4 rounded-full bg-white/20 px-3 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white/90 ring-1 ring-white/30">
        Your photo goes here
      </span>
    </div>
  );
}
