import { useEffect, useState } from "react";

/**
 * True only on devices with a real pointer.
 *
 * Touch devices fire a synthetic `hover` on tap and then keep it stuck until
 * something else is tapped, so hover-driven motion has to be gated rather than
 * trusted. Defaults to `false` so nothing activates before the check runs, and
 * re-evaluates if the pointer type changes (e.g. a tablet with a mouse attached).
 */
export function useCanHover(): boolean {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setCanHover(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  return canHover;
}
