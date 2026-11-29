# 0001. Portfolio video playback: tap to play tiles, served from Pages

**Date**: 2026-11-23 · **Updated**: 2026-11-29 (AC-1, AC-5, AC-11 and AC-12 brought in line with the build; see the update note at the end)
**Status**: In Progress

## Summary

The portfolio clips are too big today (14 to 23 MB each, one of them close to the 25 MiB file limit on Cloudflare Pages), and the tiles use the browser's plain video player, which does not match the design. This spec keeps the clips on the site's own origin, so the security policy (CSP) does not change, and shrinks each clip to about 6 to 9 MB with tested encoder settings. Each tile shows a poster image with a play badge, plays in place with sound when tapped, and only one clip plays at a time. The build fails if a clip is missing or too large, so an oversized file can never ship again.

## Requirements

**User stories**:
- As a venue or event buyer, I want to tap a clip and hear the band straight away so that I can judge the quality of the show.
- As a visitor on a phone, I want clips to start fast and not waste my data so that browsing the portfolio feels light.
- As a keyboard or screen reader user, I want to find, start, and control each clip so that I get the same portfolio as everyone else.
- As the site owner, I want the deploy to fail loudly if a clip is missing or too big so that a broken or slow portfolio never goes live.

**Acceptance criteria**:
- **AC-1**: Before any tap, each video tile shows its poster (WebP where supported, JPG otherwise) with a play badge, and the page downloads no video bytes (`preload="none"`; no request to any `.mp4` in the network panel). Each poster downloads once, in one format, and only when its tile is near the viewport: the `<video>` carries no `poster` attribute (browsers fetch that while parsing, for every tile). The first tile's poster is the page's LCP image, preloaded as WebP at high priority.
- **AC-2**: Tapping or clicking the badge, or pressing Enter or Space while it has focus, plays the clip in place, with sound, and shows the browser's native controls (scrub, volume, fullscreen).
- **AC-3**: Starting any clip (by the badge or by its native controls) pauses every other clip on the page. At most one clip plays at any moment.
- **AC-4**: A playing clip pauses by itself when less than 25% of its tile is visible in the viewport. It does not resume by itself when it scrolls back.
- **AC-5**: With JavaScript off, or before the island loads, each video tile is a working native `<video controls preload="none">` that plays when the visitor uses its controls, with the poster `<picture>` showing through underneath it (the video is transparent until a clip starts).
- **AC-6**: If a clip fails to load or play, the tile keeps its poster and the badge is replaced by the fixed label "Video unavailable". The grid layout does not shift and no other tile is affected.
- **AC-7**: Every portfolio clip shipped is MP4 H.264 + AAC, 720p, `faststart`, and 12 MiB or less. Each was produced by the encode settings in this spec.
- **AC-8**: `npm run build` (and `npm run dev`) fails with a clear message naming the file if any portfolio `src`, `poster`, or derived poster variant does not exist in `public/`, if any portfolio video is over 12 MiB, or if any file under `public/` is over 25 MiB.
- **AC-9**: Files under `/media/*` are served with `Cache-Control: public, max-age=31536000, immutable`. Every new encode gets a new file name (`clipNN-720.mp4`); no file under `/media/` is ever replaced in place.
- **AC-10**: The CSP in `public/_headers` is unchanged, and the portfolio and home pages log no CSP violations in the browser console while idle, playing, or failed.
- **AC-11**: The play badge is a real `<button>` whose accessible name is "Play video: " plus the item's `alt`, a comma, and the clip length as `m:ss` (for example "Play video: Live show performance by Showpro Production, 0:59"; the visible "Video · m:ss" chip is hidden from screen readers, so the name carries the length). After it is activated, focus moves to the `<video>` element. Under `prefers-reduced-motion: reduce`, the badge has no hover or focus scale animation.
- **AC-12**: On the home page teaser, video tiles do not play. Each is a link to `/portfolio` showing the WebP poster (JPG fallback) and a play icon, with an accessible name of the item's `alt` followed by ", video, watch it on the portfolio page". Home loads no `PortfolioVideo` island and requests no portfolio `.mp4` (feature 7 decision; the hero loop from spec 0003 is separate).

## Decision

**Chosen option**: Option 1: Encode again and self host on Pages, with a tap to play island.

Encode every portfolio clip to 720p H.264 at a capped bitrate, serve it from `/media/portfolio/` under a versioned name with immutable caching, and render each video tile through a small client island that plays on tap with sound, one clip at a time, with the native element as the fallback.

**Implementation skills**: `vercel-react-best-practices` (`vercel-labs/agent-skills`, `.agents/skills/vercel-react-best-practices/`)

## Feature design

