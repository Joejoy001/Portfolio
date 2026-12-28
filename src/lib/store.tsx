import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  defaultContent,
  loadState,
  mergeContent,
  onStateChange,
  resetState,
  saveState,
} from "./content";
import type { SiteContent, SiteState } from "./types";
import { publishContent, seedIfEmpty, supabaseConfigured, pullRemote, triggerDeploy } from "./remote";
import { useTheme } from "./theme";
import { ensureContrast, getPalette, isHexColor, mixHex } from "./palettes";

type Ctx = {
  state: SiteState;
  content: SiteContent;
  update: (mutator: (draft: SiteContent) => void) => void;
  replace: (content: SiteContent) => void;
  reset: () => void;
  lastSaved: number | null;
  publish: () => Promise<{ ok: boolean; message: string }>;
};

const SiteCtx = createContext<Ctx | null>(null);

function applyTheme(c: SiteContent, mode: "light" | "dark") {
  const root = document.documentElement;
  const palette = getPalette(c.theme.palette);
  const tokens = mode === "dark" ? palette.dark : palette.light;
  const requestedAccent = isHexColor(c.theme.accent) ? c.theme.accent : palette.accent;
  const baseAccent = ensureContrast(requestedAccent, tokens.bg, 4.5);
  const accentFill = ensureContrast(requestedAccent, "#ffffff", 4.5);
  const accentDeep = ensureContrast(mixHex(accentFill, "#000000", 0.12), "#ffffff", 4.5);
  const accentSoft = mode === "dark"
    ? mixHex(baseAccent, tokens.bg, 0.2)
    : isHexColor(c.theme.accentSoft)
      ? c.theme.accentSoft
      : palette.accentSoft;
  const accent = ensureContrast(baseAccent, accentSoft, 4.5);
  const muted = ensureContrast(tokens.muted, accentSoft, 4.5);

  // Apply the complete semantic palette in one place. Components use these
  // role tokens instead of assuming every site is cream, white and crimson.
  const variables: Record<string, string> = {
    "--color-bg": tokens.bg,
    "--color-bg-sunk": tokens.bgSunk,
    "--color-paper": tokens.paper,
    "--color-line": tokens.line,
    "--color-ink": tokens.ink,
    "--color-ink-2": tokens.ink2,
    "--color-ink-3": tokens.ink3,
    "--color-muted": muted,
    "--color-inverse": tokens.inverse,
    "--color-inverse-fg": tokens.inverseFg,
    "--color-mint": tokens.mint,
    "--color-cream": tokens.bg,
    "--color-cream-deep": tokens.bgSunk,
    "--color-accent": accent,
    "--color-accent-2": accent,
    "--color-accent-soft": accentSoft,
    "--color-accent-deep": accentDeep,
    "--accent": accent,
    "--accent-2": accent,
    "--accent-fill": accentFill,
    "--accent-deep": accentDeep,
    "--accent-soft": accentSoft,
    "--accent-ink": "#ffffff",
    "--hairline": tokens.line,
  };

  for (const [name, value] of Object.entries(variables)) root.style.setProperty(name, value);
  root.style.setProperty("--radius-card", c.theme.radius);
  root.dataset.palette = palette.id;
  root.dataset.grain = c.theme.grain ? "true" : "false";

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", tokens.bg);
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const { theme: appearance } = useTheme();
  const [state, setState] = useState<SiteState>(() => loadState());
  const [lastSaved, setLastSaved] = useState<number | null>(null);
  const timer = useRef<number | null>(null);

  // live-sync between the admin tab and the public tab
  useEffect(() => onStateChange(() => setState(loadState())), []);

  // pull the published copy from Supabase (if configured) once on boot
  useEffect(() => {
    let alive = true;
    if (!supabaseConfigured()) return;
    (async () => {
      // first ever deploy: put the default copy in so every visitor shares it
      await seedIfEmpty(defaultContent).catch(() => false);
      const remote = await pullRemote();
      if (!alive || !remote) return;
      const local = loadState();
      // remote wins only if it is newer than what this browser has
      if (remote.updatedAt > local.updatedAt) {
        setState(remote);
        saveState(remote);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    applyTheme(state.content, appearance);
    document.title = state.content.seo.title || defaultContent.seo.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", state.content.seo.description);
  }, [state.content, appearance]);

  const commit = useCallback((next: SiteContent) => {
    const s: SiteState = { content: next, updatedAt: Date.now() };
    setState(s);
    saveState(s);
    setLastSaved(Date.now());
  }, []);

  const update = useCallback(
    (mutator: (draft: SiteContent) => void) => {
      setState((prev) => {
        const draft = structuredClone(prev.content);
        mutator(draft);
        const next: SiteState = { content: draft, updatedAt: Date.now() };
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
          saveState(next);
          setLastSaved(Date.now());
        }, 450);
        return next;
      });
    },
    [],
  );

  const replace = useCallback(
    (content: SiteContent) => commit(mergeContent(defaultContent, content)),
    [commit],
  );

  const reset = useCallback(() => {
    resetState();
    setState({ content: defaultContent, updatedAt: 0 });
  }, []);

  const publish = useCallback(async () => {
    const current: SiteState = { content: state.content, updatedAt: Date.now() };
    saveState(current);
    if (!supabaseConfigured()) {
      return {
        ok: true,
        message:
          "Saved in this browser. Add your Supabase keys in Admin → Settings to publish to every visitor.",
      };
    }
    try {
      const { uploaded, failed } = await publishContent(current);
      const hook = state.content.integrations.vercelHook;
      if (hook) await triggerDeploy(hook);
      if (failed > 0) {
        return {
          ok: true,
          message: `Published ${uploaded} image(s); ${failed} could not upload. Sign in through Supabase and check the "${"site-images"}" bucket.`,
        };
      }
      return { ok: true, message: "Published. Your live site now shows these changes." };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : "Publish failed. Check your keys.",
      };
    }
  }, [state.content]);

  const value = useMemo<Ctx>(
    () => ({ state, content: state.content, update, replace, reset, lastSaved, publish }),
    [state, update, replace, reset, lastSaved, publish],
  );

  return <SiteCtx.Provider value={value}>{children}</SiteCtx.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteCtx);
  if (!ctx) throw new Error("useSite must be used inside SiteProvider");
  return ctx;
}

/** only the content, for components that never mutate */
export function useContent() {
  return useSite().content;
}
