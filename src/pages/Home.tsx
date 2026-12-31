import { Hero } from "../components/Hero";
import { Ticker } from "../components/Ticker";
import { Services } from "../components/Services";
import { WorkSection } from "../components/Work";
import { Roi } from "../components/Roi";
import { Testimonials } from "../components/Testimonials";
import { FinalCta } from "../components/FinalCta";

/**
 * Home is now the pitch only — hero, tools, services, selected work, ROI,
 * testimonials, CTA. The About story lives on its own /about route.
 */
export function Home() {
  return (
    <>
      <Hero />
      <Ticker />
      <Services />
      <WorkSection stacked />
      <Roi />
      <Testimonials />
      <FinalCta />
    </>
  );
}