**Data model sketch** (content shape, no database):
- `videoItemSchema` stays as is: `type: "video"`, `src` (required, path under `public/`), `poster` (required, path), `alt` (required), `consentConfirmed: true`, `featured` (optional).
- New naming rules, enforced in `schema/validate.ts`: video `src` matches `/media/portfolio/clip\d{2}-720\.mp4`; video `poster` ends in `-poster-lg.jpg`. Derived poster variants: `<base>-poster-lg.webp`, `<base>-poster-sm.webp`.
- New shared helper `lib/media.ts`: `posterSources(poster: string)` returns `{ jpg, webpLg, webpSm }`. If the path does not end in `-poster-lg.jpg` (the old posters, still in use until slice 3), it returns `{ jpg }` only and the tile renders a plain `<img>`, so no broken WebP request is made in between. `PortfolioTile` uses the same derivation for photos today inline; move that into the helper too so both tile types share one rule.

**State transitions** (per video tile, in the browser):
`ssr-native` (server render, native controls over the poster `<picture>`) → on mount → `idle` (poster + badge) → badge activated → `playing` (native controls shown, focus on video) ⇄ `paused` (by the visitor, by another clip starting, or by scrolling under 25% visible). Any state → on `error` event or a non `NotAllowedError` rejection from `play()` → `failed` (poster + "Video unavailable"; terminal for this page view). With JS off the tile stays in `ssr-native`.

**Interface surface** (no network API; component and file surface):

| Surface | Kind | Inputs | Output / behaviour | Key errors |
|---|---|---|---|---|
| `components/client/PortfolioVideo/PortfolioVideo.tsx` (`export function PortfolioVideo`) | client island | `src`, `poster`, `alt`, `duration` from the content item; `priority?` for the first tile | states above; one at a time; pause under 25% visible; renders the poster `<picture>` under a transparent `<video>` (no `poster` attribute); with `priority`, preloads the WebP poster (`imageSrcSet`) | load error → `failed` state |
| `components/PortfolioTile/PortfolioTile.tsx` | server component | `PortfolioItem` | renders `PortfolioVideo` for videos, `<picture>` for photos | none |
| `lib/media.ts` (`posterSources`, `photoSources`) | pure helper | a `-lg.jpg` path | the jpg and webp variant paths | none (validate.ts checks the files exist) |
| `schema/validate.ts` media check | build gate | parsed portfolio, the `public/` tree | throws on a missing file, a video over 12 MiB, or any file over 25 MiB | build fails with file name + size |
| `public/_headers` | static config | none | adds a `/media/*` block with the cache header; CSP block untouched | none |
| `media-work/process-videos.mjs` | local script (gitignored) | sources in `media-work/src-videos/` (fall back to the current `public/` clip), existing poster frames `clipNN.jpg` | writes `clipNN-720.mp4`, `clipNN-poster-lg.jpg`, `clipNN-poster-lg.webp`, `clipNN-poster-sm.webp` to `media-work/out/videos/`, and prints sizes | exits non zero if ffmpeg is missing or an output is over 12 MiB |

Encode command per clip (from `art-direction.md`, tested 2026-11-23, plus `-pix_fmt yuv420p` for Safari safety):

```
ffmpeg -i clipNN.mp4 -vf "scale=1280:-2" -c:v libx264 -crf 26 -maxrate 1100k -bufsize 2200k -preset slow -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart clipNN-720.mp4
```

Poster variants come from the existing `clipNN.jpg` frames (1280×720) via `sharp`: JPG quality 80 at 1280w, WebP quality 78 at 1280w and 640w, matching `process-photos.mjs`.

**Value sourcing**:

| Action | Value produced / displayed | Source |
|---|---|---|
| Idle tile | poster image (JPG and WebP variants) | `item.poster` from `content/portfolio.ts`, variants derived by `posterSources()`, rendered as a `<picture>` under the `<video>` (server HTML too) |
| Idle tile | badge accessible name | fixed UI label "Play video: " (in code) + `item.alt` (content) + ", " + `formatDuration(item.duration)` (content) |
| First tile | LCP preload | `preload()` in `PortfolioVideo` when `priority` is set: WebP `imageSrcSet` + `imageSizes`, `type: "image/webp"`, high priority |
| Home teaser | which items show, link target | `item.featured` (content): the first five featured, the first must be a video (build checked); video tiles link to `/portfolio` |
| Play | video URL | `item.src` (content) |
| Play | whether sound is on | decided here: unmuted; muted only after a `NotAllowedError` retry |
| One at a time | which other clips to pause | module scoped registry of mounted `HTMLVideoElement`s in `PortfolioVideo.tsx` |
| Off screen pause | visible fraction of the tile | `IntersectionObserver` on the tile, threshold `0.25` (constant in the component) |
| Failure | label text | fixed UI label "Video unavailable" (in code) |
| Build gate | file exists, file size | `fs.stat` on `public/` + the content path |
| Build gate | size limits | constants in `schema/validate.ts`: `MAX_VIDEO_BYTES = 12 * 1024 * 1024`, `MAX_FILE_BYTES = 25 * 1024 * 1024` |
| Caching | cache header value | `public/_headers`, `/media/*` block |

