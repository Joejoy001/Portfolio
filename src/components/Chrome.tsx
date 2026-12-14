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

/* ----------------------------- background drift --------------------------- */

/**
 * Slow drifting motes behind the whole page.
 *
 * The site sits on a light paper (#eff1f4), so these are ink-coloured specks
 * at low alpha rather than literal white stars — white on paper is invisible.
 * They read as dust caught in a shaft of light, which suits the editorial
 * direction instead of fighting it.
 *
 * Deliberate choices:
 * - Canvas, not DOM nodes. A few hundred <div>s animating on a phone is how
 *   sites get janky; one canvas is a single composited layer.
 * - Sits at z-index 1, below content, and never takes pointer events, so it
 *   cannot swallow taps on links or form fields.
 * - Honours prefers-reduced-motion by rendering a still field and not
 *   scheduling any work at all.
 * - Density scales with viewport area but is capped, so a 4K display does not
 *   pay for thousands of motes.
 * - Parallax is a fraction of scroll: enough to feel deep, not enough to
 *   distract from reading.
 */
type Mote = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  depth: number;
  accent: boolean;
  pulse: number;
  phase: number;
};

export function DriftField({ density = 0.00009, maxMotes = 150 }: { density?: number; maxMotes?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let motes: Mote[] = [];
    let raf = 0;
    let last = 0;
    let still = false;

    const make = (): Mote => {
      const depth = 0.35 + Math.random() * 0.65;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: (0.5 + Math.random() * 1.35) * depth,
        vx: (Math.random() - 0.5) * 0.07,
        vy: -0.02 - Math.random() * 0.06,
        alpha: 0.1 + Math.random() * 0.34,
        depth,
        // roughly one in nine is the accent colour, echoing the palette
        accent: Math.random() < 0.11,
        pulse: 0.0006 + Math.random() * 0.0016,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const wanted = Math.min(maxMotes, Math.round(width * height * density));
      // grow or shrink to the new size without rebuilding everything
      while (motes.length < wanted) motes.push(make());
      if (motes.length > wanted) motes.length = wanted;
      // pull any mote back inside the new bounds
      for (const m of motes) {
        if (m.x > width) m.x = Math.random() * width;
        if (m.y > height) m.y = Math.random() * height;
      }
      draw(performance.now(), 0);
    };

    const draw = (now: number, offsetY: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        const shimmer = still ? m.alpha : m.alpha * (0.62 + 0.38 * Math.sin(now * m.pulse + m.phase));
        // parallax: deeper motes drift less as the page scrolls
        const y = m.y - offsetY * m.depth * 0.16;
        ctx.beginPath();
        ctx.arc(m.x, ((y % height) + height) % height, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.accent
          ? `rgba(201, 24, 59, ${shimmer})`
          : `rgba(16, 19, 26, ${shimmer})`;
        ctx.fill();
      }
    };

    const step = (now: number) => {
      const dt = last ? Math.min(now - last, 64) : 16;
      last = now;
      const scrollY = window.scrollY || 0;
      for (const m of motes) {
        m.x += m.vx * (dt / 16);
        m.y += m.vy * (dt / 16);
        // wrap rather than bounce: bouncing reads as a wall, wrapping as depth
        if (m.y < -4) m.y = height + 4;
        if (m.x < -4) m.x = width + 4;
        if (m.x > width + 4) m.x = -4;
      }
      draw(now, scrollY);
      raf = requestAnimationFrame(step);
    };

    still = Boolean(reduced);
    resize();

    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    let onScroll: (() => void) | null = null;
    if (still) {
      // still field, but it should still sit at the right depth as you scroll
      onScroll = () => draw(performance.now(), window.scrollY || 0);
      window.addEventListener("scroll", onScroll, { passive: true });
    } else {
      raf = requestAnimationFrame(step);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      if (onScroll) window.removeEventListener("scroll", onScroll);
    };
  }, [reduced, density, maxMotes]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}
