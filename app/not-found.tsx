import Link from "next/link";
import { PageIntro } from "../components/PageIntro/PageIntro";
import { WhatsAppCTA } from "../components/WhatsAppCTA/WhatsAppCTA";
import styles from "./not-found.module.css";

// 404 (structure.md): a link home plus WhatsApp. Fixed UI copy, not business content.
export default function NotFound() {
  return (
    <div className={styles.page}>
      <PageIntro
        kicker="Error 404"
        heading="Page not found"
        lede="The page you were looking for doesn't exist or has moved."
      >
        <div className={styles.actions}>
          <WhatsAppCTA size="lg" />
          <Link href="/" className="btn btn-secondary">Back to home</Link>
        </div>
      </PageIntro>
    </div>
  );
}
