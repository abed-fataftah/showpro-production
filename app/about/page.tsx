import Link from "next/link";
import { about } from "../../content/about";
import { geographicReach } from "../../content/geographic-reach";
import { credibility } from "../../content/credibility";
import { PageIntro } from "../../components/PageIntro/PageIntro";
import { SectionHeading } from "../../components/SectionHeading/SectionHeading";
import { ContactBand } from "../../components/ContactBand/ContactBand";
import { routeMetadata } from "../../lib/seo";
import styles from "./about.module.css";

export const metadata = routeMetadata("about");

// About (structure.md, feature 9): Stage Cut intro with the dual base line beside the secondary
// action, then where we work and experience under bar headings, then the WhatsApp band at the end.
export default function AboutPage() {
  return (
    <>
      <PageIntro heading={about.heading} lede={about.body}>
        <div className={styles.introRow}>
          <p className={styles.bases}>{about.dualBaseLine}</p>
          <Link href="/portfolio" className="btn btn-secondary">See the work</Link>
        </div>
      </PageIntro>

      <section className={`container ${styles.section}`} aria-labelledby="reach-h">
        <div className={styles.split}>
          <SectionHeading bar id="reach-h" title={geographicReach.heading} />
          <p className={styles.body} data-reveal>{geographicReach.body}</p>
        </div>
      </section>

      <section className={`container ${styles.section}`} aria-labelledby="experience-h">
        <div className={styles.split}>
          <SectionHeading bar id="experience-h" title={credibility.heading} />
          <p className={styles.body} data-reveal>{credibility.body}</p>
        </div>
        <ul className={styles.points}>
          {credibility.points.map((point) => (
            <li key={point.title} className={styles.point} data-reveal>
              <span className={`slant-bar ${styles.mark}`} aria-hidden="true" />
              <h3 className={styles.pointTitle}>{point.title}</h3>
              <p className={styles.pointBody}>{point.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className={styles.band}>
        <ContactBand />
      </div>
    </>
  );
}
