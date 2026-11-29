import * as z from "zod";
import { HERO_LOOP } from "../lib/media";

const nonEmpty = z.string().min(1);

export const siteSettingsSchema = z.strictObject({
  businessName: nonEmpty,
  whatsappNumber: nonEmpty,
  wechatId: nonEmpty.optional(),
  wechatQr: nonEmpty,
  email: nonEmpty,
  whatsappOpener: nonEmpty,
  reachLine: nonEmpty,
  tagline: nonEmpty,
});

// Drafted copy (home.md label DR): real looking text the owner has not approved yet.
// It renders normally, but `scanForPlaceholders` reports every listed key, so a
// production build stays blocked until the key is removed from `drafted`.
const drafted = <const K extends readonly [string, ...string[]]>(keys: K) => z.array(z.enum(keys)).optional();

export const heroSchema = z.strictObject({
  headline: nonEmpty,
  /** Short hero subline under the H1 (home.md `hero.lead`). */
  lead: nonEmpty,
  /** Venue types on the left of the hero proof line; the reach line sits on the right. */
  proof: nonEmpty,
  /** Long intro, no longer shown on Home; moves to About in the other pages reskin (feature 9). */
  subhead: nonEmpty,
  /** The LCP still. `src` is the JPG fallback `/media/home/hero-1920.jpg`; lib/media derives the rest. */
  image: z.strictObject({ src: nonEmpty, alt: nonEmpty }),
  /** Optional background loop (spec 0003). `src` is the 1280 px file; lib/media derives the 960 px one. Remove the key for a still only hero. */
  video: z
    .strictObject({ src: z.string().regex(HERO_LOOP, "must match /media/home/hero-loop-v<N>-1280.mp4") })
    .optional(),
  drafted: drafted(["lead", "proof", "video"]),
});

// `image.src` is the JPG fallback `/media/home/svc-<name>-1120.jpg`; lib/media `tileSources` derives the rest (spec 0002).
export const serviceSchema = z.strictObject({
  title: nonEmpty,
  description: nonEmpty,
  image: z.strictObject({ src: nonEmpty, alt: nonEmpty }),
});
export const servicesSchema = z.array(serviceSchema).min(1);
export const servicesSectionSchema = z.strictObject({ eyebrow: nonEmpty, heading: nonEmpty, closing: nonEmpty });

// Venues rows (home.md Layout 4, feature 6). `region` is the short note on the right of the row
// (hidden below 768). `image.src` is a portfolio photo `<base>-lg.jpg`; lib/media `photoSources`
// derives the WebP pair. The photo is decorative (the title carries the meaning), so it has no alt.
export const eventTypeSchema = z.strictObject({
  title: nonEmpty,
  description: nonEmpty,
  region: nonEmpty.optional(),
  image: z.strictObject({ src: nonEmpty }),
  drafted: drafted(["title", "region"]),
});
// CR-007 / D-13: exactly four event types.
export const eventTypesSchema = z.array(eventTypeSchema).length(4);
export const eventTypesSectionSchema = z.strictObject({ eyebrow: nonEmpty, intro: nonEmpty });

// BR-003 / CR-009: strict => no category. NFR-005: video requires poster.
// BR-004 / BR-007: consentConfirmed true. ACC-004 / SEO-003: non-empty alt.
// portfolio.md Data: photos carry the pixel size of their `-lg.jpg` (media-work/out/photos/manifest.json)
// so the grid can give portraits (height > width) a taller tile; videos carry their length in
// whole seconds for the "Video · m:ss" meta (schema/validate.ts checks both against the files).
const pixels = z.number().int().positive();
const photoItemSchema = z.strictObject({
  type: z.literal("photo"),
  src: nonEmpty,
  alt: nonEmpty,
  width: pixels,
  height: pixels,
  consentConfirmed: z.literal(true),
  featured: z.boolean().optional(),
});
const videoItemSchema = z.strictObject({
  type: z.literal("video"),
  src: nonEmpty,
  poster: nonEmpty,
  alt: nonEmpty,
  duration: z.number().int().positive(),
  consentConfirmed: z.literal(true),
  featured: z.boolean().optional(),
});
export const portfolioItemSchema = z.discriminatedUnion("type", [photoItemSchema, videoItemSchema]);
export const portfolioSchema = z.array(portfolioItemSchema);
// Home work teaser (feature 7). The tiles come from `portfolio`: the first five `featured` items,
// and the first must be a video (checked in schema/validate.ts).
export const portfolioTeaserSchema = z.strictObject({
  heading: nonEmpty,
  line: nonEmpty,
  drafted: drafted(["line"]),
});
// Portfolio page intro (portfolio.md Content). No eyebrow in direction A. `bandHeading` replaces the
// WhatsApp band heading on this page; it is the handoff's drafted line (DR), so it stays `drafted`.
export const portfolioIntroSchema = z.strictObject({
  heading: nonEmpty,
  lede: nonEmpty,
  bandHeading: nonEmpty,
  drafted: drafted(["bandHeading"]),
});

