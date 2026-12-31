import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const INTRO_STORAGE_KEY = "ayomide.home-intro.seen.v1";
const FULL_COVER_PATH = "M 0 0 H 100 V 100 Q 50 100 0 100 Z";
const ARCHED_COVER_PATH = "M 0 0 H 100 V 100 Q 50 40 0 100 Z";
const EXIT_EASE = [0.76, 0, 0.24, 1] as const;

// Keep the intro one-time even when browser storage is unavailable or the
// homepage is mounted again through the in-app hash router.
let introClaimedThisPage = false;

function shouldShowIntro() {
  if (typeof window === "undefined" || introClaimedThisPage) return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;

  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== "seen";
  } catch {
    return true;
  }
}

/** A one-time homepage cover, intentionally skipped for reduced-motion users. */
export function HomeIntro() {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(shouldShowIntro);
  const [wordVisible, setWordVisible] = useState(true);
  const [coverExiting, setCoverExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (reducedMotion) {
      setVisible(false);
      return;
    }

    introClaimedThisPage = true;
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, "seen");
    } catch {
      // The module-level guard still prevents repeats during this page visit.
    }

    const wordTimer = window.setTimeout(() => setWordVisible(false), 2000);
    const coverTimer = window.setTimeout(() => setCoverExiting(true), 2220);
    const removeTimer = window.setTimeout(() => setVisible(false), 3040);

    return () => {
      window.clearTimeout(wordTimer);
      window.clearTimeout(coverTimer);
      window.clearTimeout(removeTimer);
    };
  }, [reducedMotion, visible]);

  if (!visible) return null;

  return (
    <div className={`fixed inset-0 z-[100] ${coverExiting ? "pointer-events-none" : "pointer-events-auto"}`}>
      <motion.svg
        aria-hidden="true"
        initial={false}
        animate={{ y: coverExiting ? "-100%" : "0%" }}
        transition={{ duration: coverExiting ? 0.8 : 0, ease: EXIT_EASE }}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <motion.path
          initial={false}
          d={FULL_COVER_PATH}
          animate={{ d: coverExiting ? ARCHED_COVER_PATH : FULL_COVER_PATH }}
          transition={{ duration: coverExiting ? 0.8 : 0, ease: EXIT_EASE }}
          fill="#0F0F0F"
        />
      </motion.svg>

      <motion.div
        role="status"
        aria-label="Loading portfolio"
        className="absolute inset-0 grid place-items-center"
        animate={{ opacity: wordVisible ? 1 : 0 }}
        transition={{ duration: wordVisible ? 0 : 0.2, ease: "easeOut" }}
      >
        <span aria-hidden="true" className="flex items-center gap-[0.34em] font-sans text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-white">
          {[..."LOADING"].map((letter, index) => (
            <motion.span
              key={`${letter}-${index}`}
              className="inline-block"
              initial={{ opacity: 0.18 }}
              animate={wordVisible ? { opacity: [0.18, 1, 0.18] } : { opacity: 0 }}
              transition={
                wordVisible
                  ? { duration: 0.9, ease: "easeInOut", delay: index * 0.11, repeat: Infinity }
                  : { duration: 0.18, ease: "easeOut" }
              }
            >
              {letter}
            </motion.span>
          ))}
        </span>
      </motion.div>
    </div>
  );
}
