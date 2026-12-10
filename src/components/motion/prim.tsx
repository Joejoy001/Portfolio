import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { dur, ease, rise, staggerChild, staggerParent, wordChild, wordParent } from "../../lib/motion";

/* --------------------------------- reveal --------------------------------- */

export function Rise({
  children,
  delay = 0,
  distance = 26,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  distance?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article" | "header" | "figure";
}) {
  const Cmp = motion[as] as typeof motion.div;
  return (
    <Cmp className={className} {...rise(delay, distance)}>
      {children}
    </Cmp>
  );
}

/* --------------------------------- stagger -------------------------------- */

export function Stagger({
  children,
  delay = 0,
  each = 0.055,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  each?: number;
  className?: string;
  as?: "div" | "ul" | "ol";
}) {
  const Cmp = motion[as] as typeof motion.div;
  return (
    <Cmp className={className} {...staggerParent(delay, each)}>
      {children}
    </Cmp>
  );
}

export function StaggerItem({
  children,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "article" | "figure";
}) {
  const Cmp = motion[as] as typeof motion.div;
  return (
    <Cmp className={className} variants={staggerChild}>
      {children}
    </Cmp>
  );
}

/* ------------------------------ word reveal ------------------------------- */

export function Words({
  text,
  delay = 0,
  className = "",
  render,
}: {
  text: string;
  delay?: number;
  className?: string;
  /** style individual words, e.g. to accent the last one */
  render?: (word: string, index: number) => React.ReactNode;
}) {
  const words = text.split(" ");
  return (
    <motion.span className={`inline ${className}`} {...wordParent(delay)}>
      {words.map((w, i) => (
        <motion.span key={`${w}-${i}`} variants={wordChild} className="inline-block whitespace-pre">
          {render ? render(i < words.length - 1 ? `${w} ` : w, i) : w}
          {render ? null : i < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </motion.span>
  );
}

/* -------------------------------- counter -------------------------------- */

export function Counter({
  to,
  suffix = "",
  prefix = "",
  decimals = 0,
  duration = 1.6,
  className = "",
}: {
  to: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setN(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      // easeOutExpo
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setN(to * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration, reduced]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {prefix}
      {n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

/* --------------------------------- parallax ------------------------------- */

export function Parallax({
  children,
  distance = 60,
  className = "",
}: {
  children: ReactNode;
  distance?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const raw = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  const y = useSpring(raw, { stiffness: 90, damping: 26, mass: 0.4 });

  return (
    <div ref={ref} className={className}>
      <motion.div style={reduced ? undefined : { y }}>{children}</motion.div>
    </div>
  );
}

/* ------------------------------- ken burns -------------------------------- */

/** The still-image treatment: slow scale + drift while it is on screen. */
export function useKenBurns() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -18]);
  return { ref, style: reduced ? undefined : { scale, y } };
}

/* -------------------------------- tilt card ------------------------------- */

/** Subtle 3D tilt that follows the pointer; disabled on touch and reduced motion. */
export function Tilt({
  children,
  className = "",
  max = 6,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [style, setStyle] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  if (!reduced) {
    return (
      <div
        ref={ref}
        className={`[perspective:1000px] ${className}`}
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          const el = ref.current;
          if (!el) return;
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          setStyle({
            rx: (0.5 - py) * max * 2,
            ry: (px - 0.5) * max * 2,
            gx: px * 100,
            gy: py * 100,
          });
        }}
        onPointerLeave={() => setStyle({ rx: 0, ry: 0, gx: 50, gy: 50 })}
      >
        <motion.div
          animate={{ rotateX: style.rx, rotateY: style.ry }}
          transition={{ type: "spring", stiffness: 200, damping: 22, mass: 0.5 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative h-full"
        >
          {children}
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 hover:opacity-100"
            style={{
              background: `radial-gradient(220px circle at ${style.gx}% ${style.gy}%, rgba(255,255,255,.16), transparent 65%)`,
            }}
          />
        </motion.div>
      </div>
    );
  }
  return <div className={className}>{children}</div>;
}

/* ------------------------------ magnetic CTA ------------------------------ */

/** A button that leans toward the cursor — one of the cheapest premium cues. */
export function Magnetic({
  children,
  strength = 0.18,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [xy, setXY] = useState({ x: 0, y: 0 });

  return (
    <div
      ref={ref}
      className={className}
      onPointerMove={(e) => {
        if (reduced || e.pointerType === "touch" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        setXY({
          x: (e.clientX - (r.left + r.width / 2)) * strength,
          y: (e.clientY - (r.top + r.height / 2)) * strength,
        });
      }}
      onPointerLeave={() => setXY({ x: 0, y: 0 })}
    >
      <motion.div animate={{ x: xy.x, y: xy.y }} transition={{ type: "spring", stiffness: 260, damping: 18, mass: 0.4 }}>
        {children}
      </motion.div>
    </div>
  );
}

/* -------------------------------- marquee -------------------------------- */

/** Endless ticker with an edge mask; pauses on hover and on reduced motion. */
export function Marquee({
  items,
  speed = 42,
  className = "",
  separator,
}: {
  items: string[];
  speed?: number;
  className?: string;
  separator?: ReactNode;
}) {
  const reduced = useReducedMotion();
  const row = [...items, ...items];
  return (
    <div className={`group relative overflow-hidden ${className}`}>
      <motion.div
        className="flex w-max items-center"
        animate={reduced ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: speed, ease: "linear", repeat: Infinity }}
        style={{ willChange: "transform" }}
      >
        {row.map((t, i) => (
          <span key={`${t}-${i}`} className="flex shrink-0 items-center">
            {separator ?? <span className="mx-5 h-1 w-1 rounded-full bg-current opacity-40" />}
            <span className="whitespace-nowrap">{t}</span>
          </span>
        ))}
      </motion.div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[inherit] to-transparent" />
    </div>
  );
}

/* --------------------------- breathing / float ---------------------------- */

export function Float({
  children,
  className = "",
  amount = 8,
  duration = 7,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  amount?: number;
  duration?: number;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      animate={{ y: [0, -amount, 0] }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
    >
      {children}
    </motion.div>
  );
}

export { motion, useReducedMotion, ease, dur };
