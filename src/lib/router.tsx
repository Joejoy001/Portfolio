import { createContext, useCallback, useContext, useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";

/* ---------------------------------------------------------------------------
   Small History API router.

   Public pages use real paths (/about, /portfolio/...) so search engines,
   social crawlers and people can address each page independently. Legacy
   hash-routes (/#/about) are still read and immediately cleaned up, so old
   bookmarks and OAuth callbacks keep working during the migration.
--------------------------------------------------------------------------- */

type RouterValue = {
  pathname: string;
  hash: string;
  navigate: (to: string) => void;
};

type Route = { pathname: string; hash: string };

const RouterCtx = createContext<RouterValue | null>(null);

function normalizePath(pathname: string) {
  const clean = pathname.replace(/\/+$/, "");
  return clean || "/";
}

function parseLocation(location: URL): Route {
  // Older versions stored the route itself in the hash (/#/portfolio). Treat
  // it as a real path so existing links continue to open the right page.
  if (location.hash.startsWith("#/")) {
    const legacy = new URL(location.hash.slice(1), location.origin);
    return { pathname: normalizePath(legacy.pathname), hash: legacy.hash.slice(1) };
  }

  return {
    pathname: normalizePath(location.pathname),
    hash: location.hash.replace(/^#/, ""),
  };
}

function scrollToHash(hash: string) {
  // Wait for React to mount the destination section after a route change.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      let id = hash;
      try {
        id = decodeURIComponent(hash);
      } catch {
        // Keep the literal hash if it contains a malformed escape sequence.
      }
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else window.scrollTo({ top: 0, behavior: "auto" });
    }),
  );
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "auto" });
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => parseLocation(new URL(window.location.href)));

  useEffect(() => {
    // Replace old fragment-based routes with their clean URL. This also keeps
    // Supabase OAuth redirects that still return to /#/admin functional.
    if (window.location.hash.startsWith("#/")) {
      const legacy = new URL(window.location.hash.slice(1), window.location.origin);
      const cleanUrl = `${legacy.pathname}${legacy.search}${legacy.hash}`;
      window.history.replaceState(window.history.state, "", cleanUrl);
    }

    const syncFromBrowser = () => {
      const next = parseLocation(new URL(window.location.href));
      setRoute(next);
      if (next.hash) scrollToHash(next.hash);
      else scrollToTop();
    };

    window.addEventListener("popstate", syncFromBrowser);
    window.addEventListener("hashchange", syncFromBrowser);
    return () => {
      window.removeEventListener("popstate", syncFromBrowser);
      window.removeEventListener("hashchange", syncFromBrowser);
    };
  }, []);

  const navigate = useCallback((to: string) => {
    const destination = new URL(to, window.location.origin);
    const next = parseLocation(destination);
    const current = parseLocation(new URL(window.location.href));
    const nextUrl = `${destination.pathname}${destination.search}${destination.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (nextUrl !== currentUrl) window.history.pushState(null, "", nextUrl);
    setRoute(next);

    if (next.hash) scrollToHash(next.hash);
    else if (next.pathname !== current.pathname || current.hash) scrollToTop();
  }, []);

  const value = useMemo(
    () => ({ pathname: route.pathname, hash: route.hash, navigate }),
    [route.pathname, route.hash, navigate],
  );

  return <RouterCtx.Provider value={value}>{children}</RouterCtx.Provider>;
}

export function useLocation() {
  const ctx = useContext(RouterCtx);
  if (!ctx) throw new Error("useLocation must be used inside RouterProvider");
  return ctx;
}

export function Link({
  to,
  children,
  className = "",
  onClick,
  target,
  ...rest
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick">) {
  const { navigate } = useLocation();
  return (
    <a
      href={to}
      target={target}
      className={className}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        // Preserve normal browser behavior for new tabs, downloads and
        // modifier-clicks; only plain same-tab navigation uses the router.
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          target === "_blank"
        ) return;
        e.preventDefault();
        onClick?.();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
