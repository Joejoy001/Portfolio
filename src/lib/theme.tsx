import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * Light / dark appearance choice.
 *
 * This provider remembers the visitor's mode and applies it before paint.
 * SiteProvider combines that mode with the admin-selected palette and writes
 * the complete semantic colour tokens to <html>; components only use roles.
 */

export type Theme = "light" | "dark";

const STORAGE_KEY = "ayomide.theme.v1";

/** The colour the browser paints its own chrome with, per theme. Keep these
 *  in step with `--color-bg` in index.css. */
const CHROME: Record<Theme, string> = {
  light: "#faf9f6",
  dark: "#000000",
};

type Ctx = {
  theme: Theme;
  /** true once the user has made an explicit choice (vs. following the OS) */
  explicit: boolean;
  setTheme: (t: Theme) => void;
  toggle: () => void;
};

const ThemeContext = createContext<Ctx | null>(null);

function systemPrefers(): Theme {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStored(): Theme | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    // private mode, or storage disabled — fall back to the OS
    return null;
  }
}

function apply(theme: Theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const paletteBackground = getComputedStyle(root).getPropertyValue("--color-bg").trim();
    meta.setAttribute("content", paletteBackground || CHROME[theme]);
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Initial value order matters:
  //  1. the stored choice, if there is one — the inline script in index.html
  //     has already applied it, so this just agrees with what is painted;
  //  2. otherwise the `data-theme` attribute, which the same script set from
  //     the OS preference;
  //  3. otherwise light, for SSR and for the no-attribute edge case.
  // Reading storage first (rather than the attribute alone) matters when the
  // provider remounts inside a live document whose attribute is stale.
  const [theme, setThemeState] = useState<Theme>(() => {
    const stored = readStored();
    if (stored) return stored;
    if (typeof document === "undefined") return "light";
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  });

  const [explicit, setExplicit] = useState<boolean>(() => readStored() !== null);

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    setExplicit(true);
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch {
      // nothing to do; the choice just will not persist
    }
    apply(t);
  }, []);

  const toggle = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  useEffect(() => {
    apply(theme);
  }, [theme]);

  // Follow the OS while the visitor has not chosen for themselves. Once they
  // have, their choice wins — including across reloads.
  useEffect(() => {
    if (explicit || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const next = mq.matches ? "dark" : "light";
      setThemeState(next);
      apply(next);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [explicit]);

  const value = useMemo(() => ({ theme, explicit, setTheme, toggle }), [theme, explicit, setTheme, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
