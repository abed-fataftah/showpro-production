import { contactBand, contactPage } from "../../content/contact";
import { siteSettings } from "../../content/site-settings";
import { PageIntro } from "../../components/PageIntro/PageIntro";
import { WhatsAppCTA } from "../../components/WhatsAppCTA/WhatsAppCTA";
import { CopyButton } from "../../components/client/CopyButton/CopyButton";
import { routeMetadata } from "../../lib/seo";
import styles from "./contact.module.css";

export const metadata = routeMetadata("contact");

// Contact (structure.md, feature 9): WhatsApp is the first item under the H1, with the number in
// full and the reply line; WeChat and email follow; the QR pair sits in the right column on desktop.
export default function ContactPage() {
  const waDigits = siteSettings.whatsappNumber.replace(/[^\d]/g, "");
  return (
    <>
      <PageIntro heading={contactPage.heading} lede={contactPage.intro} />

      <section className={`container ${styles.page}`} aria-label="Ways to reach us">
        <div className={styles.grid}>
          <div className={styles.channels}>
            <div className={`${styles.channel} ${styles.primary}`} data-reveal>
              <div className={styles.chTop}><h2 className={styles.chName}>WhatsApp</h2></div>
              <p className={styles.chNote}>Opens a chat with a ready to send message.</p>
              <WhatsAppCTA size="lg" className={styles.cta} />
              <div className={styles.copyRow}>
                <span className={styles.copyField}>
                  <a href={"https://wa.me/" + waDigits} target="_blank" rel="noopener noreferrer">{siteSettings.whatsappNumber}</a>
                </span>
                <CopyButton value={siteSettings.whatsappNumber} label="WhatsApp number" />
              </div>
              <p className={styles.reply}>{contactBand.reply}</p>
            </div>

            <div className={styles.channel} data-reveal>
              <div className={styles.chTop}><h2 className={styles.chName}>WeChat</h2></div>
              <p className={styles.chNote}>Scan the QR code to add us on WeChat.</p>
            </div>

            <div className={styles.channel} data-reveal>
              <div className={styles.chTop}><h2 className={styles.chName}>Email</h2></div>
              <div className={styles.copyRow}>
                <span className={styles.copyField}>
                  <a href={"mailto:" + siteSettings.email}>{siteSettings.email}</a>
                </span>
                <CopyButton value={siteSettings.email} label="Email address" />
              </div>
            </div>
          </div>

          <div className={styles.qrCol} data-reveal>
            <p className={styles.desktopNote}>On a computer? Scan to start on your phone.</p>
            <div className={styles.qrPair}>
              <figure className={styles.qr}>
                <img className={styles.code} src="/qr/whatsapp-qr.png" alt="WhatsApp QR code to chat with Showpro Production" width={240} height={240} loading="lazy" />
                <figcaption className={styles.cap}>WhatsApp · scan to chat</figcaption>
              </figure>
              <figure className={styles.qr}>
                <img className={styles.code} src={siteSettings.wechatQr} alt="WeChat QR code to add Showpro Production" width={240} height={240} loading="lazy" />
                <figcaption className={styles.cap}>WeChat · scan to add</figcaption>
              </figure>
            </div>
            <p className={styles.privacyNote}>No form. No data stored. Anything you share when you message us is used only to reply.</p>
          </div>
        </div>
      </section>
    </>
  );
}
