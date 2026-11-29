import { portfolioIntro, portfolio } from "../../content/portfolio";
import { PortfolioGrid } from "../../components/PortfolioTile/PortfolioGrid";
import { ContactBand } from "../../components/ContactBand/ContactBand";
import { PageIntro } from "../../components/PageIntro/PageIntro";
import type { PortfolioItem } from "../../schema/content";
import { routeMetadata } from "../../lib/seo";
import styles from "./portfolio.module.css";

export const metadata = routeMetadata("portfolio");

// Fixed UI label for the grid list (portfolio.md: "the grid as a list").
const GRID_LABEL = "Work";

// portfolio.md count line: `{videos} videos · {photos} photos`, computed from content.
function countLine(items: readonly PortfolioItem[]): string {
  const videos = items.filter((it) => it.type === "video").length;
  const photos = items.length - videos;
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  return `${plural(videos, "video")} · ${plural(photos, "photo")}`;
}

// Portfolio page (portfolio.md, feature 8): no hero, so PageIntro gives the condensed header
// from load and the H1 bar wipe on arrival; the grid reveals on scroll.
export default function PortfolioPage() {
  return (
    <>
      <PageIntro heading={portfolioIntro.heading} lede={portfolioIntro.lede}>
        <p className={styles.count}>{countLine(portfolio)}</p>
      </PageIntro>

      <div className="container">
        <PortfolioGrid items={portfolio} label={GRID_LABEL} />
      </div>

      <div className={styles.band}>
        <ContactBand heading={portfolioIntro.bandHeading} />
      </div>
    </>
  );
}
