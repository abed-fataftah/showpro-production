import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { allPaths, heroLoopSources, heroSources, photoSources, posterSources, tileSources } from "../lib/media";
import {
  siteContentSchema,
  scanForPlaceholders,
  contactShapeErrors,
  type SiteContent,
} from "./content";
import { jpegSize, mp4Duration } from "./probe";

import { siteSettings } from "../content/site-settings";
import { hero } from "../content/hero";
import { services, servicesSection } from "../content/services";
import { eventTypes, eventTypesSection } from "../content/event-types";
import { portfolio, portfolioTeaser, portfolioIntro } from "../content/portfolio";
import { about } from "../content/about";
import { geographicReach } from "../content/geographic-reach";
import { credibility } from "../content/credibility";
import { privacy } from "../content/privacy";
import { contactBand, contactPage } from "../content/contact";
import { seo } from "../content/seo";

type BuildMode = "preview" | "production";
const mode: BuildMode = process.env.SITE_BUILD_MODE === "production" ? "production" : "preview";

const raw = {
  siteSettings, hero,
  services, servicesSection,
  eventTypes, eventTypesSection,
  portfolio, portfolioTeaser, portfolioIntro,
  about, geographicReach, credibility, privacy,
  contactBand, contactPage, seo,
};

const parsed: SiteContent = siteContentSchema.parse(raw);

const cErrors = contactShapeErrors(parsed.siteSettings);
if (cErrors.length > 0) {
  throw new Error("[content] contact-value errors:\n - " + cErrors.join("\n - "));
}

const hits = scanForPlaceholders(parsed);
if (hits.length > 0) {
  const lines = hits.map((h) => "   - " + h.path + " = " + JSON.stringify(h.value)).join("\n");
  if (mode === "production") {
    throw new Error("[content] PRODUCTION build blocked: " + hits.length + " placeholder or drafted line(s) remain (CS §6.8):\n" + lines);
  }
  console.warn("[content] preview mode: " + hits.length + " placeholder or drafted line(s) present (blocks production):\n" + lines);
}

// Media gate (spec 0001, AC-8): portfolio files exist, clips fit, nothing breaks the Pages file limit.
const MAX_VIDEO_BYTES = 12 * 1024 * 1024;
const MAX_FILE_BYTES = 25 * 1024 * 1024; // Cloudflare Pages hard limit per file
// Hero loop limits (spec 0003, AC-12).
const MAX_LOOP_LG_BYTES = 2.5 * 1024 * 1024;
const MAX_LOOP_SM_BYTES = 1.25 * 1024 * 1024;
const VIDEO_SRC = /^\/media\/portfolio\/clip\d{2}-720\.mp4$/;
const VIDEO_POSTER = /-poster-lg\.jpg$/;
const PUBLIC_DIR = path.join(process.cwd(), "public");
const mib = (n: number) => (n / 1024 / 1024).toFixed(1) + " MiB";

function publicFileSize(p: string): number | undefined {
  try {
    const s = statSync(path.join(PUBLIC_DIR, p));
    return s.isFile() ? s.size : undefined;
  } catch {
    return undefined;
  }
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
  );
}

