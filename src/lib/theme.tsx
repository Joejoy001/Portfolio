import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * Light / dark appearance preference.
 *
 * New visitors get the site's charcoal-first default; an explicit choice is
 * saved so the optional light appearance can still be kept across visits.
 */

export type Theme = "light" | "dark";

const STORAGE_KEY = "ayomide.theme.v1";

/** The colour the browser paints its own chrome with, per appearance mode. */
const CHROME: Record<Theme, string> = {
  light: "#faf9f6",
  dark: "#0f0f0f",
};

type Ctx = {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggle: () => void;
};

const ThemeContext = createContext<Ctx | null>(null);

function readStored(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    // private mode, or storage disabled — fall back to the site's dark default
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
  const [theme, setThemeState] = useState<Theme>(() => readStored() ?? "dark");

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // nothing to do; the choice just will not persist
    }
    apply(next);
  }, []);

  const toggle = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  useEffect(() => {
    apply(theme);
  }, [theme]);

  const value = useMemo(() => ({ theme, setTheme, toggle }), [theme, setTheme, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
