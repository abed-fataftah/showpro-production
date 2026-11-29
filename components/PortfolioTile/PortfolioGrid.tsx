import type { CSSProperties } from "react";
import type { PortfolioItem } from "../../schema/content";
import { PortfolioTile, tileShape } from "./PortfolioTile";
import styles from "./PortfolioTile.module.css";

// Portfolio grid (portfolio.md Layout, feature 8): 12 columns with fixed row heights and dense
// packing. Videos span 8 × 2 with a slanted right edge, photos 4 × 2, portraits 4 × 3; the
// spans step down at 1024 and 390 in the CSS. Content order is the grid order.
export function PortfolioGrid({ items, label }: { items: readonly PortfolioItem[]; label: string }) {
  return (
    <ul className={styles.grid} aria-label={label}>
      {items.map((item, i) => (
        <li
          key={item.src}
          className={`${styles.cell} ${styles[tileShape(item)]}`}
          data-reveal
          // Stagger within a row (roughly three tiles), so a row lifts in left to right.
          style={{ "--i": i % 3 } as CSSProperties}
        >
          <PortfolioTile item={item} priority={i === 0} />
        </li>
      ))}
    </ul>
  );
}