**Key invariants**:
- No `.mp4` request happens before a visitor acts on that tile.
- At most one portfolio `<video>` on the page is not paused.
- Files under `/media/` are write once: a changed file gets a new name.
- No new origin anywhere; CSP text in `public/_headers` is byte identical before and after.
- Business text stays in `content/`; only the labels "Play video: " and "Video unavailable" live in code.

**Security model**: public, read only static assets; no user input, no auth, no personal data. The only security surface is the CSP, which this change must not loosen (AC-10).

**Configuration required**: none (no env vars). Local encoding needs `ffmpeg` on PATH; it is already installed on the build machine through WinGet.

**Critical test scenarios**:
- Happy path: load `/portfolio`, confirm no `.mp4` in the network panel, tap clip03's badge, hear sound, see native controls, focus on the video. Verifies **AC-1**, **AC-2**, **AC-11**.
- One at a time: start clip01, then start clip05 from its badge, then start clip01 again from its native play button; only one plays each time. Verifies **AC-3**.
- Scroll away: play a clip, scroll until under a quarter is visible; it pauses and stays paused on scrolling back. Verifies **AC-4**.
- No JS: disable JavaScript, load `/portfolio`, play a clip from native controls. Verifies **AC-5**.
- Failure: block `clip04-720.mp4` in devtools (request blocking), tap it; the poster stays with "Video unavailable", grid unchanged, other clips still play. Verifies **AC-6**.
- Build gate: point one item at a missing file, then at a 13 MiB file; `npm run build` fails naming each. Verifies **AC-8**.
- Delivery: `curl -I` a clip shows the immutable cache header; `curl -I -H "Range: bytes=0-1"` returns `206` (Safari needs range requests to play MP4). Run the range check on a custom domain on a Cloudflare zone (`showpro-preview.abedautomation.com` before launch, the production domain after), never on `pages.dev`, which always answers `200` (spec [0004](../0004-video-range-delivery.md)). Verifies **AC-9**, **AC-2**.
- iPhone Safari, on the custom domain host from spec 0004: tap to play with sound, `playsinline` keeps it in the tile, fullscreen works from native controls. Verifies **AC-2**.
- Console: no CSP violation reports on `/` and `/portfolio` across idle, playing, failed. Verifies **AC-10**.
- Posters: on a fresh load of `/portfolio`, the network shows only WebP posters for tiles near the viewport, no JPG poster, and the LCP entry is `clip01-poster-lg.webp`; the server HTML has no `<video ... poster=`. Verifies **AC-1**.
- Home teaser: load `/`; video tiles are links to `/portfolio` with the poster and play icon, the link name reads "<alt>, video, watch it on the portfolio page", and no portfolio `.mp4` or `PortfolioVideo` island loads. Verifies **AC-12**.
- File check: `ffprobe` each shipped clip shows h264 + aac, 1280×720, and `ls -l` shows 12 MiB or less. Verifies **AC-7**.

## Build plan

Build approach: none is recorded in `AGENTS.md` yet, so this assumes Tracer Bullet (one thin slice working end to end on the real host first, then widen).

**Slice 1: one clip end to end, on a Pages preview**
1. Write `media-work/process-videos.mjs` (encode command and poster variants above); run it for clip01 only; copy outputs into `public/media/portfolio/`. Satisfies **AC-7**.
2. Add `lib/media.ts` with `posterSources()` and `photoSources()`; switch photo tiles to `photoSources()` with no visual change. Satisfies **AC-1**.
3. Build `components/client/PortfolioVideo/` (`PortfolioVideo.tsx` + `PortfolioVideo.module.css`): native first render, mount switch to poster + badge `<button>`, play with sound on activation, `NotAllowedError` muted retry, focus to video, reduced motion rule for the badge. Use it from `PortfolioTile` for videos. Satisfies **AC-1**, **AC-2**, **AC-5**, **AC-11**, **AC-12**.
4. Point clip01's content item at `clip01-720.mp4` and `clip01-poster-lg.jpg`. Satisfies **AC-7**.
5. Add the `/media/*` cache block to `public/_headers`, leaving the CSP block untouched. Satisfies **AC-9**, **AC-10**.
6. Deploy a Pages preview; run the happy path and console checks for clip01 there, and the iPhone Safari and range request checks on the custom domain host (spec 0004). Satisfies **AC-2**, **AC-9**, **AC-10**.

