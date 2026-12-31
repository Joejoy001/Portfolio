import { SiteProvider } from "./lib/store";
import { ThemeProvider } from "./lib/theme";
import { RouterProvider, useLocation } from "./lib/router";
import { Nav } from "./components/Nav";
import { HomeIntro } from "./components/HomeIntro";
import { Footer } from "./components/Footer";
import { Home } from "./pages/Home";
import { AboutPage } from "./pages/AboutPage";
import { PortfolioPage } from "./pages/PortfolioPage";
import { ProjectPage } from "./pages/ProjectPage";
import { ContactPage } from "./pages/ContactPage";
import { lazy, Suspense } from "react";
import { MotionConfig } from "motion/react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Grain, PageFade, ScrollProgress } from "./components/Chrome";

/* A lazy chunk can fail to load when a deploy has replaced the hashed asset
   that this page's HTML points at (a stale tab, or a flaky network). Without
   this, the dynamic import rejects, the Suspense fallback spins forever, and
   the screen shows nothing but a spinner. Reloading once picks up the current
   HTML and its matching hashes, so we retry that way instead of hanging. */
const Admin = lazy(() =>
  import("./admin/Admin")
    .then((m) => ({ default: m.Admin }))
    .catch(() => {
      window.location.reload();
      return new Promise<never>(() => {});
    }),
);

function Shell() {
  const { pathname } = useLocation();

  if (pathname.startsWith("/admin")) {
    return (
      <Suspense
        fallback={
          <div className="grid min-h-screen place-items-center bg-cream px-6 text-center">
            <div>
              <span className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-[var(--accent)]" />
              <p className="mt-4 text-[0.82rem] text-muted">
                Loading the admin…
              </p>
              <a
                href="/#/"
                className="mt-3 inline-block text-[0.82rem] font-bold text-[var(--accent)] underline underline-offset-4"
              >
                Stuck? Back to the site
              </a>
            </div>
          </div>
        }
      >
        {/* an error here used to leave the spinner up forever with no way
            out; the boundary turns a broken admin into a readable message */}
        <ErrorBoundary>
          <Admin />
        </ErrorBoundary>
      </Suspense>
    );
  }

  let page = <Home />;
  if (pathname === "/about") page = <AboutPage />;
  else if (pathname === "/portfolio") page = <PortfolioPage />;
  else if (pathname.startsWith("/portfolio/")) page = <ProjectPage slug={pathname.replace("/portfolio/", "")} />;
  else if (pathname === "/contact") page = <ContactPage />;

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-inverse focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-inverse-fg"
      >
        Skip to content
      </a>
      {pathname === "/" && <HomeIntro />}
      <Nav />
      <ScrollProgress />
      <main id="main" className="relative z-[2] flex-1">
        <ErrorBoundary>
          <PageFade routeKey={pathname}>{page}</PageFade>
        </ErrorBoundary>
      </main>
      <Grain />
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <ThemeProvider>
        <SiteProvider>
          <Shell />
        </SiteProvider>
      </ThemeProvider>
    </RouterProvider>
  );
}
