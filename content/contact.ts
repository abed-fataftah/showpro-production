import type { ContactBand, ContactPage } from "../schema/content";
// The red WhatsApp band (home.md Content). `line` is the contact intro, tidied (dash replaced by a
// full stop). The reply time is a placeholder until the owner gives it, so it blocks production.
export const contactBand = {
  heading: "Let's talk about your event.",
  line: "Tell us the date, the venue, and what you have in mind. We'll take it from there.",
  reply: "Fastest way to reach us · [PLACEHOLDER: typical reply time]",
} as const satisfies ContactBand;

export const contactPage = {
  heading: "Let's talk about your event.",
  intro: "Tell us the date, the venue, and what you have in mind — we'll take it from there. WhatsApp is the fastest way to reach us.",
} as const satisfies ContactPage;