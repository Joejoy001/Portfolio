import { Hero } from "../components/Hero";
import { Ticker } from "../components/Ticker";
import { About } from "../components/About";
import { Services } from "../components/Services";
import { WorkSection } from "../components/Work";
import { Roi } from "../components/Roi";
import { Testimonials } from "../components/Testimonials";
import { FinalCta } from "../components/FinalCta";

export function Home() {
  return (
    <>
      <Hero />
      <Ticker />
      <About />
      <Services />
      <WorkSection />
      <Roi />
      <Testimonials />
      <FinalCta />
    </>
  );
}