export const aboutSchema = z.strictObject({ heading: nonEmpty, body: nonEmpty, dualBaseLine: nonEmpty });
export const geographicReachSchema = z.strictObject({ heading: nonEmpty, body: nonEmpty });
export const credibilitySchema = z.strictObject({
  heading: nonEmpty,
  body: nonEmpty,
  points: z.array(z.strictObject({ title: nonEmpty, body: nonEmpty })).min(1),
});
export const privacySchema = z.strictObject({ heading: nonEmpty, body: nonEmpty });

// The red WhatsApp band (home.md Layout 6). `line` sits on red, so it renders at 24 px or larger.
// `reply` is the muted line under the number; the number, QR and email come from `siteSettings`.
export const contactBandSchema = z.strictObject({ heading: nonEmpty, line: nonEmpty, reply: nonEmpty });
export const contactPageSchema = z.strictObject({ heading: nonEmpty, intro: nonEmpty });

const routeSeoSchema = z.strictObject({ title: nonEmpty, description: nonEmpty, ogImage: nonEmpty });
export const seoSchema = z.strictObject({
  home: routeSeoSchema,
  portfolio: routeSeoSchema,
  about: routeSeoSchema,
  contact: routeSeoSchema,
  privacy: routeSeoSchema,
});

export const siteContentSchema = z.strictObject({
  siteSettings: siteSettingsSchema,
  hero: heroSchema,
  services: servicesSchema,
  servicesSection: servicesSectionSchema,
  eventTypes: eventTypesSchema,
  eventTypesSection: eventTypesSectionSchema,
  portfolio: portfolioSchema,
  portfolioTeaser: portfolioTeaserSchema,
  portfolioIntro: portfolioIntroSchema,
  about: aboutSchema,
  geographicReach: geographicReachSchema,
  credibility: credibilitySchema,
  privacy: privacySchema,
  contactBand: contactBandSchema,
  contactPage: contactPageSchema,
  seo: seoSchema,
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type Hero = z.infer<typeof heroSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type ServicesSection = z.infer<typeof servicesSectionSchema>;
export type EventType = z.infer<typeof eventTypeSchema>;
export type EventTypesSection = z.infer<typeof eventTypesSectionSchema>;
export type PortfolioItem = z.infer<typeof portfolioItemSchema>;
export type PortfolioTeaser = z.infer<typeof portfolioTeaserSchema>;
export type PortfolioIntro = z.infer<typeof portfolioIntroSchema>;
export type About = z.infer<typeof aboutSchema>;
export type GeographicReach = z.infer<typeof geographicReachSchema>;
export type Credibility = z.infer<typeof credibilitySchema>;
export type Privacy = z.infer<typeof privacySchema>;
export type ContactBand = z.infer<typeof contactBandSchema>;
export type ContactPage = z.infer<typeof contactPageSchema>;
export type Seo = z.infer<typeof seoSchema>;
export type SiteContent = z.infer<typeof siteContentSchema>;

// ---- Placeholder policy (CS §6.8) ----
const PLACEHOLDER_PATTERNS: readonly RegExp[] = [
  /PLACEHOLDER/i,
  /\+000 0000 0000/,
  /\[[^\]]+\]/,
];

export function isPlaceholderValue(value: string): boolean {
  return PLACEHOLDER_PATTERNS.some((re) => re.test(value));
}

export interface PlaceholderHit {
  readonly path: string;
  readonly value: string;
}

export function scanForPlaceholders(input: unknown): PlaceholderHit[] {
  const hits: PlaceholderHit[] = [];
  const walk = (node: unknown, path: string): void => {
    if (typeof node === "string") {
      if (isPlaceholderValue(node)) hits.push({ path, value: node });
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((child, i) => walk(child, path + "[" + i + "]"));
      return;
    }
    if (node !== null && typeof node === "object") {
      for (const [key, child] of Object.entries(node as Record<string, unknown>)) {
        if (key === "drafted" && Array.isArray(child)) {
          for (const k of child) hits.push({ path: path + "." + String(k), value: "DRAFTED, owner approval pending" });
          continue;
        }
        walk(child, path === "" ? key : path + "." + key);
      }
    }
  };
  walk(input, "");
  return hits;
}

export function contactShapeErrors(settings: SiteSettings): string[] {
  const errors: string[] = [];
  if (!isPlaceholderValue(settings.email) && !z.email().safeParse(settings.email).success) {
    errors.push("email is not a valid address: " + settings.email);
  }
  if (!isPlaceholderValue(settings.whatsappNumber)) {
    const digits = settings.whatsappNumber.replace(/[^\d]/g, "");
    if (digits.length < 8) errors.push("whatsappNumber is not usable: " + settings.whatsappNumber);
  }
  return errors;
}