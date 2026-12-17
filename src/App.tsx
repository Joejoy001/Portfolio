import { SiteProvider } from "./lib/store";
import { ThemeProvider } from "./lib/theme";
import { Link, RouterProvider, useLocation } from "./lib/router";
import { RouteSeo } from "./components/RouteSeo";
import { Nav } from "./components/Nav";
import { Footer } from "./components/Footer";
import { Home } from "./pages/Home";
import { AboutPage } from "./pages/AboutPage";
import { PortfolioPage } from "./pages/PortfolioPage";
import { ProjectPage } from "./pages/ProjectPage";
import { ContactPage } from "./pages/ContactPage";
import { ServiceLandingPage, ServicesHubPage } from "./pages/ServicesPage";
import { getServiceLanding } from "./lib/servicePages";
import { lazy, Suspense } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { DriftField, Grain, PageFade, ScrollProgress } from "./components/Chrome";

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

function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <section className="container-x grid min-h-[70vh] content-center py-24 text-center">
      <p className="eyebrow text-muted">404 · Page not found</p>
      <h1 className="display mx-auto mt-3 max-w-2xl text-[clamp(2.2rem,5vw,3.8rem)] text-ink">
        This page isn’t here.
      </h1>
      <p className="mx-auto mt-4 max-w-lg text-[1rem] leading-relaxed text-muted">
        The address <code className="font-mono text-[0.9em]">{pathname}</code> may have changed or may be incorrect.
      </p>
      <Link
        to="/"
        className="mx-auto mt-7 inline-flex items-center justify-center rounded-full bg-[var(--accent-fill)] px-5 py-3 text-[0.9rem] font-bold text-white"
      >
        Back to the homepage
      </Link>
    </section>
  );
}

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
                href="/"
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
  else if (pathname === "/services") page = <ServicesHubPage />;
  else if (pathname.startsWith("/services/")) {
    const service = getServiceLanding(pathname.slice("/services/".length));
    page = service ? <ServiceLandingPage service={service} /> : <NotFoundPage />;
  } else if (pathname === "/portfolio") page = <PortfolioPage />;
  else if (pathname.startsWith("/portfolio/")) page = <ProjectPage slug={pathname.slice("/portfolio/".length)} />;
  else if (pathname === "/contact") page = <ContactPage />;
  else if (pathname !== "/") page = <NotFoundPage />;

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-inverse focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-inverse-fg"
      >
        Skip to content
      </a>
      <DriftField />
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
          <RouteSeo />
          <Shell />
        </SiteProvider>
      </ThemeProvider>
    </RouterProvider>
  );
}
