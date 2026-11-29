import styles from "./SectionHeading.module.css";

// The Stage Cut H2 (home.md Components): red slant bar behind, bleeding to the left screen edge,
// wiping in when ScrollFX reveals it. `bar` off gives the plain heading with no bar.
export function SectionHeading({
  title,
  as = "h2",
  id,
  bar = false,
}: {
  title: string;
  as?: "h1" | "h2";
  id?: string;
  bar?: boolean;
}) {
  const Heading = as;
  if (bar) {
    return (
      <div className={styles.barHead} data-reveal>
        <span className={`slant-bar ${styles.bar}`} aria-hidden="true" />
        <Heading className={styles.barTitle} id={id}>{title}</Heading>
      </div>
    );
  }
  return (
    <div className={styles.head} data-reveal>
      <Heading className={styles.title} id={id}>{title}</Heading>
    </div>
  );
}
