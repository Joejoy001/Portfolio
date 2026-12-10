import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import type { SiteContent } from "../lib/types";
import { useImage } from "../lib/useImage";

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
            className="h-full w-full scale-[1.35] object-cover object-[50%_18%]"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="grid h-full w-full place-items-center bg-[var(--accent)] text-white">
            <span className="display text-sm font-extrabold">{identity.monogram}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <figure ref={figRef} className={`relative mx-auto w-full max-w-[23rem] ${className}`}>
      {/* warm bloom behind the shoulders — the only thing that touches the page */}
      <motion.div
        aria-hidden
        className="absolute inset-x-[4%] bottom-[6%] top-[22%] -z-10 rounded-[50%] blur-3xl"
        style={{
          background:
            "radial-gradient(55% 50% at 50% 58%, color-mix(in srgb, var(--accent) 30%, transparent), transparent 74%)",
        }}
        animate={reduced ? undefined : { opacity: [0.65, 0.95, 0.65], scale: [1, 1.03, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="relative"
        style={reduced ? undefined : { y: portraitY, scale: portraitScale }}
      >
        {hasImage ? (
          <motion.img
            src={imgSrc}
            alt={`${identity.name}, ${identity.role}`}
            onError={() => setFailed(true)}
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full drop-shadow-[0_36px_54px_rgba(17,19,23,0.22)]"
            style={{
              // dissolve the cut edge into whatever sits behind it
              maskImage: "linear-gradient(to top, transparent 0%, #000 14%)",
              WebkitMaskImage: "linear-gradient(to top, transparent 0%, #000 14%)",
            }}
            draggable={false}
          />
        ) : (
          <Placeholder content={content} />
        )}

        {/* currently card — sits low, where the Portfolio/About pills used to */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.75 }}
          className="absolute inset-x-0 bottom-[3%] flex justify-center"
        >
          <div className="w-[min(18rem,88%)] rounded-2xl bg-ink/95 px-4 py-3 text-center text-cream shadow-[0_20px_46px_-20px_rgba(9,10,12,.8)] ring-1 ring-white/15 backdrop-blur-md">
            <p className="eyebrow text-[0.58rem] text-cream/45">Currently</p>
            <p className="mt-1 text-[0.8rem] font-bold leading-snug">{content.hero.currently}</p>
          </div>
        </motion.div>
      </motion.div>
    </figure>
  );
}

function Placeholder({ content }: { content: SiteContent }) {
  const { identity, hero } = content;
  return (
    <div className="relative grid aspect-[3/4] w-full place-items-center rounded-t-[999px] rounded-b-[1.75rem] bg-[#0b0c0e] text-center text-white">
      <div className="px-6 pb-14">
        <span className="display block text-[6rem] font-extrabold leading-none tracking-tight text-white/95">
          {identity.monogram}
        </span>
        <p className="mt-2 text-[0.8rem] font-semibold leading-snug text-white/85">{hero.titleName}</p>
        <p className="mt-1 text-[0.64rem] font-bold uppercase tracking-[0.16em] text-white/55">{identity.role}</p>
        <span className="mt-4 inline-block rounded-full bg-white/20 px-3 py-1 text-[0.58rem] font-bold uppercase tracking-[0.14em] text-white/90 ring-1 ring-white/30">
          Your photo goes here
        </span>
      </div>
    </div>
  );
}
