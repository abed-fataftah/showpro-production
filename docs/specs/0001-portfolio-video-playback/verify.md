# Verify: Portfolio video playback · spec 0001 · updated 2026-11-29 (AC-1, AC-5, AC-11, AC-12 steps follow the spec update)
_Steps derived from spec 0001 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._
_Marked `[x]` = passed locally on `npm run dev` / `npm run build` in Chrome desktop on 2026-11-23 during /develop. Everything else still needs a run, most of it on a Pages preview._
_2026-11-29 `/check verify` on `showpro-preview.abedautomation.com` (commit 63aa943), desktop Chrome: also ticked keyboard Enter/Space, console/CSP, 0.25 threshold, cache header, faststart, write once. Still open: see the scope and the report._
_2026-11-29 second run after the poster fix (711b905, recreated Pages project): AC-1 now passes in desktop Chrome (WebP posters only, WebP LCP, no JPG, no `poster` attribute, no mp4 while idle); AC-2 to AC-4, AC-6, AC-10 and focus (AC-11) pass again._

## UI / manual
- [x] Load `/portfolio`, wait 2 s → 7 play badges, zero `.mp4` entries in the network panel → AC-1
- [ ] Same, in Safari or Firefox → poster shows (JPG where WebP is unsupported), no `.mp4` request → AC-1
- [x] Click a badge with a real mouse → clip plays, `muted` is false, native controls show, focus is on the `<video>` → AC-2, AC-11
- [x] Tab to a badge, press Enter; then another with Space → each plays in place with sound → AC-2
- [x] Start clip01, then clip03 from its badge, then clip01 from its native controls → only one clip plays each time → AC-3
- [x] Play a clip, scroll until under a quarter of the tile is visible → it pauses; scroll back → it stays paused → AC-4
- [ ] Disable JavaScript, load `/portfolio` → each video tile is a native player with its poster showing under it (no black box); play one from its controls → AC-5
- [x] Point one tile at a missing file (devtools request blocking on `clip04-720.mp4`, or change its `src`), tap it → poster stays, "Video unavailable" chip, tile height unchanged, other clips still play → AC-6
- [ ] Screen reader on a badge → reads "Play video: Live show performance by Showpro Production, 0:59" (alt, then the clip length) → AC-11
- [ ] Turn on reduced motion in the OS, hover or focus a badge → no scale animation → AC-11
- [ ] Load `/` → teaser video tiles are links to `/portfolio` with poster and play icon; the link name reads "<alt>, video, watch it on the portfolio page"; no portfolio `.mp4` and no `PortfolioVideo` island → AC-12
- [ ] iPhone Safari on the custom domain host (`showpro-preview.abedautomation.com`, spec 0004; not `pages.dev`): tap → plays in the tile (`playsinline`) with sound; fullscreen works from native controls → AC-2
- [x] Console on `/` and `/portfolio` on the Pages preview (where `_headers` applies), idle, playing, failed → no CSP violation → AC-10

- [ ] Fresh load of `/portfolio` (clean cache) → only WebP posters for tiles near the viewport, no JPG poster, LCP is `clip01-poster-lg.webp`; `curl` the page → no `<video ... poster=` → AC-1

## Value sourcing
- [x] Idle poster comes from `item.poster` with variants from `posterSources()`: network shows `clipNN-poster-sm.webp` or `-lg.webp` for each tile → AC-1
- [ ] Rename a poster in content to an old style name (not ending `-poster-lg.jpg`) → tile renders a plain `<img>` and requests no WebP (then revert) → AC-1
- [x] Badge name = fixed "Play video: " + `item.alt` + ", " + `formatDuration(item.duration)`; change one `alt` in content → the button name follows → AC-11
- [ ] `item.featured` picks the Home teaser items (first five featured, first is a video; the build fails otherwise) → AC-12
- [x] Video URL = `item.src`: the request on tap is `clipNN-720.mp4` → AC-2
- [ ] Sound: on a device in Low Power Mode (iOS), tap → if the browser blocks sound, the clip still plays muted and the native control can unmute → AC-2
- [x] One at a time comes from the module registry: a play started from native controls (not the badge) also pauses the others → AC-3
- [x] Off screen pause threshold is 0.25: stop scrolling with about 30% visible → still plays; about 20% → pauses → AC-4
- [x] Failure label is the fixed "Video unavailable" → AC-6
- [x] Build gate sizes come from `MAX_VIDEO_BYTES` / `MAX_FILE_BYTES` in `schema/validate.ts` → AC-8
- [x] Cache header comes from the `/media/*` block in `public/_headers` → AC-9

## Commands
- [x] `for f in public/media/portfolio/clip*-720.mp4; do ffprobe -v error -show_entries stream=codec_name,width,height -of csv=p=0 "$f"; done` → each shows h264 1280×720 + aac; `ls -l` → each 12 MiB or less (shipped: 6.1 to 8.6 MiB) → AC-7
- [x] `ffprobe -v trace public/media/portfolio/clip01-720.mp4 2>&1 | grep -m2 -o "type:'\(moov\|mdat\)'"` → `moov` before `mdat` (faststart) → AC-7
- [x] Point one item at a missing clip, one at a 13 MiB file, add a 26 MiB file under `public/`; `npx next build` → fails listing all three by name and size (then revert) → AC-8
- [x] `npm run build` with real content → passes → AC-8
- [x] On the Pages preview: `curl -sI https://<preview>/media/portfolio/clip01-720.mp4` → `Cache-Control: public, max-age=31536000, immutable` → AC-9
- [x] On the custom domain host (spec 0004; `pages.dev` always answers `200`): `curl -sI -H "Range: bytes=0-1" https://showpro-preview.abedautomation.com/media/portfolio/clip01-720.mp4` → `206` → AC-2
- [x] `git diff HEAD -- public/_headers` → CSP line text unchanged (only a trailing newline added), new `/media/*` block → AC-10
- [x] `git log --diff-filter=M -- 'public/media/*'` after future changes → empty (files under `/media/` are never modified in place) → AC-9

## Acceptance-criteria coverage
- AC-1: idle badges, no mp4, WebP poster, posters once and only near view, no poster attribute, Safari/Firefox, old name fallback
- AC-2: real click with sound, keyboard, iPhone, low power muted retry, range request
- AC-3: one at a time via badge and native controls
- AC-4: scroll pause, threshold check
- AC-5: JavaScript off
- AC-6: failure state
- AC-7: ffprobe codec, size, faststart
- AC-8: build gate failures and pass
- AC-9: cache header, write once rule
- AC-10: headers diff, console on preview
- AC-11: accessible name (with length), focus, reduced motion, screen reader
- AC-12: home teaser tiles link to Portfolio, no portfolio player on Home