**Slice 2: page level behaviour**
7. Add the module scoped registry and `play` listener for one at a time. Satisfies **AC-3**.
8. Add the `IntersectionObserver` pause at 25% visible. Satisfies **AC-4**.
9. Add the `failed` state on `error` and on non `NotAllowedError` rejections, with the fixed label and no layout shift. Satisfies **AC-6**.

**Slice 3: all clips and the gate**
10. Run the script for the other six clips; update their content items; delete the old `clipNN.mp4` and `clipNN.jpg` from `public/media/portfolio/`. Satisfies **AC-7**, **AC-9**.
11. Add the media check to `schema/validate.ts` (naming rules, existence of `src`, `poster`, and derived variants, 12 MiB video limit, 25 MiB limit for any file under `public/`). Satisfies **AC-8**.
12. Run every critical test scenario on a fresh Pages preview, on desktop and phone. Satisfies **AC-1** to **AC-12**.

## Consequences

**Positive**:
- About a third of today's data per tap, and a deploy that can no longer be broken by one large clip.
- The portfolio matches the approved design and behaves well with sound (one clip, nothing playing out of view).
- No change to the CSP, hosting, cost, or deploy steps.
- Repeat visits load posters and clips from cache with no revalidation requests.

**Negative / tradeoffs**:
- Single fixed quality: weak connections may still buffer; strong ones get 720p only.
- Git history keeps the old 158 MB of clips forever, and each new encode adds its own size to history.
- Immutable caching means a file can never be fixed in place; a mistake in a shipped clip needs a new file name and a content update.
- A new client island adds a small amount of JavaScript to `/` and `/portfolio`.
- Sound on tap can surprise someone in a quiet room; the native volume control is the only mitigation.
- After a tap, the tile shows black (with the native loading spinner) until the first frame arrives, because the video turns opaque when a clip starts and the poster sits under it. The cost of not using the `poster` attribute (AC-1).

**Neutral**:
- The 25 MiB ceiling remains; a clip that cannot fit in 12 MiB at good quality is the signal to revisit with R2 (Option 3).
- The photo variant naming logic moves from `PortfolioTile` into `lib/media.ts`.
- `docs/design-handoff/structure.md` still says "sound off by default"; this spec overrides it.

## Migration plan

**Strategy**: no data migration; a normal deploy per slice. Old and new clip files coexist until slice 3, so each slice ships on its own.
**Phases**:
1. Slice 1 ships clip01 on the new path and component while the other six stay on the old files and fall back to the same component.
2. Slice 3 moves the rest and deletes the old files in the same commit as the content update.
**Rollback**: revert the slice's commit and redeploy. The old files come back with the revert; their names differ from the new ones, so immutable caching never serves a mismatched file.
**Risks**: a content path updated without its file copied (caught by the slice 3 build gate; until then, caught by the preview check); a visitor with an old cached HTML page asking for a deleted old clip (Pages serves the HTML with revalidation, so this lasts at most one page load).

## Follow-up

- [ ] Owner: confirm permission to show the burned in "STAN LEE PRODUCTION" watermark, or supply clean exports. If clean exports arrive, run the script again; they get new names under the immutable rule.
- [ ] If any clip contains spoken words that matter, add a WebVTT captions `<track>` (served from `'self'`, so the CSP still holds). Confirm clip01's burned in captions are enough for it.
- [ ] Write a separate spec for the home hero background loop (clip02, 7 s, muted autoplay, pause control, reduced motion and `Save-Data` rules). It can reuse `process-videos.mjs` and the build gate.
- [ ] For `/sync`: `content/AGENTS.md` should record the new rules (video `src` and `poster` naming, files under `/media/` are write once, the 12 MiB clip limit). Root `AGENTS.md` `## Build approach` is still TBD.
- [ ] Update `docs/design-handoff/structure.md` line 41 ("sound off by default") to match this decision, or mark it superseded.

## Update 2026-11-29

Brought in line with what features 7 and 8 and the `/debug` fix (commit `711b905`) built, decided with the engineer:
- **AC-1**: added that each poster downloads once and only near the viewport, with no `poster` attribute, and that the first tile preloads its WebP. The attribute made browsers fetch all 7 JPG posters while parsing, on top of the WebP facades.
- **AC-5**: the no JS poster is now the `<picture>` under a transparent `<video>`, not the `poster` attribute. Same visitor result.
- **AC-11**: the badge name ends with the clip length (", m:ss"), as feature 8 built it; the engineer chose to keep it.
- **AC-12**: Home teaser video tiles link to `/portfolio` instead of playing in place, as feature 7 built it; the engineer chose to keep it.
