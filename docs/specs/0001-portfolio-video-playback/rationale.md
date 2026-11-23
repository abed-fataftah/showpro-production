# 0001 · Portfolio video playback: decision record

_Decision history for [index.md](index.md). The build spec lives there._

## Context

The portfolio page and the home page teaser both render `PortfolioMasonry`, which shows seven video clips among the photos. Each clip is a 1280×720 H.264 MP4, 43 to 60 seconds long, at about 3 Mbps, committed to git under `public/media/portfolio/` (about 158 MB in total). `PortfolioTile` renders them as `<video controls muted preload="none" poster>`, so nothing downloads until a tap, but the tap then pulls a 14 to 23 MB file over what is often a phone connection in Macau, Hong Kong, Malaysia, or Singapore.

Hosting is Cloudflare Pages, which rejects any single file over 25 MiB. `clip01.mp4` is 22.2 MiB, so one slightly longer clip would break the deploy. The CSP in `public/_headers` allows media and images only from `'self'` (`media-src 'self'; img-src 'self' data:`), and the project rule is no third party scripts, fonts, or media origins. The site is a pure static export: no server, no runtime image or video processing.

The approved design (`docs/design-handoff/decisions.md`, `motion-plan.md` row 13, `art-direction.md`) asks for clips that play only on tap, in place, with sound, behind a slanted play badge, playable with Enter or Space. The default browser controls in the idle state do not match that. The design handoff already tested an encode that brings each clip to about 6 to 9 MB with no visible loss at tile size. `structure.md` still says "sound off by default", which conflicts with the approved decision; the engineer resolved this to sound on tap.

Two business items sit outside this decision but affect launch: every clip has a third party "STAN LEE PRODUCTION" watermark burned in, and clip01 has burned in captions. The owner is checking permission or sourcing clean exports.

## Options considered

### Option 1: Encode again and self host on Pages, with a tap to play island (fix in place)

Encode each clip with the tested settings (720p, CRF 26, capped bitrate, AAC 96k), give the files new versioned names, and keep serving them from the site's own origin. Replace the bare `<video>` with a small client island that shows a poster and badge, plays on tap with sound, keeps one clip playing at a time, and pauses clips that scroll away. Add a build check on file existence and size.

**Pros**:
- CSP stays exactly as it is; no new origin, script, or service.
- No cost and nothing new to operate; deploy stays one `out/` folder.
- About 60% less data per tap (8.2 MB vs 23.3 MB for clip01, as tested).
- The no JS fallback is the native element the site has today.

**Cons**:
- One fixed quality for every visitor; a slow connection still buffers a 1.1 Mbps stream, and a fast one gets no higher quality.
- Old large files remain in git history (about 158 MB) for good.
- The 25 MiB per file ceiling still applies to any future longer clip.

### Option 2: Cloudflare Stream

Upload clips to Cloudflare Stream and embed its player (an iframe or the Stream player script), which handles adaptive bitrate streaming (HLS, a format that switches quality to match the connection), thumbnails, and analytics.

**Pros**:
- Adaptive quality: fast start on weak connections, sharp picture on strong ones.
- No file size ceiling; no video files in git.
- Built in view analytics.

**Cons**:
- Paid per minute stored and delivered; a new bill for a small marketing site.
- CSP must open `frame-src` or `script-src` and `media-src` to Stream origins, against the project rule of no third party origins.
- The Stream player's look and controls are harder to fit to the slanted badge design.
- Content now lives in two places (repo for posters, Stream for video).

### Option 3: R2 bucket on a media subdomain

Store the encoded MP4s in a Cloudflare R2 bucket served from something like `media.<domain>`, and point `src` there.

**Pros**:
- Removes the 25 MiB per file ceiling and keeps video out of git.
- Very low storage cost, no egress fees.

**Cons**:
- Adds a second origin to `media-src` and a second system to deploy and keep in sync with content.
- Preview builds need their own bucket or must point at production media.
- Solves a size problem the encode already solves; no quality benefit over Option 1.

### Option 4: Encode again, keep the bare native video

Do only the encode and naming work; keep `<video controls muted preload="none">` as the tile.

**Pros**:
- Smallest change; no client JavaScript.
- Fixes the data cost and the deploy risk.

**Cons**:
- Misses the approved design (badge, sound on tap) and the default controls look different in every browser.
- Two clips can play at once; sound carries on from clips scrolled out of view.

## Rationale

The binding forces are the CSP and the project rule against third party origins, the static export with no runtime processing, the 25 MiB file ceiling on Pages, and a small marketing site with nobody to operate extra services. Option 1 is the only option that meets all four without adding cost or an origin. The size problem was never about where the files live; it was the bitrate. The design handoff already showed the tested encode brings clips to 6 to 9 MB, which is well under the ceiling and roughly a third of today's data per tap.

Stream (Option 2) would be the right call if clips were long, numerous, or watched by thousands of people a day on poor connections, because adaptive quality earns its cost there. Seven clips under a minute each, watched by a few buyers who are deciding on an agency, do not justify a paid service and a CSP opening. R2 (Option 3) answers only the size ceiling, which encoding already answers. If a future clip cannot fit in 12 MiB at acceptable quality, R2 is the next step, and this spec's naming and caching rules carry over unchanged.

Option 4 is tempting because it needs no JavaScript, but sound on tap, one clip at a time, and pausing off screen are the behaviours that make a portfolio with sound usable. They need a few lines of browser code, which the project already allows as a small leaf island. Rendering the native `<video controls>` first and enhancing it after mount keeps the "content works without JS" rule.

Settled by me while writing (recommend items):
- **One at a time mechanism**: a module scoped registry of mounted video elements, with each instance listening for its own `play` event and pausing the others. Catches plays started from native controls too, not just the badge. Runner up: a document level capture listener for `play`, which is global and harder to reason about.
- **Enhancement pattern**: the island renders the native `<video controls preload="none" poster>` on the server render, then switches to poster + badge in a mount effect. Runner up: hide the facade with CSS until `html[data-js]` is set by `ScrollFX`, which couples two islands' timing.
- **Poster naming**: posters follow the photo pattern so one helper derives the variants: content holds `clipNN-poster-lg.jpg`; the helper derives `-lg.webp` (1280w) and `-sm.webp` (640w). Runner up: separate poster fields in the schema, which adds content noise for a pure naming rule.
- **Autoplay blocked fallback**: if `video.play()` rejects with `NotAllowedError` despite the tap (for example in some iOS power saving states), set `muted = true` and call `play()` again; native controls let the visitor unmute. Runner up: show the failure label, which would wrongly report a working clip as broken.
- **Global file ceiling**: the build also fails on any file under `public/` over 25 MiB, since that is the Pages hard limit for every file, not only videos.
- **Captions**: no WebVTT track now; the clips are music and performance with no spoken dialogue. See Follow-up.
