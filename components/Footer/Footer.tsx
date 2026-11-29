import Link from "next/link";
import { siteSettings } from "../../content/site-settings";
import { whatsappHref } from "../../lib/whatsapp";
import styles from "./Footer.module.css";

// Fixed UI label (home.md Content: "WeChat line").
const WECHAT_LINE = "On WeChat? Scan to add us.";

// Four columns (home.md Layout 7): brand, pages, channels, reach plus the WeChat QR.
// Two columns below 768 px with the brand across both.
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logo} aria-label={`${siteSettings.businessName} home`}>
              <img src="/logo/mark.png" alt="" width={218} height={232} loading="lazy" />
            </Link>
            <p className={styles.tagline}>{siteSettings.tagline}</p>
          </div>

          <nav aria-label="Footer">
            <ul className={styles.list}>
              <li><Link href="/portfolio">Portfolio</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
            </ul>
          </nav>

          <ul className={styles.list}>
            <li><a href={whatsappHref()} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            <li><a href="#wechat">WeChat</a></li>
            <li><a href={"mailto:" + siteSettings.email} className={styles.email}>{siteSettings.email}</a></li>
          </ul>

          <div className={styles.reach}>
            <p className={styles.reachLine}>{siteSettings.reachLine}</p>
            <figure className={styles.qr} id="wechat">
              <img src={siteSettings.wechatQr} alt={`WeChat QR code to add ${siteSettings.businessName}`} width={96} height={96} loading="lazy" />
              <figcaption>{WECHAT_LINE}</figcaption>
            </figure>
          </div>
        </div>
        <p className={styles.copy}>© {year} {siteSettings.businessName}</p>
      </div>
    </footer>
  );
}
