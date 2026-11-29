import { contactBand } from "../../content/contact";
import { siteSettings } from "../../content/site-settings";
import { WhatsAppCTA } from "../WhatsAppCTA/WhatsAppCTA";
import styles from "./ContactBand.module.css";

// Fixed UI labels (home.md Content: "WeChat line").
const WECHAT_LINE = "On WeChat? Scan to add us.";

// The red WhatsApp band (home.md Layout 6, feature 7): a red field cut on its right edge with the
// H2 and the line, then a side with the button, the number and reply line, the WeChat QR and email.
// Two columns at 1024 and up; stacked below. `heading` overrides the H2 (Portfolio uses its own).
export function ContactBand({ heading = contactBand.heading }: { heading?: string } = {}) {
  return (
    <section className={styles.section} aria-labelledby="band-h">
      <div className={styles.band}>
        <div className={styles.red}>
          <h2 className={styles.heading} id="band-h" data-reveal>{heading}</h2>
          <p className={styles.line} data-reveal>{contactBand.line}</p>
        </div>

        <div className={styles.side} data-reveal>
          <WhatsAppCTA size="lg" className={styles.cta} />
          <p className={styles.number}>
            WhatsApp <strong>{siteSettings.whatsappNumber}</strong>
            <span className={styles.reply}>{contactBand.reply}</span>
          </p>
          <figure className={styles.qr}>
            <img
              src={siteSettings.wechatQr}
              alt={`WeChat QR code to add ${siteSettings.businessName}`}
              width={96}
              height={96}
              loading="lazy"
            />
            <figcaption className={styles.qrText}>
              {WECHAT_LINE}
              <span>
                Email: <a href={"mailto:" + siteSettings.email} className={styles.email}>{siteSettings.email}</a>
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
