# 0002. Services carousel: 3D stage at 1024 px and up, swipe track below

**Date**: 2026-11-23
**Status**: Accepted
**Scope**: feature 5 (Services carousel)
**Design source**: `docs/design-handoff/pages/home.md` (Layout 3, Components, States, Interactions 5 and 6, Accessibility), `motion-plan.md` rows 6 to 8, `boards/Home.dc.html` (services CSS and `DCLogic`, reference only)

## Summary

The numbered services list on Home is replaced by four image tiles. At 1024 px and up they turn on a 3D stage, step by themselves every 4.5 s with a progress bar, and can be driven with ‹ ›, dots and the Left/Right keys. Below 1024 px they are a flat scroll-snap track you swipe, with ‹ › as the non drag path. The server markup is the track, so everything is visible and scrollable without JS; one small client island upgrades it.

## Acceptance criteria

- **AC-1**: No numbered list remains: the old `01 02 03` markup and CSS are gone from `components/Services`.
- **AC-2**: At 1024 px and up (motion allowed): front tile centred; the next tile at `translateX(430px) translateZ(-160px) rotateY(-40deg) scale(.8)`, the previous at the mirror (`-430`, `+40deg`), the opposite tile behind at `translateZ(-420px) scale(.6)` with opacity 0. A step animates `transform` and `opacity` over `--dur-slow-2` with `--ease-expr-standard`.
- **AC-3**: Autoplay steps every `--autoplay-services` (4.5 s) and the 200 px progress bar fills over the same time. It pauses (bar frozen) on hover over the carousel, on focus inside it, while the carousel is off screen, and on Pause (label and `aria-label` swap to Play).
- **AC-4**: The first manual ‹, ›, dot, side tile click, or Left/Right key stops autoplay for good: Pause and the progress bar disappear, and controls keep working.
- **AC-5**: Non front tiles are `inert` and `aria-hidden="true"`; a polite live region announces "2 of 4: Dance Shows" after a manual move only (never on autoplay).
- **AC-6**: Below 1024 px: a flat horizontal track with `scroll-snap-type: x mandatory`, front tile about 85vw (capped at 600 px) with the next one peeking, no autoplay, no Pause, no progress, no dots. ‹ › scroll by one tile plus gap, smoothly unless reduced motion. The track is focusable so it can be scrolled with the keyboard.
- **AC-7**: Under `prefers-reduced-motion: reduce`: no autoplay, no 3D turn (rotateY 0), instant changes, no image zoom on the front tile.
- **AC-8**: With JS off, the section renders as the swipe track with all four tiles visible (image, name, description); the controls are not rendered.
- **AC-9**: Dots are buttons with a 44 × 44 hit area and an accessible name ("Show Dance Shows"); the active dot has `aria-current="true"`. The carousel has `role="region"`, `aria-roledescription="carousel"`, `aria-label="Services"`, and Pause is the first control in tab order inside it.
- **AC-10**: Each `Service` in `content/services.ts` has `image: { src, alt }`, validated by Zod; the build fails if any derived image file is missing. Images are lazy with width and height set.
- **AC-11**: No page level horizontal scroll at 320 to 1440 px; no new dependency; no CSP change.

## Design

**Content**: `serviceSchema` gains `image: z.strictObject({ src, alt })`. `src` is the JPG fallback `/media/home/svc-<name>-1120.jpg`.

**Media**: `media-work/process-services.mjs` (sharp, like `process-hero.mjs`) crops each source to 14:13 and writes AVIF and WebP at 640 and 1120 px plus a 1120 px JPG fallback to `public/media/home/`. `lib/media.ts` gets `tileSources(src)`; `schema/validate.ts` checks every derived file exists.

| Key | Source (`media-work/src-photos/`) |
|---|---|
| `svc-band` | `20250427 Black Pearl Dinner Day 3-67.jpg` |
| `svc-dance` | `BZ94516.JPG` |
| `svc-models` | `ISP_4185.jpg` |
| `svc-sound` | `BZ95951.JPG` |

**Components**:
- `components/Services/Services.tsx` (server): section, heading (with the red bar), renders `ServicesCarousel` with the content and the tile markup, plus the closing line.
- `components/client/ServicesCarousel/ServicesCarousel.tsx` (client island): reads `(min-width: 1024px)` and `prefers-reduced-motion` through `useSyncExternalStore` with a server snapshot of "narrow, no motion", so the server render and the first client render are both the track (no hydration mismatch); it then switches to the stage on wide screens. The heading is passed in as a slot so it stays server rendered.
- Autoplay is driven by the progress bar's CSS animation (`animationend` → next step; `animation-play-state: paused` while paused), so the bar and the step can never drift apart.
- Side tile click: side tiles are inert, so a transparent, `aria-hidden` click layer sits over each side tile (mouse only; keyboard users have arrows, dots and keys).
- `SectionHeading` gets an optional `bar` treatment and its `eyebrow` becomes optional (other pages keep theirs until feature 9).

**Out of scope**: the Venues section (feature 6), the hero video (feature 4), analytics.
