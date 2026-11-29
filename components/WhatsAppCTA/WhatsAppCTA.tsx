import { whatsappHref } from "../../lib/whatsapp";

// Fixed site-wide primary action label (D-09 / P3-7) - functional UI copy, not business content.
const LABEL = "Chat on WhatsApp";

type Props = {
  /** "sm" for the header, "lg" for hero, bands and the contact page. */
  size?: "sm" | "lg";
  /** Chat bubble icon before the label (home.md boards); off in the menu and phone bar. */
  icon?: boolean;
  className?: string;
};

// Uses the global base button classes from styles/global.css (Stage Cut foundation).
export function WhatsAppCTA({ size = "sm", icon = true, className }: Props) {
  const cls = ["btn", "btn-primary", size === "sm" ? "btn-sm" : "", className ?? ""].filter(Boolean).join(" ");
  return (
    <a className={cls} href={whatsappHref()} target="_blank" rel="noopener noreferrer">
      {icon ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
          <path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z" />
        </svg>
      ) : null}
      {LABEL}
    </a>
  );
}
