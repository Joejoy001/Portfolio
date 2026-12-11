import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/* ---------------------------------------------------------------------------
   Tiny hash router. Hash routing means deep links work on any static host
   (Vercel, GitHub Pages, a plain file server) with zero server config.
--------------------------------------------------------------------------- */

type RouterValue = {
  pathname: string;
  hash: string;
  navigate: (to: string) => void;
};

const RouterCtx = createContext<RouterValue | null>(null);

function parse(): { pathname: string; hash: string } {
  const raw = window.location.hash.replace(/^#/, "") || "/";

  // A bare "#book-call" is an in-page anchor, not a route. Treating it as one
  // used to resolve to "/book-call", match no page, and silently fall back to
  // Home — so "Prefer to talk? Book a call" bounced people to the homepage.
  if (raw && !raw.startsWith("/")) return { pathname: "(anchor)", hash: raw };

  const [pathPart, anchor = ""] = raw.split("#");
  const pathname = pathPart.startsWith("/") ? pathPart || "/" : `/${pathPart}`;
  return { pathname, hash: anchor };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState(parse);

  useEffect(() => {
    const onHash = () => {
      const next = parse();
      // an anchor jump keeps the current page; only a real route change re-renders
      setRoute((prev) => (next.pathname === "(anchor)" ? { ...prev, hash: next.hash } : next));
      if (next.hash) {
        // wait one frame so the target page is mounted
        requestAnimationFrame(() => {
          const el = document.getElementById(next.hash);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
          else window.scrollTo({ top: 0, behavior: "auto" });
        });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = useCallback((to: string) => {
    if (window.location.hash.replace(/^#/, "") === to) {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      return;
    }
    window.location.hash = to;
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
  ...rest
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick">) {
  const { navigate } = useLocation();
  const href = `#${to}`;
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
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
