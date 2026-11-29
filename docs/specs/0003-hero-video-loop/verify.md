# Verify: Hero video loop · spec 0003 · updated 2026-11-26
_Steps derived from spec 0003 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._
_Marked `[x]` = passed locally on 2026-11-26 during /develop, on the static export (`npm run build`, served from `out/`) in Chrome desktop at a 1229 px wide window. Everything else still needs a run, most of it on a Pages preview and a real iPhone._
_Rerun 2026-11-28 by `/check verify` on `showpro-preview.abedautomation.com` (desktop Chrome, headless, 1440 and 390 wide): every step above rerun and passing, plus the two LCP steps. The throttled LCP comparison ran on one local static server for both builds (150 ms, 1.6 Mbps, CPU 4x, five interleaved runs each): phone median 3936 vs 3932 ms (+4), desktop 1704 vs 1668 ms (+36). iPhone Low Power Mode as reported by the engineer the same day. The seam step still needs the owner._

## UI / manual
- [x] Load `/` on desktop, read the resource timing → `hero-loop-v1-1280.mp4` starts after `loadEventEnd` and after the still has finished; the loop fades in and Pause shows → AC-1, AC-5
- [x] Open `/portfolio`, follow the logo link to Home (no full page load) → the loop request starts after the still has finished → AC-1
- [x] Same site link arrival with the network throttled → the loop request still waits for the still → AC-1
- [x] Disable JavaScript, load `/` → the hero is the still only, no button → AC-1
- [x] Inspect the still `<img>` → `loading="eager"`, `fetchPriority="high"`, `data-hero-still`, inside its `<picture>`; no class or style changes while the loop plays → AC-2
- [x] Buffered `largest-contentful-paint` observer on `/`, idle for 10 s, desktop and phone → no entry is a `VIDEO` or has a `hero-loop` URL, and each entry's element is the still `<img>` or hero or header text → AC-2. Run it on the preview at 1440 × 900 and 390 wide. (Desktop Chrome leaves a full viewport image out of LCP, so the `H1` or a header link there is expected; AC-2 was reworded for this on 2026-11-26)
- [x] Chrome performance trace on a throttled profile five runs with `hero.video` present, five with it removed → the median LCP time with the loop is no more than 100 ms later, and the LCP element with the loop is one also seen without it → AC-2
- [x] Emulate `prefers-reduced-motion: reduce`, reload → no video request, no button → AC-3
- [x] Override `navigator.connection.saveData` to `true` before load, reload → no video request, no button → AC-3
- [x] Slow 3G throttling (so `effectiveType` is `3g` or lower), reload → no video request, no button → AC-3
- [x] Firefox or Safari (no `navigator.connection`) → the loop loads as normal → AC-3
- [x] Load `/` at 390 wide → the file is `hero-loop-v1-960.mp4`; widen past 768 → no request for the 1280 file → AC-4
- [x] Load `/` on desktop, then read resource timing after pausing, scrolling and resuming → exactly one `hero-loop` URL was requested → AC-4
- [x] Inspect the playing video → `muted`, `loop`, `playsInline`, no native controls, `aria-hidden="true"`, `tabIndex` -1, opacity 1 → AC-5
- [x] Watch the fade in on first load → about 400 ms, eased; then watch three loops → it never stops → AC-5
- [x] Press Pause → the video freezes on its frame and stays visible, the word reads "Play", the name reads "Play background video", focus stays on the button; press again → it carries on from that frame, word and name swap back → AC-6
- [x] Measure the button on desktop → 44 px tall, 95 px wide, 72 px above the hero's bottom edge, `--pad-x` from the right; it is the last focusable element in the hero, after "See the work" → AC-6
- [x] At 390 wide → the button sits top right at 84 px, clear of the header and the sticky phone bar → AC-6
- [x] Tab from the top of the page with a keyboard → the button comes after "See the work" and shows the focus ring → AC-6
- [x] Scroll to the bottom of the page → the video pauses, the label still reads "Pause"; scroll back → it plays again → AC-7
- [x] Press Pause, scroll away and back → it stays paused → AC-7
- [x] Switch to another tab and back → the loop pauses and resumes → AC-7
- [x] Reload and scroll past the hero before the loop appears → it does not start until you scroll back → AC-7
- [x] Go to another page and come back with the browser Back button → the loop is playing or resumes → AC-7
- [ ] On `https://showpro-production.pages.dev` (spec 0005; passed 2026-11-28 on the now removed custom domain), iPhone in Low Power Mode (or Chrome with autoplay set to need a gesture) → the still shows, the button reads "Play"; a tap starts the loop → AC-8
- [x] Fire an `error` event on the video while the button has focus → video and button are removed, the hero keeps its height, focus is on the hero `<section>`, no console error or unhandled rejection → AC-9
- [x] Press the button seven times fast → no console error, no unhandled rejection, the label matches the playing state → AC-6, AC-9
- [x] Block `*hero-loop*` in devtools request blocking, reload → the hero stays the still, no button, no layout shift, no error from our code → AC-9
- [x] Throttle so the file cannot play within 15 s → the request is cancelled and the hero stays the still → AC-9
- [x] With the loop playing, turn on reduced motion in devtools rendering → the loop freezes and the button reads "Play"; pressing it plays again → AC-10
- [x] Reload with throttling, turn on reduced motion while the loop is still loading → the video is removed and no button appears; turning it off again starts nothing → AC-10
- [x] After pausing and playing, read `document.cookie`, `localStorage`, `sessionStorage` → all empty → AC-15
- [x] Pause, reload → the loop starts again → AC-15
- [ ] Owner or designer: watch the loop seam (fade to black, then a hard cut to the first frame) on the final encode → acceptable, or try a new version → AC-13

