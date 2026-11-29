import { WhatsAppCTA } from "../WhatsAppCTA/WhatsAppCTA";
import styles from "./PhoneBar.module.css";

// Sticky WhatsApp bar below 768 px (home.md Components: Phone bar). Server component.
// global.css adds scroll-padding-bottom so it never covers a focused element (WCAG 2.4.11).
// WeChat jumps to the QR in the footer, which is on every page.
export function PhoneBar() {
  return (
    <div className={styles.bar}>
      <WhatsAppCTA size="lg" icon={false} className={styles.whatsapp} />
      <a href="#wechat" className={`btn ${styles.wechat}`}>
        WeChat
      </a>
    </div>
  );
}
