# 0003. Hero video loop: a late loaded, pausable background loop over the still

**Date**: 2026-11-26
**Status**: Accepted

## Summary

The home hero gets a 7 second silent video loop that fades in over the hero photo. The photo stays the first thing painted, the video never counts toward LCP (the largest paint, the number that sets the page's speed score) and never slows it, and the video is only requested after the page and the photo have finished loading. A small client island (a piece of the page that runs JavaScript in the browser) decides whether to load it at all, picks a smaller file on phones, and gives the visitor a Pause and Play button. Visitors who ask for less motion, less data, or who are on a slow connection never download it. Until the owner approves the watermarked clip or supplies a clean one, the loop shows in preview builds only.

## Requirements

**User stories**:
- As an event manager landing on Home, I want to see the show in motion straight away so that I can judge the energy before I read a word.
- As a visitor who finds motion distracting, I want to stop the loop, or never get it, so that I can read the page in peace.
- As a visitor on a phone or a weak connection, I want the page to stay fast and light so that the video never costs me time or data I did not choose to spend.
- As the site owner, I want to swap in a clean clip later with one content edit, I want the build to fail if a loop file is missing or too heavy, and I do not want a watermarked clip going live without my say.

**Acceptance criteria**:
- **AC-1**: The server rendered HTML of `/` contains no `<video>` inside the hero. No request for any `hero-loop` file is made before both of these are true: the document has finished loading (`load` has fired) and the hero still has finished loading. This holds on a first load and on arriving at Home through a site link. With JavaScript off, the hero is the still only and has no Pause button.
- **AC-2**: The hero still keeps its `<picture>`, sources, `loading="eager"`, and `fetchPriority="high"`, and is never hidden, faded, or animated. The only change to it is a `data-hero-still` attribute on the `<img>`. On `/`, no LCP entry is ever reported for a `VIDEO` element or for a `hero-loop` URL. With the loop on, the LCP element is one that is also reported with the loop off: the still `<img>` where the browser counts it, or a hero or header text element (such as the `H1`) where it does not (desktop Chrome leaves an image that fills the viewport out of LCP). The LCP time is not made worse by the loop: over five runs each on the same throttled profile, the median with the loop on is no more than 100 ms later than the median with `hero.video` removed.
- **AC-3**: The loop is skipped (no video element, no video request, no button) when any of these is true at the moment the island checks: `prefers-reduced-motion: reduce` matches; `navigator.connection.saveData` is `true`; `navigator.connection.effectiveType` is `slow-2g`, `2g`, or `3g`. Browsers without `navigator.connection` are treated as not slow and not saving data.
- **AC-4**: When the loop is not skipped, the island picks one size once per arrival on Home: the 960 px file if `(max-width: 767px)` matches at that moment, otherwise the 1280 px file. Requests go to exactly one `hero-loop` URL per arrival, and resizing the window never requests the other one.
- **AC-5**: When `play()` succeeds, the video fades from opacity 0 to 1 over `--dur-slow-1` with `--ease-expr-enter` (0 ms under reduced motion, by the token; that is intended), and loops without end. The video is muted, `playsInline`, has no audio track, is `aria-hidden="true"`, is not focusable, and shows no native controls.
- **AC-6**: Once the loop is playing, a Pause button is shown. It is a real `<button>`, at least 44 by 44 px, showing an icon plus the word "Pause" with the accessible name "Pause background video". Pressing it freezes the video on the current frame (the frame stays visible) and changes the button to a play icon, the word "Play", and the name "Play background video". Pressing it again resumes from that frame. Focus stays on the button through both changes. It sits bottom right at 768 px and up (`right: var(--pad-x)`, `bottom: 72px`) and top right below 768 px (`top: 84px`), and comes after the hero CTAs in tab order.
- **AC-7**: The loop only plays while at least 25% of the hero is in the viewport and the tab is visible. If that is not true when the video is ready to start, it waits and starts the first time it becomes true. While playing it pauses by itself when it stops being true and resumes when it is true again. It never resumes by itself after the visitor pressed Pause. The button's label does not change during these automatic pauses.
- **AC-8**: If any `play()` call is rejected with `NotAllowedError` (for example iPhone Low Power Mode), the still shows, and the button appears or stays in its Play state. Pressing it starts or resumes the loop.
- **AC-9**: The island gives up for the rest of that arrival on Home, removing the video and the button and stopping the download, when: the video reports an `error`; a `play()` call is rejected with anything other than `NotAllowedError` or `AbortError`; or 15 seconds pass after the first `play()` call without the loop having played. No message, no retry, no layout shift, and no console error or unhandled rejection from our code. If the button had focus when it was removed, focus moves to the hero `<section>`.
- **AC-10**: If `prefers-reduced-motion: reduce` starts to match: when the loop has been visible (playing or paused), it pauses on its current frame and the button moves to its Play state (the visitor may still press Play); when the loop has never been visible (still loading, or autoplay blocked), the island removes the video and any button, as in AC-9. Turning reduced motion off again never starts the loop by itself.
- **AC-11**: The loop's path lives in `content/hero.ts` as an optional `video: { src }`, where `src` matches `/media/home/hero-loop-v<N>-1280.mp4`. The 960 px path is derived by name in `lib/media.ts`. Removing the `video` key gives a still only hero with no island rendered and no other code change.
- **AC-12**: When `hero.video` is present, `npm run build` and the start of `npm run dev` fail with a clear message naming the file if `src` does not match the pattern, if either file is missing from `public/`, if the 1280 px file is over 2.5 MiB (2,621,440 bytes), or if the 960 px file is over 1.25 MiB (1,310,720 bytes).
- **AC-13**: Both shipped files are produced by `media-work/process-hero-loop.mjs` with the settings in this spec: H.264 MP4, `yuv420p`, `faststart`, 7.0 s long, 25 fps, no audio stream, 1280×720 and 960×540. The last frame of each is black.
- **AC-14**: `public/_headers` is byte identical before and after this feature. `/` logs no CSP violation while the loop is loading, playing, paused, blocked, or failed. The loop files are served with the existing `/media/*` immutable cache header.
- **AC-15**: The feature stores nothing in the browser: no cookie, `localStorage`, or `sessionStorage` entry. A new arrival on `/` starts the loop again even if it was paused before.
- **AC-16**: While `"video"` is listed in the hero's `drafted` array, a preview build shows the loop and warns, and a build with `SITE_BUILD_MODE=production` fails naming `hero.video`. Removing `"video"` from `drafted` (owner approval, or a clean clip) lets the production build pass.

## Decision

**Chosen option**: Option 1: Late mounted client island over the still.

Add `components/client/HeroVideo/`, a leaf client island that mounts a muted, looping MP4 `<video>` once the page and the still have loaded and the motion, Save-Data, and connection checks pass, picks the 960 px or 1280 px file once, fades in over the still, and owns a Pause and Play button; the file path lives in `content/hero.ts`, the build gate checks both files, and the `drafted` flag keeps the watermarked clip out of production.

**Implementation skills**: `vercel-react-best-practices` (`vercel-labs/agent-skills`, `.agents/skills/vercel-react-best-practices/`)

Smaller calls made here, each with its runner up:

| Call | Pick | Why | Runner up |
|---|---|---|---|
| Formats | H.264 MP4 only | The handoff's own test shows WebM saving about 5% (1.9 MB against 2.0 MB), while VP9 support on iPhone is patchy and a failed decode would lose the loop there. Two files, one encode path | WebM VP9 first, then MP4 (the first pick in the design conversation, reversed after the cross check) |
| How playback starts | Call `play()` as soon as the video is mounted and visible, with no `autoplay` attribute and no wait for `canplay` | iOS may not buffer until `play()` is called, so waiting for `canplay` can hang. The returned promise is the only reliable autoplay test | `autoplay` attribute plus a timer |
| Seam fade | Fade out to black from 6.66 s for 0.3 s, no fade in | The last frame at 25 fps is at 6.96 s, so the fade must end there. A fade in at the start would make the first reveal cross from the still to black | 150 ms out plus 150 ms in |
| `poster` | None | The still sits under the video and is the poster; `home-loop-poster` from the art direction is not needed | Ship the 55 KB poster anyway |
| Size units | MiB, to match the existing gate in `schema/validate.ts` | One unit across all media limits | Decimal MB |
| Button in the DOM | Island rendered last inside the hero, layered with `z-index` | Puts the button after the CTAs in tab order | Island between the still and the scrim |
| Phone breakpoint | `(max-width: 767px)` | The site's existing phone breakpoint in `Hero.module.css` | A DPR aware rule |
| Stuck loading limit | 15 seconds | Long enough for 2.5 MiB on a modest link, short enough to stop a hopeless download | 8 seconds |
| Watermark gate | Reuse the `drafted` array | The same owner approval switch the drafted copy lines use; no new mechanism | A `draft: true` field on `video` |

## Feature design

**Data model sketch** (content shape, no database):
- `heroSchema` in `schema/content.ts` gains `video: z.strictObject({ src: z.string().regex(HERO_LOOP) }).optional()`, and its `drafted` list becomes `drafted(["lead", "proof", "video"])`.
- `content/hero.ts` gains `video: { src: "/media/home/hero-loop-v1-1280.mp4" }` and `drafted: ["lead", "proof", "video"]`. `scanForPlaceholders` already reports every key in `drafted`, so no change is needed there.
- New in `lib/media.ts`:
  - `export const HERO_LOOP = /^\/media\/home\/hero-loop-v\d+-1280\.mp4$/`.
  - `export type HeroLoopSources = { lg: string; sm: string }`.
  - `export function heroLoopSources(src: string): HeroLoopSources`: `lg` is `src`; `sm` is `src` with `-1280.mp4` replaced by `-960.mp4`.
- A new encode is a new version number (`v2`, `v3`). Old versions are deleted from `public/` in the same commit that changes the content path.

**State transitions** (in the browser, per arrival on Home):

State: `phase` (`off` · `loading` · `shown` · `blocked` · `failed`), `userPaused` (boolean, starts `false`), and `visible` (true when the hero's intersection ratio is 0.25 or more and `document.visibilityState === "visible"`).

All playback goes through one helper, `safePlay()`: it calls `video.play()` and always handles the promise. Resolved → `phase = shown` (opacity 1, button shown, label from `userPaused`). `AbortError` → ignored. `NotAllowedError` → `phase = blocked`, `userPaused = true` (button shown as Play; video keeps whatever opacity it had). Any other rejection → `failed`.

- `off` (server render and first client render; nothing rendered). After mount: wait until `document.readyState === "complete"` (else the window `load` event) and until the still (`img[data-hero-still]`) has `complete === true` (else its `load` or `error` event). Then run the AC-3 checks. Fail → stay `off` for good. Pass → `loading`.
- `loading`: video mounted at opacity 0, no button. Set `muted` and `defaultMuted` to `true` on the element, start observing visibility. As soon as `visible` is true, call `safePlay()` and start the 15 second timer. If 15 seconds pass without reaching `shown` → `failed`.
- `shown`, button pressed: if playing → `video.pause()`, `userPaused = true`. If paused by the visitor → `userPaused = false`, `safePlay()`.
- `shown` with `userPaused === false`: `visible` turns false → `video.pause()`; turns true → `safePlay()`.
- `blocked`, button pressed → `userPaused = false`, `safePlay()`.
- Reduced motion starts to match: in `loading` or in `blocked` when the video has never been `shown` → `failed`; in `shown`, or `blocked` after having been `shown` → `video.pause()`, `userPaused = true`.
- `error` event on the video in any phase → `failed`.
- `failed` is terminal: clear the timer and observers, call `video.removeAttribute("src")` then `video.load()` so the download stops, unmount the video and the button. If `document.activeElement` was the button, focus the hero `<section>`.
- Unmount (leaving Home) runs the same teardown.

**Interface surface** (no network API; component and file surface):

| Surface | Kind | Inputs | Output / behaviour | Key errors |
|---|---|---|---|---|
| `components/client/HeroVideo/HeroVideo.tsx` (`"use client"`, `export function HeroVideo`) + `HeroVideo.module.css` | client island | `sources: HeroLoopSources` | the state machine above; renders a fragment: `<video>` then `<button>`, or nothing | see `failed` |
| `components/Hero/Hero.tsx` | server component | `hero.video` | renders `{hero.video ? <HeroVideo sources={heroLoopSources(hero.video.src)} /> : null}` as the last child of the hero `<section>`; adds `tabIndex={-1}` to the `<section>` and `data-hero-still` to the still `<img>`; removes the placeholder comment | none |
| `components/Hero/Hero.module.css` | styles | none | `.hero { isolation: isolate }`, `.hero:focus { outline: none }`, `.scrim { z-index: 1 }`, `.content` and `.proof` `{ z-index: 2 }` | none |
| `lib/media.ts` (`heroLoopSources`, `HERO_LOOP`) | pure helper | the content `src` | the two paths | none |
| `schema/content.ts` (`heroSchema`) | Zod schema | content | optional `video`, pattern checked; `"video"` allowed in `drafted` | bad pattern or unknown key fails the build |
| `schema/validate.ts` media gate | build gate | parsed `hero.video`, `public/` | throws on a missing or oversized file | build fails naming the file and its size |
| `media-work/process-hero-loop.mjs` | local script (gitignored), run as `node media-work/process-hero-loop.mjs v1` | version label; clip02 source | writes both files to `public/media/home/`, prints each size | exits non zero if `ffmpeg` is missing, the source is missing or not 16:9, a file is over its limit, or the last frame is not black |

Markup the island renders from `loading` on:

```tsx
<video ref={ref} src={pick} className={shown ? `${styles.video} ${styles.on}` : styles.video}
       muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1}
       disablePictureInPicture disableRemotePlayback onError={fail} />
```

- `pick` is `sources.sm` if `matchMedia("(max-width: 767px)").matches` when entering `loading`, else `sources.lg`. It is read once.
- If React warns about `disablePictureInPicture` or `disableRemotePlayback` in dev, set them on the element in the same effect that sets `muted`.
- Visibility: one `IntersectionObserver` on the `<video>` (it fills the hero) with `threshold: [0, 0.25]`, reading `entry.intersectionRatio >= 0.25` (not `isIntersecting`), plus a `visibilitychange` listener.
- CSS: `.video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; opacity: 0; transition: opacity var(--dur-slow-1) var(--ease-expr-enter); pointer-events: none }`, `.on { opacity: 1 }`.
- Button CSS, from `boards/Home.dc.html` `.vpause`: `position: absolute; right: var(--pad-x); bottom: 72px; z-index: 3; background: rgba(11,11,12,0.6); border: 2px solid #fff; color: #fff; min-height: 44px; min-width: 44px; padding: 0 14px; display: inline-flex; align-items: center; gap: 8px; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer`. Hover: `background: rgba(11,11,12,0.85)`. No text transform. Below 768 px: `bottom: auto; top: 84px`. These literal values come from the board and stay literal. The global focus ring applies. The button appears at once, with no animation of its own.
- Icons: inline SVG, `width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"`. Play is `M7 4l13 8-13 8z` (from the board); Pause is `M6 4h4v16H6zM14 4h4v16h-4z`.

Encode command, run once per width (`W` is `1280`, then `960`). `SRC` is clip02's source, found with the same lookup order `process-videos.mjs` uses for `clip02`; the script warns if it has to fall back to the already compressed `clip02-720.mp4`, and exits if `ffprobe` shows the source is not 16:9.

```
ffmpeg -y -v error -ss 6 -i SRC -t 7 -an -vf "fps=25,scale=W:-2,fade=t=out:st=6.66:d=0.3" -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart hero-loop-vN-W.mp4
```

After each encode the script extracts the last frame and checks it is black (mean luma under 20 of 255). The 1280 px setting was tested in the handoff at about 2.0 MB; the 960 px setting is not yet tested. If a file lands over its limit, raise CRF one step at a time (up to 4 steps) and record the final value in the script; past 4 steps, stop and raise it with the engineer.

**Value sourcing**:

| Action | Value produced / displayed | Source |
|---|---|---|
| Render hero | whether the island exists | `hero.video` present in `content/hero.ts` |
| Render hero | the two file paths | `heroLoopSources(hero.video.src)` in `lib/media.ts` |
| Decide to load | page has loaded | `document.readyState === "complete"`, else the window `load` event |
| Decide to load | still has loaded | `document.querySelector("img[data-hero-still]")`: `complete`, else its `load` or `error` event |
| Decide to load | reduced motion | `matchMedia("(prefers-reduced-motion: reduce)")`, plus its `change` event (AC-10) |
| Decide to load | Save-Data | `navigator.connection?.saveData === true` |
| Decide to load | slow connection | `navigator.connection?.effectiveType` in the constant set `slow-2g`, `2g`, `3g` (in the component) |
| Pick size | phone or not | `matchMedia("(max-width: 767px)").matches`, read once when entering `loading` |
| Fade in | duration and easing | `--dur-slow-1`, `--ease-expr-enter` in `styles/tokens.css` |
| Button | visible word and accessible name | fixed UI labels in code: "Pause" / "Play", "Pause background video" / "Play background video" |
| Button | which label shows | `userPaused` |
| Button | position and look | constants in `HeroVideo.module.css` (from the board), `--pad-x` token |
| Auto pause | visible fraction of the hero | `IntersectionObserver` on the `<video>`, ratio `0.25` (constant) |
| Auto pause | tab hidden | `document.visibilityState` on `visibilitychange` |
| Blocked or failed | which one | the rejection `name` in `safePlay()`; the `error` event on the video |
| Give up | time limit | constant `LOAD_TIMEOUT_MS = 15000` in the component, counted from the first `safePlay()` |
| Give up | where focus goes | the hero `<section>`, found as `closest("section")` from the still `<img>` |
| Build gate | size limits | new constants in `schema/validate.ts`: `MAX_LOOP_LG_BYTES = 2.5 * 1024 * 1024`, `MAX_LOOP_SM_BYTES = 1.25 * 1024 * 1024` |
| Build gate | file exists, file size | `publicFileSize()` already in `schema/validate.ts` |
| Production gate | whether the clip is approved | `"video"` in `hero.drafted` (content) |
| Encode | trim, length, fade, CRF | this spec (from `art-direction.md`, fade timing corrected) |
| Encode | version label | script argument, must match the content path |

**Key invariants**:
- The still is never hidden, faded, moved, or delayed by this feature.
- No `hero-loop` byte is requested before the page and the still have loaded, or at all when a skip check matches.
- Requests go to at most one `hero-loop` URL per arrival on Home.
- The button exists if and only if a video element exists and has reached `shown` or `blocked`.
- The loop never plays while under 25% visible or in a hidden tab, and never resumes by itself once `userPaused` is `true`.
- Every `play()` call goes through `safePlay()`; no promise is left unhandled.
- Files under `/media/` are write once; a new encode is a new version.
- Business copy stays in `content/`; only the four fixed UI labels above live in code.
- No new origin, no change to `public/_headers`, nothing stored in the browser.

**Security model**: public, read only static files. No user input, no auth, no personal data, no storage. The only security surface is the CSP, which stays unchanged (`media-src 'self'` already covers the loop). The island sets no inline styles.

**Configuration required**: none. Encoding needs `ffmpeg` and `ffprobe` on PATH (already installed on the build machine).

**Critical test scenarios** (each maps to an acceptance criterion):
- Happy path, desktop: load `/` at 1440; the network panel shows `hero-loop-v1-1280.mp4` starting after `load` and after the still; the loop fades in; Pause appears bottom right. Verifies **AC-1**, **AC-4**, **AC-5**, **AC-6**.
- Happy path, phone: same at 390; the file is the `-960` one; Pause is top right, clear of the header and the sticky phone bar. Then widen the window: no request to the other URL. Verifies **AC-4**, **AC-6**.
- Site link arrival: open `/portfolio` first, then follow the link to Home with the network throttled; the loop request starts only after the still has loaded. Verifies **AC-1**.
- No JS: disable JavaScript; the hero is the still, no button; view source shows no `<video>` in the hero. Verifies **AC-1**.
- LCP: (a) Chrome performance trace on a throttled profile, five runs with `hero.video` present and five with it removed; the median LCP time with the loop is no more than 100 ms later, and the LCP element with the loop is one also seen without it. (b) On the preview, paste a `PerformanceObserver` for `largest-contentful-paint` in the console before load (or use a snippet), leave the page idle for 10 seconds with no input, on desktop and phone; no entry has a `VIDEO` element or a `hero-loop` URL, and each entry's element is the still `<img>` or hero or header text. Verifies **AC-2**.
- Skips: emulate reduced motion; then Save-Data (an override of `navigator.connection`); then Slow 3G throttling. Each time: no video request, no button. Verifies **AC-3**.
- Pause and play: press Pause; the frame freezes and stays visible; the label and name swap; focus stays; press Play; it carries on. Press Pause and Play quickly several times: no console error. Tab from the top: the button comes after "See the work". Verifies **AC-6**, **AC-9**.
- Out of view: scroll down past the hero and back; switch tabs and back; the loop pauses and resumes. Press Pause, scroll away and back; it stays paused. Reload and scroll past the hero before the loop appears; it does not start until you scroll back. Go to another page and come back with the browser Back button; the loop is playing or resumes. Verifies **AC-7**.
- Blocked autoplay: iPhone in Low Power Mode (or Chrome with autoplay set to need a gesture); still shows, button reads Play; tap starts the loop. Verifies **AC-8**.
- Failure: block `*hero-loop*` in devtools request blocking; the hero stays the still, no button, no layout shift, no error from our code. Then throttle so the file cannot play within 15 seconds; the request is cancelled and the hero stays the still. Verifies **AC-9**.
- Reduced motion change: with the loop playing, turn on reduced motion in devtools rendering; the loop freezes and the button reads Play. Repeat while the loop is still loading; the video is removed and no button appears. Verifies **AC-10**.
- Content switch: remove `video` (and `"video"` from `drafted`) in `content/hero.ts`; the build passes and `/` has no island. Verifies **AC-11**.
- Build gate: set `src` to a wrong pattern, then delete one of the two files, then drop a 3 MiB file under the 1280 name; `npm run build` fails naming each. Verifies **AC-12**.
- File check: `ffprobe` each file shows h264, `yuv420p`, no audio stream, 25 fps, 7.0 s, the right frame size; the script's last frame check passes; watch the seam. Verifies **AC-13**.
- Pages preview: `curl -I` a loop file shows the immutable cache header; on the custom domain host from spec [0004](../0004-video-range-delivery.md) (never `pages.dev`, which always answers `200`), a range request returns `206`; the console shows no CSP violation in any state; `git diff` on `public/_headers` is empty. Verifies **AC-14**.
- Storage: devtools Application tab shows no new cookie or storage entry; reload after pausing starts the loop again. Verifies **AC-15**.
- Production gate: with `"video"` in `drafted`, `SITE_BUILD_MODE=production npm run build` fails naming `hero.video`; a preview build warns and shows the loop. Verifies **AC-16**.

## Build plan

Build approach: **Tracer Bullet** (scope header). Slice 1 runs one file through every layer (encode, content, schema, helper, island, real host) and proves the two riskiest claims on real devices: the loop does not hurt the LCP, and it starts on an iPhone. Later slices thicken it.

**Slice 1: one file end to end, on a Pages preview**
1. [x] Write `media-work/process-hero-loop.mjs` with the source check, the encode, and the last frame check; produce `hero-loop-v1-1280.mp4`. Satisfies **AC-13**.
2. [x] Add `video` and the `"video"` drafted key to `heroSchema` and `content/hero.ts`; add `heroLoopSources` and `HERO_LOOP` to `lib/media.ts`. Satisfies **AC-11**, **AC-16**.
3. [x] Build `components/client/HeroVideo/`: nothing on the server; wait for `load` and the still; the three skip checks; mount the video; `safePlay()` with the `shown` and `blocked` outcomes; the fade; the Pause and Play button with its labels, look, and positions. Render it last in `Hero.tsx` with the `data-hero-still` and `tabIndex` additions, and add the stacking rules to `Hero.module.css`. Satisfies **AC-1**, **AC-2**, **AC-3**, **AC-5**, **AC-6**, **AC-8**, **AC-15**.
4. [x] Deploy a Pages preview; run both LCP checks, the no JS check, the console, and cache header checks there on desktop; run the range request check and the real iPhone checks (normal and Low Power Mode) on the custom domain host from spec 0004. Satisfies **AC-2**, **AC-8**, **AC-14**.

**Slice 2: the phone file and the gate**
5. [x] Produce `hero-loop-v1-960.mp4`, tuning CRF if needed; add the one time size pick. Satisfies **AC-4**, **AC-13**.
6. [x] Add the hero loop file and size checks to the media gate in `schema/validate.ts`. Satisfies **AC-12**.

**Slice 3: the other states**
7. [x] Add the visibility tracking (start only when visible, automatic pause and resume, respecting `userPaused`). Satisfies **AC-7**.
8. [x] Add `failed`: the `error` handler, other rejections, the 15 second limit, the real download stop, and the focus move. Satisfies **AC-9**.
9. [x] Add the reduced motion `change` listener. Satisfies **AC-10**.
10. [x] Run every critical test scenario on a fresh Pages preview, desktop and phone, including AC-6 and AC-8 again since slice 3 changed the state logic. Satisfies **AC-1** to **AC-16**.

## Consequences

**Positive**:
- The Home page leads with the show in motion, as designed, with no cost to the LCP.
- Visitors who asked for less motion or less data, or who are on a slow link, pay nothing.
- Phones download about half of what desktops do.
- A clean clip later is one encode and one content edit.
- The watermarked clip cannot reach production without a deliberate edit.
- No change to the CSP, hosting, cost, or deploy steps.

**Negative / tradeoffs**:
- Production builds stay blocked by one more drafted item until the owner approves the watermark or sends a clean clip.
- Two more binary files in git per version (about 3 MB), and git history keeps every version for good.
- A third client island on Home, with states that need a real iPhone to verify.
- Slow connection detection works in Chromium only; Safari and Firefox visitors on a weak link still start the download, bounded by the 15 second limit.
- With JavaScript off, or before the island runs, there is no motion.
- Each arrival on Home starts the loop again, even for someone who paused it last time.
- The loop restarts with a hard cut from black to the first frame, since only the end is faded.
- MP4 only gives up the small saving WebM would bring to Chrome and Firefox.

**Neutral**:
- AC-2 was reworded on 2026-11-26 after `/check verify`. Desktop Chrome never reported the still as the LCP element (it reported the `H1` or a header link), because it leaves an image that fills the viewport out of LCP; in a 390 px wide view the still was the LCP element. So the criterion now tests what the feature controls: the video never counts toward LCP and never makes it later. No code change follows from this.
- `home-loop-poster` from `art-direction.md` is not produced; the still does that job.
- `Hero.module.css` gains explicit stacking where it relied on DOM order, and the hero becomes its own stacking context.
- The handoff asked for WebM then MP4 and a fade "on `canplay`"; this spec overrides both (MP4 only, fade when `play()` resolves).
- The handoff board shows the button as icon plus word; the accessible name contains the visible word (WCAG 2.5.3).
- Media limits in this spec are in MiB, like spec 0001.

## Follow-up

- [ ] Owner: approve showing the "STAN LEE PRODUCTION" watermark in the hero, or supply a clean clip02 export. On approval, remove `"video"` from `drafted`. On a clean clip, run the script as `v2`, change the path in `content/hero.ts`, delete the `v1` files in the same commit, and remove `"video"` from `drafted`.
- [ ] Owner or designer: judge the loop seam on the final encode (`motion-plan.md` lists it as not yet proven). If the cut from black reads badly, try 150 ms out plus 150 ms in as a new version.
- [ ] The 960 px CRF value is untested; record the final one in the script once tuned.
- [ ] For `/sync`: `content/AGENTS.md` should record the `hero.video` field, the `"video"` drafted key, the `hero-loop-v<N>` naming rule, and the two size limits.
- [ ] Tick the hero loop follow-up in spec 0001 once this ships.
