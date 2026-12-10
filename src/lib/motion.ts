/* ---------------------------------------------------------------------------
   MOTION SYSTEM
   One source of truth, borrowed from the craft rules in the remotion skill:
   never linear, entrances move 2–3 properties together, stagger 30–60ms,
   exits faster than entrances, and every element respects reduced motion.
--------------------------------------------------------------------------- */

export const ease = {
  /** entrances — decelerate hard, settle softly */
  out: [0.16, 1, 0.3, 1] as const,
  /** moves and camera work */
  inOut: [0.83, 0, 0.17, 1] as const,
  /** exits only */
  in: [0.7, 0, 0.84, 0] as const,
  /** UI micro-feedback */
  snap: [0.34, 1.56, 0.64, 1] as const,
};

export const spring = {
  snappy: { type: "spring", stiffness: 420, damping: 32, mass: 0.6 },
  smooth: { type: "spring", stiffness: 160, damping: 24, mass: 1 },
  bouncy: { type: "spring", stiffness: 320, damping: 20, mass: 0.7 },
} as const;

export const dur = {
  fast: 0.22,
  base: 0.45,
  slow: 0.85,
  cinematic: 1.2,
};

/** entrance preset: opacity + rise + scale, as one unit */
export const rise = (delay = 0, distance = 26) => ({
  initial: { opacity: 0, y: distance, scale: 0.985 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, margin: "0px 0px -10% 0px" },
  transition: { duration: dur.slow, ease: ease.out, delay },
});

/** stagger helper for lists and grids */
export const staggerParent = (delay = 0, each = 0.055) => ({
  initial: "hidden",
  whileInView: "show",
  viewport: { once: true, margin: "0px 0px -8% 0px" },
  variants: {
    hidden: {},
    show: { transition: { staggerChildren: each, delayChildren: delay } },
  },
});

export const staggerChild = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: dur.slow, ease: ease.out } },
};

/** words in a headline land one after another */
export const wordParent = (delay = 0) => ({
  initial: "hidden",
  animate: "show",
  variants: { hidden: {}, show: { transition: { staggerChildren: 0.045, delayChildren: delay } } },
});

export const wordChild = {
  hidden: { opacity: 0, y: "0.35em", rotateZ: 1.5 },
  show: { opacity: 1, y: 0, rotateZ: 0, transition: { duration: 0.7, ease: ease.out } },
};
