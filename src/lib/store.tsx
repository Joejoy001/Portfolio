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

function applyTheme(c: SiteContent) {
  const root = document.documentElement;
  root.style.setProperty("--accent", c.theme.accent);
  root.style.setProperty("--accent-soft", c.theme.accentSoft);
  root.style.setProperty("--radius-card", c.theme.radius);
  // The browser chrome colour belongs to the theme, not to the site content.
  // ThemeProvider (src/lib/theme.tsx) owns it now, so setting it here would
  // overwrite a dark-mode visitor's chrome with light cream on every content
  // load. Deliberately left to the theme layer.
}

export function SiteProvider({ children }: { children: ReactNode }) {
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
    applyTheme(state.content);
    document.title = state.content.seo.title || defaultContent.seo.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", state.content.seo.description);
  }, [state.content]);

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
