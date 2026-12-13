import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Hand-drawn doodle field around the hero portrait.
 *
 * The reference does not use a handful of marks — it uses a dense, playful
 * field of varied motifs in ONE bold ink colour, scattered across the whole
 * canvas including the margins, with the subject sitting inside it.
 *
 * So this draws on an expanded canvas: the photo stays a contained card, but
 * the sketch lives in the space around and over it. Ink is the site accent,
 * which stays legible because the doodles sit on cream far more than on the
 * photo, and gives the section the same energy as the reference without
 * copying its orange.
 *
 * Rules honoured:
 *  - single-stroke, deliberately uneven lines, drawn on scroll not on load
 *  - short, warm, diary-brief notes
 *  - motifs varied (heart, sparkle, star, swirl, flower, planet, plane,
 *    cloud, arrow) but never crowding the face
 *  - all `aria-hidden`: a drawing, not content
 */

/* the ink follows the live accent token, so a theme change reaches the
   doodles too instead of leaving them on a frozen hex */
const INK = "var(--accent)";

/* the card sits inset from the canvas so motifs can live in the margins */
const CARD = { w: 368, h: 515, x: 26, y: 21 };
const VB = { w: 420, h: 556 };

function makeDraw(reduced: boolean) {
  /* under reduced motion the strokes are already complete; they simply fade in.
     "gentler, not zero" — the fade still explains that something appeared,
     without any movement across the screen. */
  if (reduced) {
    return (delay: number) => ({
      initial: { opacity: 0 },
      whileInView: { opacity: 1 },
      viewport: { once: true, margin: "-60px" },
      transition: { duration: 0.2, ease: "easeOut" as const, delay: delay * 0.1 },
    });
  }
  return (delay: number, duration = 1.5) => ({
    initial: { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, margin: "-60px" },
    transition: {
      pathLength: { duration, ease: [0.22, 1, 0.36, 1] as const, delay },
      opacity: { duration: 0.2, delay },
    },
  });
}

type Draw = ReturnType<typeof makeDraw>;

/** one pen mark, drawn as a thin even stroke with a slightly relaxed width */
function Stroke({ d, delay, draw, width = 2, duration = 1.5 }: {
  d: string;
  delay: number;
  draw: Draw;
  width?: number;
  duration?: number;
}) {
  return (
    <motion.path
      {...draw(delay, duration)}
      d={d}
      fill="none"
      stroke={INK}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

type Note = { lines: string[]; x: string; y: string; rotate: number; delay: number; anchor: "start" | "end" };

const notes: Note[] = [
  { lines: ["good day to", "build things"], x: "97%", y: "7%", rotate: 3, delay: 2.1, anchor: "end" },
  { lines: ["deep in the", "work I love"], x: "4%", y: "70%", rotate: -3, delay: 2.3, anchor: "start" },
  { lines: ["keep it simple"], x: "97%", y: "58%", rotate: 2.5, delay: 2.5, anchor: "end" },
];

export function HandDrawnOverlay({ className = "" }: { className?: string }): ReactNode {
  const reduced = useReducedMotion() ?? false;
  const draw = makeDraw(reduced);

  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      <svg
        viewBox={`0 0 ${VB.w} ${VB.h}`}
        className="h-full w-full overflow-visible"
        preserveAspectRatio="none"
        style={{ color: INK }}
      >
        {/* ── left margin ─────────────────────────────────────────────── */}
        {/* cloud, loose and open */}
        <Stroke draw={draw} delay={0.25} d="M30 300c-6-10 2-19 12-16 2-9 16-9 18 1 9-2 14 8 6 14z" />
        {/* little heart beside it */}
        <Stroke
          draw={draw}
          delay={0.48}
          d="M44 372c-5-4-8-9-8-13 0-4 5-5 8-2l2 2 2-2c3-3 8-2 8 2 0 4-3 9-8 13-1 1-3 2-4 0"
        />
        {/* swirl */}
        <Stroke draw={draw} delay={0.71} d="M26 168c-8-6-6-18 4-20s18 6 16 16-14 12-18 4" />
        {/* star, sketchy */}
        <Stroke draw={draw} delay={0.83} duration={1.1} d="M22 212l5 9 10 1-7 8 2 10-10-5-9 5 2-10-7-8 10-1z" />
        {/* dotted guide tying the margin to the card */}
        <motion.path
          {...draw(0.8)}
          d="M78 296c14-6 26-8 38-7"
          fill="none"
          stroke={INK}
          strokeWidth={1.7}
          strokeDasharray="3 7"
          strokeLinecap="round"
        />

        {/* ── above the head ──────────────────────────────────────────── */}
        {/* one sparkle, clear of the note and centred over the head */}
        <Stroke draw={draw} delay={0.36} width={1.9} d="M176 30c0-9 2-14 5-18 3 4 5 9 5 18" />
        <Stroke draw={draw} delay={0.59} width={1.9} d="M167 38c6 0 11 1 14 3 3-2 8-3 14-3" />

        {/* ── right margin ────────────────────────────────────────────── */}
        {/* arrow curving down toward him */}
        <Stroke draw={draw} delay={0.94} duration={1} d="M392 96c12 26 15 58 9 84" />
        <Stroke draw={draw} delay={1.17} d="M392 176l-10-11M392 176l9-12" />
        {/* planet with a ring */}
        <Stroke draw={draw} delay={1.06} d="M382 250a15 15 0 1 0 30 0a15 15 0 1 0-30 0" />
        <Stroke draw={draw} delay={1.17} width={1.7} d="M372 260c12 6 40 6 50-6" />
        {/* small star */}
        <Stroke draw={draw} delay={1.4} width={1.8} d="M384 330l4 7 8 1-6 6 2 8-8-4-7 4 1-8-5-6 8-1z" />
        {/* squiggle under it */}
        <Stroke draw={draw} delay={1.63} d="M376 372c8-5 16-5 24 0s16 5 24 0" />

        {/* ── bottom, along the shirt ─────────────────────────────────── */}
        {/* paper plane */}
        <Stroke draw={draw} delay={1.29} duration={1.1} d="M336 404l34-12-14 16-2 12-7-9z" />
        <Stroke draw={draw} delay={1.75} width={1.6} d="M356 408l-8 12" />
        {/* the one small content face, low left on the shirt */}
        <Stroke draw={draw} delay={1.52} width={1.9} d="M300 470a13 13 0 1 0 26 0a13 13 0 1 0-26 0" />
        <Stroke draw={draw} delay={1.75} width={1.9} d="M307 467v3M318 467v3M308 476c3 2 7 2 9 0" />
        {/* a soft underline trailing from the bottom note */}
        <Stroke draw={draw} delay={1.86} d="M40 490c20-5 42-5 60 0" />
      </svg>

      {/* handwritten notes, in the same accent ink */}
      {notes.map((n) => (
        <motion.p
          key={n.lines[0]}
          className="absolute font-hand text-[1.15rem] font-medium leading-[1.05] text-[var(--accent)]"
          style={{
            top: n.y,
            [n.anchor === "end" ? "right" : "left"]: n.x,
            textAlign: n.anchor === "end" ? "right" : "left",
            rotate: `${n.rotate}deg`,
          }}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
          whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: reduced ? 0.2 : 0.55, ease: [0.22, 1, 0.36, 1], delay: reduced ? n.delay * 0.1 : n.delay }}
        >
          {n.lines.map((line) => (
            <span key={line} className="block whitespace-nowrap">
              {line}
            </span>
          ))}
        </motion.p>
      ))}
    </div>
  );
}
