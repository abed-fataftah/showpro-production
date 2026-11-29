import Link from "next/link";
import { privacy } from "../../content/privacy";
import { PageIntro } from "../../components/PageIntro/PageIntro";
import { routeMetadata } from "../../lib/seo";
import styles from "./privacy.module.css";

export const metadata = routeMetadata("privacy");

// Privacy (structure.md, feature 9): plain text, no band; the secondary action is Home.
export default function PrivacyPage() {
  return (
    <div className={styles.page}>
      <PageIntro heading={privacy.heading}>
        <p className={styles.body}>{privacy.body}</p>
        <Link href="/" className={`btn btn-secondary ${styles.home}`}>Back to home</Link>
      </PageIntro>
    </div>
  );
}
