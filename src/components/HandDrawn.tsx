import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Hand-drawn marginalia across the hero portrait.
 *
 * Rules this follows:
 *  - single-stroke lines as if drawn with a white pen, deliberately uneven
 *  - everything strokes itself in on scroll (pathLength 0 → 1), never on load
 *  - two short, diary-brief notes, positive and warm
 *  - decoration kept sparse, with real negative space left around the head
 *  - `aria-hidden`: it is a drawing, not content
 *
 * Ink: the photo is a cut-out on cream, so the card has three tones — cream
 * corners, near-black head, white shirt. Plain white vanishes into the shirt;
 * plain blue vanishes into the head. So every mark is drawn twice, a wider
 * dark stroke under a thin white one. That casing is the same trick
 * hand-letterers use to sit type over photography: it reads on all three
 * tones while still looking like a white pen.
 */

const INK = "#ffffff";
const CASING = "rgba(17,19,23,0.60)";

type Draw = ReturnType<typeof makeDraw>;

function makeDraw(reduced: boolean) {
  return (delay: number) => ({
    initial: { pathLength: reduced ? 1 : 0, opacity: reduced ? 1 : 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, margin: "-40px" },
    transition: reduced
      ? { duration: 0 }
      : {
          pathLength: { duration: 1.05, ease: [0.22, 1, 0.36, 1] as const, delay },
          opacity: { duration: 0.2, delay },
        },
  });
}

/** one pen mark: dark casing underneath, white line on top, drawn as a pair */
function Stroke({
  d,
  delay,
  draw,
  width = 2,
}: {
  d: string;
  delay: number;
  draw: Draw;
  width?: number;
}) {
  const shared = { d, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <>
      <motion.path {...draw(delay)} {...shared} stroke={CASING} strokeWidth={width + 2.4} />
      <motion.path {...draw(delay)} {...shared} stroke={INK} strokeWidth={width} />
    </>
  );
}

type Note = {
  /** broken by hand rather than by the browser, so the layout cannot shift */
  lines: string[];
  x: string;
  y: string;
  rotate: number;
  delay: number;
  anchor: "start" | "end";
};

const notes: Note[] = [
  { lines: ["good day to", "build things"], x: "95%", y: "50%", rotate: 2, delay: 2.1, anchor: "end" },
  { lines: ["deep in the", "work I love"], x: "5%", y: "66%", rotate: -3, delay: 2.4, anchor: "start" },
];

export function HandDrawnOverlay({ className = "" }: { className?: string }): ReactNode {
  const reduced = useReducedMotion() ?? false;
  const draw = makeDraw(reduced);

  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      <svg viewBox="0 0 320 448" className="h-full w-full" preserveAspectRatio="none">
        {/* arc tracing the left sleeve up toward the collar */}
        <Stroke draw={draw} delay={0.2} d="M112 232C92 238 72 246 58 256c-9 7-16 16-20 26" />

        {/* steam, top left, in the negative space above the shoulder */}
        <Stroke draw={draw} delay={0.45} d="M40 48c9-6 16-1 13 6s-10 8-9 1 10-10 17-5 5 16-3 19" />

        {/* sparkle, kept small, high right */}
        <Stroke draw={draw} delay={0.6} width={1.7} d="M276 60c0-8 2-13 4-17 2 4 4 9 4 17" />
        <Stroke draw={draw} delay={0.72} width={1.7} d="M267 67c6 0 10 1 13 3 3-2 7-3 13-3" />

        {/* arrow down the right, guiding the eye back to him */}
        <Stroke draw={draw} delay={0.85} d="M288 150c8 26 8 54 2 78" />
        <Stroke draw={draw} delay={1.15} d="M293 218l-9-9M293 218l3-13" />

        {/* heart resting on the shirt */}
        <Stroke
          draw={draw}
          delay={1.05}
          d="M292 282c-5-4-8-9-8-13 0-4 5-5 8-2l2 2 2-2c3-3 8-2 8 2 0 4-3 9-8 13-1 1-3 2-4 0"
        />

        {/* one small content face, low right */}
        <Stroke draw={draw} delay={1.25} width={1.8} d="M244 340a12 12 0 1 0 24 0a12 12 0 1 0-24 0" />
        <Stroke draw={draw} delay={1.45} width={1.8} d="M250 337v3M262 337v3M251 346c3 2 7 2 9 0" />
      </svg>

      {/* handwritten notes: white ink, dark casing, so they read on any tone */}
      {notes.map((n) => (
        <motion.p
          key={n.lines[0]}
          className="absolute font-hand text-[1.2rem] font-medium leading-[1.08] text-white"
          style={{
            top: n.y,
            [n.anchor === "end" ? "right" : "left"]: n.x,
            textAlign: n.anchor === "end" ? "right" : "left",
            rotate: `${n.rotate}deg`,
            WebkitTextStroke: `2.4px ${CASING}`,
            paintOrder: "stroke fill",
          }}
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: reduced ? 0 : n.delay }}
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