## Commands
- [x] `npm run build`, then search the hero `<section>` in `out/index.html` → no `<video>`, no `<button>`, `tabindex="-1"` on the section → AC-1
- [x] Remove `video` and `"video"` from `drafted` in `content/hero.ts`, `npm run typecheck` and `npm run build` → both pass, `out/index.html` has no `hero-loop` reference → AC-11
- [x] Set `hero.video.src` to `/media/home/hero-loop-1280.mp4`, `npm run build` → fails with "must match /media/home/hero-loop-v<N>-1280.mp4" → AC-12
- [x] Move `hero-loop-v1-960.mp4` out of `public/media/home/`, `npm run build` → fails with "hero.video: missing file public/media/home/hero-loop-v1-960.mp4" → AC-12
- [x] Put a 3 MiB file at `hero-loop-v1-1280.mp4`, `npm run build` → fails with "is 3.00 MiB, over the 2.50 MiB loop limit" → AC-12
- [x] Put a 1.3 MiB file at `hero-loop-v1-960.mp4`, `npm run build` → fails naming the 1.25 MiB limit → AC-12
- [x] With a bad `hero.video.src`, `npm run dev` → fails at start with the same message → AC-12
- [x] `node media-work/process-hero-loop.mjs v1` → writes both files, prints 2.00 MiB (CRF 28) and 1.18 MiB (CRF 29), last frame check passes → AC-13
- [x] `ffprobe -v error -show_entries stream=codec_name,codec_type,pix_fmt,width,height,r_frame_rate,duration -of csv=p=0 <file>` on each → one stream only: h264, video, yuv420p, 25/1, 7.000000, at 1280×720 and 960×540 → AC-13
- [x] `git diff -- public/_headers` taken before and after this feature's changes → no change from this feature (the file already had uncommitted edits from earlier work; this build did not touch it) → AC-14
- [ ] `curl -I https://showpro-production.pages.dev/media/home/hero-loop-v1-1280.mp4` → the immutable cache header; with `-H "Range: bytes=0-99"` → `200` (expected, spec 0005; `206` passed 2026-11-28 on the now removed custom domain) → AC-14
- [x] On the Pages preview, console open while the loop loads, plays, is paused, is blocked and fails → no CSP violation → AC-14
- [x] `SITE_BUILD_MODE=production SITE_URL=https://example.org npm run build` → fails naming `hero.video` among the drafted lines → AC-16
- [x] `npm run build` (preview mode) → warns about `hero.video`, the build passes, the loop shows → AC-16
- [x] Remove `"video"` from `drafted` (keep `video`), production build with the other drafted lines cleared → passes → AC-16

## Value sourcing
- [x] Remove `hero.video` → no island in the page (source: `content/hero.ts`) → AC-11
- [x] Change the version in `hero.video.src` to `v2` with no `v2` files → the gate names both `hero-loop-v2-1280.mp4` and the derived `hero-loop-v2-960.mp4` as missing (source: `heroLoopSources`) → AC-11, AC-12
- [x] Throttle the still only (devtools, block then unblock `hero-*.avif`) → the loop request waits for the still, not just for `load` (source: `img[data-hero-still]`) → AC-1
- [x] Toggle each skip input one at a time (reduced motion, `saveData`, `effectiveType`) → each alone stops the load; with none set it loads → AC-3
- [x] Load at 767 wide and at 768 wide → 960 file, then 1280 file (source: `(max-width: 767px)`, read once) → AC-4
- [x] Scroll until just under and just over a quarter of the hero shows → pauses under, plays over (source: `IntersectionObserver` ratio 0.25) → AC-7
- [x] Force a `NotAllowedError` and then a different rejection from `play()` → the first gives the Play button, the second removes the loop (source: the rejection `name`) → AC-8, AC-9
- [x] Hold the file at "pending" for 14 s, then 16 s → still loading at 14, removed after 15 (source: `LOAD_TIMEOUT_MS`) → AC-9
- [x] Set `--dur-slow-1` to `2s` in devtools → the fade takes 2 s (source: the token) → AC-5

## Acceptance-criteria coverage
- AC-1 covered by the late load, site link, no JS and exported HTML steps · AC-2 by the still, LCP observer and trace steps · AC-3 by the three skip steps and the no `connection` step · AC-4 by the 390 wide and single URL steps · AC-5 by the attribute and fade steps · AC-6 by the Pause, measure, phone position and tab order steps · AC-7 by the scroll, tab switch, early scroll and Back button steps · AC-8 by the Low Power Mode step · AC-9 by the error event, request blocking, 15 s and fast press steps · AC-10 by the two reduced motion change steps · AC-11 by the content removal steps · AC-12 by the four gate steps and the dev start step · AC-13 by the script, `ffprobe` and seam steps · AC-14 by the `_headers`, `curl` and CSP steps · AC-15 by the storage and reload steps · AC-16 by the production and preview build steps
