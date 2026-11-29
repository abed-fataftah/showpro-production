import { Hero } from "../components/Hero/Hero";
import { PortfolioTeaser } from "../components/PortfolioTeaser/PortfolioTeaser";
import { Services } from "../components/Services/Services";
import { Venues } from "../components/Venues/Venues";
import { ContactBand } from "../components/ContactBand/ContactBand";
import { routeMetadata } from "../lib/seo";
export const metadata = routeMetadata("home");
export default function HomePage() {
  return (
    <>
      <Hero />
      <Services />
      <Venues />
      <PortfolioTeaser />
      <ContactBand />
    </>
  );
}