const mediaErrors: string[] = [];
parsed.portfolio.forEach((item, i) => {
  const at = `portfolio[${i}]`;
  const files =
    item.type === "video"
      ? [item.src, ...allPaths(posterSources(item.poster))]
      : allPaths(photoSources(item.src));
  if (item.type === "video") {
    if (!VIDEO_SRC.test(item.src)) mediaErrors.push(`${at}.src ${item.src} must match /media/portfolio/clipNN-720.mp4`);
    if (!VIDEO_POSTER.test(item.poster)) mediaErrors.push(`${at}.poster ${item.poster} must end in -poster-lg.jpg`);
  }
  let missing = false;
  for (const f of files) {
    const size = publicFileSize(f);
    if (size === undefined) {
      missing = true;
      mediaErrors.push(`${at}: missing file public${f}`);
    } else if (item.type === "video" && f === item.src && size > MAX_VIDEO_BYTES)
      mediaErrors.push(`${at}: public${f} is ${mib(size)}, over the ${mib(MAX_VIDEO_BYTES)} clip limit`);
  }
  if (missing) return;
  // portfolio.md Data: the meta line and the portrait span rule read these, so they must match the files.
  if (item.type === "video") {
    const secs = mp4Duration(path.join(PUBLIC_DIR, item.src));
    if (secs === undefined) mediaErrors.push(`${at}: could not read the length of public${item.src}`);
    else if (item.duration !== Math.floor(secs))
      mediaErrors.push(`${at}.duration is ${item.duration}, but public${item.src} runs ${Math.floor(secs)} s`);
  } else {
    const px = jpegSize(path.join(PUBLIC_DIR, item.src));
    if (!px) mediaErrors.push(`${at}: could not read the size of public${item.src}`);
    else if (px.width !== item.width || px.height !== item.height)
      mediaErrors.push(`${at} is ${item.width} × ${item.height} in content, but public${item.src} is ${px.width} × ${px.height}`);
  }
});
// portfolio.md Media: the first grid item's poster is the page's LCP image.
if (parsed.portfolio[0]?.type !== "video") mediaErrors.push("portfolio: the first item must be a video (its poster is the Portfolio LCP image)");
{
  const h = heroSources(parsed.hero.image.src);
  if (!/^\/media\/home\/hero-1920\.jpg$/.test(h.jpg)) mediaErrors.push(`hero.image.src ${h.jpg} must be /media/home/hero-1920.jpg`);
  for (const f of [h.jpg, ...h.avif, ...h.webp]) {
    if (publicFileSize(f) === undefined) mediaErrors.push(`hero.image: missing file public${f}`);
  }
}
if (parsed.hero.video) {
  // The path pattern is checked by `heroSchema`; here both files must exist and fit.
  const loop = heroLoopSources(parsed.hero.video.src);
  for (const [f, max] of [[loop.lg, MAX_LOOP_LG_BYTES], [loop.sm, MAX_LOOP_SM_BYTES]] as const) {
    const size = publicFileSize(f);
    if (size === undefined) mediaErrors.push(`hero.video: missing file public${f}`);
    else if (size > max)
      mediaErrors.push(`hero.video: public${f} is ${(size / 1024 / 1024).toFixed(2)} MiB, over the ${(max / 1024 / 1024).toFixed(2)} MiB loop limit`);
  }
}
parsed.services.forEach((svc, i) => {
  const t = tileSources(svc.image.src);
  if (!/^\/media\/home\/svc-[a-z]+-1120\.jpg$/.test(t.jpg)) mediaErrors.push(`services[${i}].image.src ${t.jpg} must be /media/home/svc-<name>-1120.jpg`);
  for (const f of [t.jpg, ...t.avif, ...t.webp]) {
    if (publicFileSize(f) === undefined) mediaErrors.push(`services[${i}].image: missing file public${f}`);
  }
});
// Venues row photos (feature 6): a portfolio photo plus its derived WebP pair.
parsed.eventTypes.forEach((et, i) => {
  if (!/^\/media\/portfolio\/photo\d{2}-lg\.jpg$/.test(et.image.src))
    mediaErrors.push(`eventTypes[${i}].image.src ${et.image.src} must be /media/portfolio/photoNN-lg.jpg`);
  for (const f of allPaths(photoSources(et.image.src))) {
    if (publicFileSize(f) === undefined) mediaErrors.push(`eventTypes[${i}].image: missing file public${f}`);
  }
});
// Home work teaser (feature 7, home.md Data): five featured items, the first a video.
{
  const featured = parsed.portfolio.filter((it) => it.featured);
  if (featured.length < 5) mediaErrors.push(`portfolio: the Home teaser needs 5 featured items, found ${featured.length}`);
  if (featured[0]?.type !== "video") mediaErrors.push("portfolio: the first featured item must be a video (the big Home teaser tile)");
}
for (const f of walk(PUBLIC_DIR)) {
  const { size } = statSync(f);
  if (size > MAX_FILE_BYTES)
    mediaErrors.push(`${path.relative(process.cwd(), f)} is ${mib(size)}, over the ${mib(MAX_FILE_BYTES)} Pages file limit`);
}
if (mediaErrors.length > 0) {
  throw new Error("[content] media errors:\n - " + mediaErrors.join("\n - "));
}

export const content: SiteContent = parsed;