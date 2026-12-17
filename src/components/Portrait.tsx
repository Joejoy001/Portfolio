import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import type { SiteContent } from "../lib/types";
import { useImage } from "../lib/useImage";
import { BadgeCheck, MapPin } from "lucide-react";
import { HandDrawnOverlay } from "./HandDrawn";

type Props = {
  content: SiteContent;
  className?: string;
  size?: "hero" | "mini";
};

/**
 * The centrepiece portrait.
 *
 * The photos are cut out, so there is deliberately no frame, panel or arch:
 * he sits directly on the page and the warm glow behind him bleeds into the
 * cream, exactly like the reference. All that carries the composition is the
 * cast shadow and the two floating cards.
 */
export function Portrait({ content, className = "", size = "hero" }: Props) {
  const { identity } = content;
  const publicLocation = /\bnigeria\b/i.test(identity.location) ? "Nigeria" : identity.location;
  const [failed, setFailed] = useState(false);
  const imgSrc = useImage(identity.heroImage);
  const hasImage = Boolean(imgSrc) && !failed;
  const reduced = useReducedMotion();

  /* scroll choreography for the hero portrait: it rises, settles back a touch,
     and drifts at a different rate to the page so the composition has depth */
  const figRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: figRef, offset: ["start end", "end start"] });
  const rawY = useTransform(scrollYProgress, [0, 1], [46, -70]);
  const rawScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1, 1.03]);
  const portraitY = useSpring(rawY, { stiffness: 80, damping: 24, mass: 0.5 });
  const portraitScale = useSpring(rawScale, { stiffness: 90, damping: 26, mass: 0.4 });

  if (size === "mini") {
    return (
      <div className={`relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-cream-deep ring-2 ring-white ${className}`}>
        {hasImage ? (
          <img
            src={imgSrc}
            alt={identity.name}
            width={44} height={44} decoding="async"
            className="h-full w-full scale-[1.35] object-cover object-[50%_18%]"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-[var(--accent-fill)] text-white">
            <span className="display text-sm font-bold">{identity.monogram}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <figure ref={figRef} className={`relative mx-auto w-full max-w-[23rem] ${className}`}>

      <motion.div
        className="relative"
        style={reduced ? undefined : { y: portraitY, scale: portraitScale }}
      >
        {/* framed like the About portrait: contained card, hairline ring, no
            floating cut-out — the two pages now treat the photo the same way */}
        <div className="relative overflow-hidden rounded-[1.4rem] bg-cream-deep ring-1 ring-line shadow-[0_30px_70px_-52px_rgba(16,19,26,.55)]">
          {hasImage ? (
            <motion.img
              src={imgSrc}
              alt={`${identity.name}, ${identity.role}`}
              onError={() => setFailed(true)}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.9, ease: [0.16, 1, 0.3, 1] }}
              className="aspect-[4/5.6] w-full object-cover object-[50%_18%]"
              draggable={false}
            />
          ) : (
            <Placeholder content={content} />
          )}

        </div>

        {/* the sketch rides with the portrait but sits outside the clipped card,
            so motifs in the margins are not cut off */}
        <HandDrawnOverlay className="z-10 -inset-x-[7%] -inset-y-[4%]" />

        {/* currently card — inside the frame now, so it captions the photo
            instead of floating over a cut-out */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 1.1 }}
          className="absolute inset-x-3 bottom-3 flex justify-center"
        >
          <div className="w-full rounded-xl bg-inverse/92 px-4 py-2.5 text-center text-inverse-fg ring-1 ring-white/15 backdrop-blur-md">
            <p className="eyebrow text-[0.8125rem] text-inverse-fg/55">Currently</p>
            <p className="mt-0.5 text-[0.8125rem] font-bold leading-snug">{content.hero.currently}</p>
          </div>
        </motion.div>
      </motion.div>

      {/* same detail row the About portrait carries, so the pages agree */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
        <span className="inline-flex items-center gap-1.5 text-[0.8125rem] font-bold text-ink/67">
          <MapPin size={12} className="accent-text" />
          {publicLocation}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[0.8125rem] font-bold text-ink/67">
          <BadgeCheck size={12} className="accent-text" />
          {identity.availability}
        </span>
      </div>
    </figure>
  );
}

function Placeholder({ content }: { content: SiteContent }) {
  const { identity, hero } = content;
  return (
    <div className="relative grid aspect-[3/4] w-full place-items-center rounded-t-[999px] rounded-b-[1.75rem] bg-[#0b0c0e] text-center text-white">
      <div className="px-6 pb-14">
        <span className="display block text-[6rem] leading-none tracking-tight text-white/95">
          {identity.monogram}
        </span>
        <p className="mt-2 text-[0.8rem] font-semibold leading-snug text-white/85">{hero.titleName}</p>
        <p className="mt-1 text-[0.8125rem] font-bold uppercase tracking-[0.16em] text-white/55">{identity.role}</p>
        <span className="mt-4 inline-block rounded-full bg-white/20 px-3 py-1 text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-white/90 ring-1 ring-white/30">
          Your photo goes here
        </span>
      </div>
    </div>
  );
}
