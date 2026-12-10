import { motion, useReducedMotion } from "motion/react";

/**
 * Hand-drawn marginalia for the hero portrait.
 *
 * Rules this follows:
 *  - single-stroke lines, thin, deliberately uneven — a white pen, not a shape
 *  - everything strokes itself in on scroll (pathLength 0 → 1), never on load
 *  - short, diary-brief, warm notes; only three of them
 *  - sparse decoration with real negative space left around the face
 *  - all of it `aria-hidden`: it is decoration, not content
 *
 * Colour: `var(--accent)` at low weight so it reads as one pen on cream.
 */

type Note = {
  text: string;
  /** % positions, kept off the face */
  x?: string;
  /** right-side notes anchor from the right so they cannot overrun the edge */
  right?: string;
  y: string;
  rotate: number;
  delay: number;
};

const notes: Note[] = [
  { text: "deep in the work I love", x: "1%", y: "21%", rotate: -6, delay: 2.1 },
  { text: "good day to build things", right: "1%", y: "3%", rotate: 4, delay: 2.4 },
  { text: "making it simpler", right: "2%", y: "93%", rotate: -3, delay: 2.7 },
];

/** the stroke config every path shares: draw it in when the hero scrolls in */
const stroke = (delay: number, reduced: boolean) => ({
  initial: { pathLength: reduced ? 1 : 0, opacity: reduced ? 1 : 0 },
  whileInView: { pathLength: 1, opacity: 1 },
  viewport: { once: true, margin: "-40px" },
  transition: reduced
    ? { duration: 0 }
    : {
        pathLength: { duration: 1.1, ease: [0.22, 1, 0.36, 1], delay },
        opacity: { duration: 0.25, delay },
      },
});

export function HandDrawnOverlay({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion() ?? false;

  const pen = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  const dotted = { ...pen, strokeDasharray: "3 6", strokeWidth: 1.5 };

  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {/* ── strokes: sit around and behind the figure ─────────────────── */}
      <svg
        viewBox="0 0 320 400"
        className="absolute inset-0 h-full w-full text-[var(--accent)] opacity-[0.85]"
        preserveAspectRatio="none"
      >
        {/* loose arc sweeping up the left side, clear of the frame */}
        <motion.path
          {...stroke(0.15, reduced)}
          {...pen}
          d="M10 250C4 196 12 140 40 104c16-21 38-36 62-44"
        />
        {/* steam, tucked into the top-left corner away from any note */}
        <motion.path
          {...stroke(0.35, reduced)}
          {...pen}
          d="M22 44c8-6 15-1 13 6s-10 8-10 1 9-11 16-6 5 15-2 18"
        />
        {/* trailing underline beneath the lowest note */}
        <motion.path
          {...stroke(1.5, reduced)}
          {...pen}
          d="M186 386c14-4 30-4 42-1"
        />
        {/* dotted guide, from the corner toward the card — eye direction */}
        <motion.path
          {...stroke(1.1, reduced)}
          {...dotted}
          d="M74 78c16 10 28 24 36 40"
        />
        {/* arrow, right side, pointing back down at him */}
        <motion.path
          {...stroke(0.7, reduced)}
          {...pen}
          d="M296 120c10 20 14 44 12 66"
        />
        <motion.path {...stroke(1.25, reduced)} {...pen} d="M308 186l-6-11M308 186l4-13" />

        {/* sparkle, upper right, small */}
        <motion.path
          {...stroke(0.5, reduced)}
          {...pen}
          d="M282 34c0-7 2-11 4-14 2 3 4 7 4 14"
        />
        <motion.path
          {...stroke(0.62, reduced)}
          {...pen}
          d="M275 39c5 0 8 1 11 3 2-2 6-3 11-3"
        />

        {/* heart, lower left, below the arc's end */}
        <motion.path
          {...stroke(0.9, reduced)}
          {...pen}
          d="M22 312c-5-4-8-8-8-12 0-4 5-5 8-2l2 2 2-2c3-3 8-2 8 2 0 4-3 8-8 12-3 3-6 5-8 5"
        />

        {/* small content face, lower right, beside the card */}
        <motion.path {...stroke(1.0, reduced)} {...pen} d="M282 322a10 10 0 1 0 20 0a10 10 0 1 0-20 0" />
        <motion.path {...stroke(1.15, reduced)} {...pen} d="M287 320v3M297 320v3M288 328c3 2 7 2 9 0" />
      </svg>

      {/* ── handwritten notes: appear as they scroll into view ───────── */}
      {notes.map((n) => (
        <motion.p
          key={n.text}
          className="absolute max-w-[9.5rem] font-hand text-[1.02rem] leading-[1.15] text-ink/55"
          style={{
            top: n.y,
            ...(n.right ? { right: n.right, textAlign: "right" } : { left: n.x }),
            rotate: `${n.rotate}deg`,
          }}
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: reduced ? 0 : n.delay }}
        >
          {n.text}
        </motion.p>
      ))}
    </div>
  );
}
