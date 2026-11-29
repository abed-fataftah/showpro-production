import Link from "next/link";
import { siteSettings } from "../../content/site-settings";
import { WhatsAppCTA } from "../WhatsAppCTA/WhatsAppCTA";
import { MobileMenu } from "../client/MobileMenu/MobileMenu";
import { NavLink } from "../client/NavLink/NavLink";
import styles from "./Header.module.css";

// Server component. The client JS is the small <MobileMenu /> leaf (below 768 px) and the
// <NavLink /> leaves that mark the current page.
// Transparent at the top of the page; ScrollFX sets data-scrolled on <html> past 40 px
// and the header condenses from 88 px to 72 px on --raised at 95%. A page without a hero
// renders `data-header-solid` somewhere in its content to get the condensed header from load.
export function Header() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.logo} aria-label={`${siteSettings.businessName} home`}>
          <img src="/logo/mark.png" alt="" width={218} height={232} />
        </Link>
        <nav className={styles.nav} aria-label="Main">
          <NavLink href="/portfolio" className={styles.link}>Portfolio</NavLink>
          <NavLink href="/about" className={styles.link}>About</NavLink>
          <NavLink href="/contact" className={styles.link}>Contact</NavLink>
          <WhatsAppCTA size="sm" className={styles.cta} />
        </nav>
        <MobileMenu logoLabel={`${siteSettings.businessName} home`} reachLine={siteSettings.reachLine}>
          <WhatsAppCTA size="lg" icon={false} />
        </MobileMenu>
      </div>
    </header>
  );
}
