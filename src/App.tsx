import { SiteProvider } from "./lib/store";
import { RouterProvider, useLocation } from "./lib/router";
import { Nav } from "./components/Nav";
import { Footer } from "./components/Footer";
import { Home } from "./pages/Home";
import { AboutPage } from "./pages/AboutPage";
import { PortfolioPage } from "./pages/PortfolioPage";
import { ProjectPage } from "./pages/ProjectPage";
import { ContactPage } from "./pages/ContactPage";
import { lazy, Suspense } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Grain, PageFade, ScrollProgress } from "./components/Chrome";

const Admin = lazy(() => import("./admin/Admin").then((m) => ({ default: m.Admin })));

function Shell() {
  const { pathname } = useLocation();

  if (pathname.startsWith("/admin")) {
    return (
      <Suspense
        fallback={
          <div className="grid min-h-screen place-items-center bg-cream">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-[var(--accent)]" />
          </div>
        }
      >
        <Admin />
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
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-cream"
      >
        Skip to content
      </a>
      <Nav />
      <ScrollProgress />
      <main id="main" className="flex-1">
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
      <SiteProvider>
        <Shell />
      </SiteProvider>
    </RouterProvider>
  );
}
