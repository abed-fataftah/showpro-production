import type { ReactNode } from "react";
import styles from "./PageIntro.module.css";

// The Stage Cut page intro for every page without a hero (portfolio.md Layout 1, reused by
// About, Contact, Privacy and 404 in feature 9). The red bar sits behind the H1 and wipes in once
// on arrival; the H1, lede and anything in `children` lift in after it (CSS only, so it runs and
// ends visible without JS). `data-header-solid` gives these pages the condensed header from load.
export function PageIntro({
  heading,
  lede,
  kicker,
  children,
}: {
  heading: string;
  lede?: string;
  /** Short caps line above the H1 (the 404 code). */
  kicker?: string;
  /** Extra lines or actions under the lede (count line, buttons). */
  children?: ReactNode;
}) {
  return (
    <section className={`container ${styles.intro}`} data-header-solid>
      {kicker ? <p className={styles.kicker}>{kicker}</p> : null}
      <div className={styles.h1wrap}>
        <span className={`slant-bar ${styles.bar}`} data-wipe="load" aria-hidden="true" />
        <h1 className={styles.h1}>{heading}</h1>
      </div>
      {lede ? <p className={styles.lede}>{lede}</p> : null}
      {children ? <div className={styles.extra}>{children}</div> : null}
    </section>
  );
}
