# 0003 · Hero video loop: decision record

_Decision history for [index.md](index.md). The build spec lives there._

## Context

The approved Stage Cut design leads the Home page with motion: the show itself, playing behind the headline. Today the hero is a still photo only (scope feature 3), with a comment in `components/Hero/Hero.tsx` marking where the loop belongs. Spec 0001 listed this loop as a follow-up, and scope feature 4 is waiting on this decision.

The forces:

- **Speed.** The still is the LCP image and loads with `fetchpriority="high"`. (Measured on 2026-11-26: that holds in a phone width view, but desktop Chrome leaves an image that fills the viewport out of LCP and reports hero text. The reasoning stands either way, since the still is still the first and biggest thing to load.) A 2 MB video that competes with it for bandwidth would slow the one number that matters most on a marketing page.
- **Accessibility.** Motion that starts by itself and runs longer than 5 seconds needs a way to pause it (WCAG 2.2.2). Visitors with reduced motion turned on should not get it at all.
- **Data.** Many visitors arrive on phones, often on mobile data. The video is decoration; nobody should pay for it who has asked their browser to save data.
- **Hosting rules already in place.** The site is a static export on Cloudflare Pages. The CSP (the security policy in `public/_headers`) allows media from the site's own origin only. Files under `/media/` are cached as immutable, so a file can never be replaced in place. The build already fails on missing or oversized media, and a production build already fails while drafted content remains.
- **Source footage.** The loop is cut from clip02, which carries a burned in "STAN LEE PRODUCTION" watermark. Clean exports are owed by the owner (spec 0001 follow-up).

The design handoff already fixes the look and timing: clip02 from 6.0 s to 13.0 s, no audio, a 300 ms fade to black at the loop point, a 400 ms fade in, and a 44 px Pause control (`docs/design-handoff/motion-plan.md` rows 2 and 3, `pages/home.md`, `art-direction.md`).

## Options considered

### Option 1: Late mounted client island over the still

The server renders the hero as today. A small client island creates the `<video>` in the browser after the page and the still have loaded, only if the motion, data, and connection checks pass, and owns the Pause button.

**Pros**:
- The video cannot compete with the LCP image, because it does not exist until the still is done.
- Skipped visitors download zero video bytes, and the phone size can be chosen before any request.
- Every state (blocked, failed, paused) has one owner, so each can be tested.

**Cons**:
- A new client island on Home, with several states to build and verify.
- With JavaScript off there is no motion at all.

### Option 2: Plain `<video autoplay muted loop playsinline poster>` in the HTML

The simplest markup: the browser handles loading and playback, with media queries on `<source>` for the phone size.

**Pros**:
- Almost no JavaScript; works before hydration.
- One element, familiar to anyone.

**Cons**:
- The browser starts fetching the video during page load, competing with the LCP image.
- No way to honour Save-Data or a slow connection, and reduced motion can only hide the video with CSS after it has been downloaded.
- The Pause button still needs a client island, so the saving is small.

### Option 3: No video on phones, loop on desktop only

Same as Option 1, but below 768 px the hero is always the still.

**Pros**:
- Zero video data on phones, and no phone encode to make or gate.

**Cons**:
- Phones are a large share of visits, and they lose the motion the approved design leads with.
- The saving over a 1 MB phone file loaded late is modest.

## Rationale

The LCP force decides it. Any markup that puts a `<video>` in the HTML lets the browser fetch it while the still is loading; mounting it afterwards removes the contest outright instead of managing it. The data force points the same way: only script running before the request can honour Save-Data and a slow connection, or choose the smaller file.

Option 2 looks simpler but is not, because WCAG 2.2.2 demands a Pause control and that control needs a client island anyway. Once the island exists, letting it own the whole life of the video costs little and makes blocked autoplay and load failure explicit states instead of accidents. Option 3 saves about 1 MB per phone visit, late, for visitors who have not asked to save data; that is a poor trade against losing the design's lead on the device most visitors use.

Building from the watermarked clip02 now keeps feature 4 moving, and the `drafted` flag means that choice cannot reach production by accident. The versioned file name and the single content path make the clean export a new encode and a one line edit, with no cache problem.
