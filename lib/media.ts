// One naming rule for portfolio image variants (spec 0001).
// Photos: content holds `<base>-lg.jpg`; variants are `<base>-lg.webp` (1600w) and `<base>-sm.webp` (800w).
// Video posters: content holds `<base>-poster-lg.jpg`; variants are `-poster-lg.webp` (1280w) and `-poster-sm.webp` (640w).
// `schema/validate.ts` checks every derived file exists at build time.

export type ImageSources = {
  jpg: string;
  webp?: { lg: string; sm: string; lgWidth: number; smWidth: number };
};

const PHOTO_LG = /-lg\.jpg$/i;
const POSTER_LG = /-poster-lg\.jpg$/i;

export function photoSources(src: string): ImageSources {
  if (!PHOTO_LG.test(src)) return { jpg: src };
  const base = src.replace(PHOTO_LG, "");
  return { jpg: src, webp: { lg: `${base}-lg.webp`, sm: `${base}-sm.webp`, lgWidth: 1600, smWidth: 800 } };
}

export function posterSources(poster: string): ImageSources {
  if (!POSTER_LG.test(poster)) return { jpg: poster };
  const base = poster.replace(POSTER_LG, "");
  return {
    jpg: poster,
    webp: { lg: `${base}-poster-lg.webp`, sm: `${base}-poster-sm.webp`, lgWidth: 1280, smWidth: 640 },
  };
}

/** Whole seconds as `m:ss`, the portfolio "Video · m:ss" meta (portfolio.md Content). */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Every file a set of sources points at (used by the build gate). */
export function allPaths(s: ImageSources): string[] {
  return s.webp ? [s.jpg, s.webp.lg, s.webp.sm] : [s.jpg];
}

export function webpSrcSet(s: ImageSources): string | undefined {
  return s.webp ? `${s.webp.sm} ${s.webp.smWidth}w, ${s.webp.lg} ${s.webp.lgWidth}w` : undefined;
}

// Home hero still (media-work/process-hero.mjs). Content holds the JPG fallback
// `<dir>/hero-1920.jpg`; AVIF comes at 828/1280/1920/2880 and WebP at 828/1280/1920.
const HERO_AVIF_WIDTHS = [828, 1280, 1920, 2880] as const;
const HERO_WEBP_WIDTHS = [828, 1280, 1920] as const;
const HERO_JPG = /-1920\.jpg$/i;

export type HeroSources = { jpg: string; avif: string[]; webp: string[]; avifSrcSet: string; webpSrcSet: string };

export function heroSources(src: string): HeroSources {
  const base = src.replace(HERO_JPG, "");
  const avif = HERO_AVIF_WIDTHS.map((w) => `${base}-${w}.avif`);
  const webp = HERO_WEBP_WIDTHS.map((w) => `${base}-${w}.webp`);
  return {
    jpg: src,
    avif,
    webp,
    avifSrcSet: avif.map((f, i) => `${f} ${HERO_AVIF_WIDTHS[i]}w`).join(", "),
    webpSrcSet: webp.map((f, i) => `${f} ${HERO_WEBP_WIDTHS[i]}w`).join(", "),
  };
}

// Home hero loop (media-work/process-hero-loop.mjs, spec 0003). Content holds the 1280 px file
// `/media/home/hero-loop-v<N>-1280.mp4`; the 960 px phone file is derived by name.
// A new encode is a new version number, never a file replaced in place.
export const HERO_LOOP = /^\/media\/home\/hero-loop-v\d+-1280\.mp4$/;

export type HeroLoopSources = { lg: string; sm: string };

export function heroLoopSources(src: string): HeroLoopSources {
  return { lg: src, sm: src.replace(/-1280\.mp4$/, "-960.mp4") };
}

// Home service tiles (media-work/process-services.mjs, spec 0002). Content holds the JPG fallback
// `<dir>/svc-<name>-1120.jpg`; AVIF and WebP come at 640 and 1120.
const TILE_WIDTHS = [640, 1120] as const;
const TILE_JPG = /-1120\.jpg$/i;

export type TileSources = { jpg: string; avif: string[]; webp: string[]; avifSrcSet: string; webpSrcSet: string };

export function tileSources(src: string): TileSources {
  const base = src.replace(TILE_JPG, "");
  const avif = TILE_WIDTHS.map((w) => `${base}-${w}.avif`);
  const webp = TILE_WIDTHS.map((w) => `${base}-${w}.webp`);
  return {
    jpg: src,
    avif,
    webp,
    avifSrcSet: avif.map((f, i) => `${f} ${TILE_WIDTHS[i]}w`).join(", "),
    webpSrcSet: webp.map((f, i) => `${f} ${TILE_WIDTHS[i]}w`).join(", "),
  };
}
