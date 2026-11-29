import type { CSSProperties } from "react";
import Link from "next/link";
import { portfolio, portfolioTeaser } from "../../content/portfolio";
import { photoSources, posterSources, webpSrcSet } from "../../lib/media";
import type { PortfolioItem } from "../../schema/content";
import { SectionHeading } from "../SectionHeading/SectionHeading";
import styles from "./PortfolioTeaser.module.css";

// Fixed UI label (home.md Content: "work CTA").
const CTA = "See all the work";

// Home grid at 1440: big tile left over both rows, then a 2 × 2 block. Below 1024: big tile on top.
const SIZES_BIG = "(min-width: 1025px) 42vw, 100vw";
const SIZES_SMALL = "(min-width: 1025px) 30vw, 50vw";

// Home work teaser (home.md Layout 5, feature 7): the first five featured portfolio items, the first
// a video (schema/validate.ts enforces both). Home never plays video: every tile links to /portfolio.
export function PortfolioTeaser() {
  const items = (portfolio as readonly PortfolioItem[]).filter((it) => it.featured).slice(0, 5);
  return (
    <section id="work" className={styles.section} aria-labelledby="work-h">
      <div className="container">
        <div className={styles.head}>
          <div className={styles.intro}>
            <SectionHeading bar id="work-h" title={portfolioTeaser.heading} />
            <p className={styles.line} data-reveal>{portfolioTeaser.line}</p>
          </div>
          <Link href="/portfolio" className={`btn btn-secondary ${styles.cta}`} data-reveal>{CTA}</Link>
        </div>

        <ul className={styles.grid}>
          {items.map((item, i) => (
            <li
              key={item.src}
              className={i === 0 ? `${styles.cell} ${styles.big}` : styles.cell}
              data-reveal
              style={{ "--i": i } as CSSProperties}
            >
              <WorkTile item={item} big={i === 0} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function WorkTile({ item, big }: { item: PortfolioItem; big: boolean }) {
  const isVideo = item.type === "video";
  const src = isVideo ? posterSources(item.poster) : photoSources(item.src);
  const webp = webpSrcSet(src);
  return (
    <Link href="/portfolio" className={styles.tile}>
      {/* The slant lives on this inner box, so the link's focus ring is never clipped. */}
      <span className={big ? `${styles.media} slant-right` : styles.media}>
        <picture>
          {webp ? <source type="image/webp" srcSet={webp} sizes={big ? SIZES_BIG : SIZES_SMALL} /> : null}
          <img
            className={styles.img}
            src={src.jpg}
            alt={item.alt}
            width={isVideo ? 1280 : 1600}
            height={isVideo ? 720 : 1067}
            loading="lazy"
            decoding="async"
          />
        </picture>
        {isVideo ? (
          <span className={big ? `${styles.play} ${styles.playBig}` : styles.play} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor" focusable="false"><path d="M7 4l13 8-13 8z" /></svg>
          </span>
        ) : null}
      </span>
      {isVideo ? <span className="visually-hidden">, video, watch it on the portfolio page</span> : null}
    </Link>
  );
}
