import type { CSSProperties } from "react";
import { credibility } from "../../content/credibility";
import { eventTypes, eventTypesSection } from "../../content/event-types";
import { photoSources, webpSrcSet } from "../../lib/media";
import { SectionHeading } from "../SectionHeading/SectionHeading";
import styles from "./Venues.module.css";

// Home Venues (home.md Layout 4, feature 6): event types and credibility points in one section on
// `--surface`. The board's numbered rows are replaced (owner preference: no numbered lists) by a
// hover reveal list: big type, and on a fine pointer a slanted venue photo wipes in behind the row.
// On touch and narrow screens the photo sits beside the title as a small slanted thumbnail.
const ROW_SIZES = "(hover: hover) and (pointer: fine) and (min-width: 768px) 100vw, 112px";

export function Venues() {
  return (
    <section className={styles.section} aria-labelledby="venues-h">
      <div className="container">
        <div className={styles.intro}>
          <SectionHeading bar id="venues-h" title={credibility.heading} />
          <p className={styles.body} data-reveal>{credibility.body}</p>
        </div>

        <p className={styles.label} id="venues-label" data-reveal>{eventTypesSection.intro}</p>
        <ul className={styles.rows} aria-labelledby="venues-label">
          {eventTypes.map((et) => {
            const src = photoSources(et.image.src);
            const webp = webpSrcSet(src);
            return (
              <li key={et.title} className={styles.row} data-reveal>
                <span className={styles.media} aria-hidden="true">
                  <picture>
                    {webp ? <source type="image/webp" srcSet={webp} sizes={ROW_SIZES} /> : null}
                    <img src={src.jpg} alt="" width={1600} height={1067} loading="lazy" decoding="async" />
                  </picture>
                </span>
                <span className={styles.title}>{et.title}</span>
                {et.region ? <span className={styles.region}>{et.region}</span> : null}
              </li>
            );
          })}
        </ul>

        <ul className={styles.points}>
          {credibility.points.map((pt, i) => (
            <li key={pt.title} className={styles.point} data-reveal style={{ "--i": i } as CSSProperties}>
              <span className={`slant-bar ${styles.pointBar}`} aria-hidden="true" />
              <h3 className={styles.pointTitle}>{pt.title}</h3>
              <p className={styles.pointBody}>{pt.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
