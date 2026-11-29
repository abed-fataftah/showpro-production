import { services, servicesSection } from "../../content/services";
import { tileSources } from "../../lib/media";
import { SectionHeading } from "../SectionHeading/SectionHeading";
import { ServicesCarousel, type CarouselItem } from "../client/ServicesCarousel/ServicesCarousel";
import styles from "./Services.module.css";

// Home services (home.md Layout 3, spec 0002). The heading stays server rendered and is passed
// into the carousel island as a slot so it shares a row with the controls.
export function Services() {
  const items: CarouselItem[] = services.map((s) => {
    const src = tileSources(s.image.src);
    return {
      title: s.title,
      description: s.description,
      image: { jpg: src.jpg, avifSrcSet: src.avifSrcSet, webpSrcSet: src.webpSrcSet, alt: s.image.alt },
    };
  });
  return (
    <section className={styles.section} aria-labelledby="services-h">
      <ServicesCarousel heading={<SectionHeading bar id="services-h" title={servicesSection.heading} />} items={items} />
      <div className="container">
        <p className={styles.closing} data-reveal>{servicesSection.closing}</p>
      </div>
    </section>
  );
}
