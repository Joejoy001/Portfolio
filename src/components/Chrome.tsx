import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";

/* ---------------------------- scroll progress ---------------------------- */

/** Hairline progress bar pinned under the nav — orientation without noise. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 });
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: x }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[var(--accent)]"
    />
  );
}

/* ------------------------------ pointer glow ----------------------------- */

/**
 * A soft ember light that trails the pointer inside its parent.
 * Only on fine pointers, and never over interactive text.
 */
export function PointerGlow({ className = "", radius = 340 }: { className?: string; radius?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [p, setP] = useState({ x: 50, y: 40, on: false });

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      setP({ x: e.clientX - r.left, y: e.clientY - r.top, on: true });
    };
    const onLeave = () => setP((s) => ({ ...s, on: false }));
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  return (
    <div ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 -z-10 ${className}`}>
      {/* unvibe rule 8: this was a soft accent glow-blob. It is now a flat
          tinted disc at low opacity — same "the page notices the cursor"
          cue, no gradient and no blur. */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: radius,
          height: radius,
          left: p.x - radius / 2,
          top: p.y - radius / 2,
          background: "color-mix(in srgb, var(--accent) 7%, transparent)",
        }}
        animate={{ opacity: p.on ? 1 : 0, scale: p.on ? 1 : 0.7 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}

/* ------------------------------- grain layer ------------------------------ */

export function Grain() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[70] opacity-[0.035] mix-blend-multiply"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E\")",
      }}
    />
  );
}

/* --------------------------- page fade between routes --------------------- */

export function PageFade({ routeKey, children }: { routeKey: string; children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      key={routeKey}
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
