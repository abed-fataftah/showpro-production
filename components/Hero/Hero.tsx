import Link from "next/link";
import { hero } from "../../content/hero";
import type { Hero as HeroContent } from "../../schema/content";
import { siteSettings } from "../../content/site-settings";
import { heroLoopSources, heroSources } from "../../lib/media";
import { HeroVideo } from "../client/HeroVideo/HeroVideo";
import { WhatsAppCTA } from "../WhatsAppCTA/WhatsAppCTA";
import styles from "./Hero.module.css";

// The 16:9 still covers the hero box, so its rendered width is max(100vw, hero height × 16/9).
// Phone: height max(88vh, 600px). Wider: height clamp(640px, 100vh, 900px).
const SIZES = "(max-width: 767px) max(100vw, 157vh, 1067px), max(100vw, min(1600px, max(178vh, 1138px)))";

// Server component (home.md Layout 2). Layers: still (the LCP image) → video loop → scrims → content.
// The loop (spec 0003) is a client island rendered last, so its Pause button follows the CTAs in
// tab order; z-index in the CSS puts the video under the scrims. No <video> is server rendered.
export function Hero() {
  const img = heroSources(hero.image.src);
  // Read through the schema type: `video` is optional, and content may drop the key (spec 0003, AC-11).
  const { video }: HeroContent = hero;
  return (
    <section className={styles.hero} aria-label="Introduction" tabIndex={-1}>
      <picture>
        <source type="image/avif" srcSet={img.avifSrcSet} sizes={SIZES} />
        <source type="image/webp" srcSet={img.webpSrcSet} sizes={SIZES} />
        <img
          className={styles.still}
          src={img.jpg}
          alt={hero.image.alt}
          width={1920}
          height={1080}
          loading="eager"
          fetchPriority="high"
          data-hero-still
        />
      </picture>
      <div className={styles.scrim} aria-hidden="true" />
      <div className={styles.content}>
        <div className={`container ${styles.inner}`}>
          <span className={`slant-bar ${styles.bar}`} data-wipe="load" aria-hidden="true" />
          <h1 className={styles.h1}>{hero.headline}</h1>
          <p className={styles.lead}>{hero.lead}</p>
          <div className={styles.ctas}>
            <WhatsAppCTA size="lg" />
            <Link href="/portfolio" className="btn btn-secondary">See the work</Link>
          </div>
        </div>
      </div>
      <div className={styles.proof}>
        <div className={`container ${styles.proofRow}`}>
          <span>{hero.proof}</span>
          <span>{siteSettings.reachLine}</span>
        </div>
      </div>
      {video ? <HeroVideo sources={heroLoopSources(video.src)} /> : null}
    </section>
  );
}
