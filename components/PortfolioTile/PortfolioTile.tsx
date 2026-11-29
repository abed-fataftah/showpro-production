import { preload } from "react-dom";
import type { PortfolioItem } from "../../schema/content";
import { photoSources, posterSources, webpSrcSet } from "../../lib/media";
import { PortfolioVideo } from "../client/PortfolioVideo/PortfolioVideo";
import styles from "./PortfolioTile.module.css";

// Photo tiles span 4 of 12 columns above 1024, 6 at 1024 and below.
const PHOTO_SIZES = "(min-width: 1025px) 34vw, 50vw";

export type TileShape = "video" | "photo" | "portrait";

/** Grid shape for an item (portfolio.md Layout): portraits are photos taller than they are wide. */
export function tileShape(item: PortfolioItem): TileShape {
  if (item.type === "video") return "video";
  return item.height > item.width ? "portrait" : "photo";
}

// One grid tile. Videos go through the spec 0001 island; photos are plain lazy images.
// `priority`: the first tile, whose poster is the page's LCP image (portfolio.md Media).
export function PortfolioTile({ item, priority = false }: { item: PortfolioItem; priority?: boolean }) {
  if (item.type === "video") {
    // Preload the JPG poster at high priority: the server rendered <video poster> and the
    // island's facade both use it, so it is fetched once and early.
    if (priority) preload(posterSources(item.poster).jpg, { as: "image", fetchPriority: "high" });
    return (
      <PortfolioVideo
        src={item.src}
        poster={item.poster}
        alt={item.alt}
        duration={item.duration}
        priority={priority}
      />
    );
  }

  const sources = photoSources(item.src);
  return (
    <picture className={styles.photo}>
      {sources.webp && <source type="image/webp" srcSet={webpSrcSet(sources)} sizes={PHOTO_SIZES} />}
      <img
        className={styles.img}
        src={sources.jpg}
        alt={item.alt}
        width={item.width}
        height={item.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}
