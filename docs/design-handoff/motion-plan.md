# Stage 8: Motion plan (Polished, Direction A)

Feel: **cut · lift · glide**. Tokens in `tokens.css` (IBM Carbon durations and expressive easings).
Library: **none**. CSS transitions and keyframes, the existing `ScrollFX` island (IntersectionObserver, `data-reveal`), plus one new client island `ServicesCarousel`. That means no added dependency, and it fits the CSP.
One orchestrated moment per page: Home = hero sequence. Other pages = H1 bar wipe.

## Allowed at Polished
State transitions, reveal on scroll for 2–3 chosen sections, one hero sequence on load, one carousel. **Not used:** pinned scroll, parallax, image sequences, 3D models, smooth-scroll libraries, scroll-jacking.

## Animation table

| # | What | Trigger | Property, duration, easing | Reduced motion | Touch | Keyboard |
|---|---|---|---|---|---|---|
| 1 | Hero sequence (Home) | Page load | Red bar `scaleX 0→1` `--dur-slow-2` `--ease-expr-standard`; then H1, subline and CTAs lift `--distance-reveal` + fade, `--dur-slow-1` `--ease-expr-enter`, `--stagger-hero` (80 ms) | Everything shown at once, no movement | Same | Not applicable; focus order is unaffected |
| 2 | Hero still → video | Video `canplay` | Video `opacity 0→1`, `--dur-slow-1`. The still (LCP image) is never animated or hidden | No video loaded; the still only | Same; `playsinline muted` | Pause/Play button (bottom-right, 44 px, label changes); pausing also stops the loop |
| 3 | Hero loop | Plays by itself, 7 s loop | 300 ms fade to black at the loop seam (in the encode) | Off | Same | Pause button above (WCAG 2.2.2) |
| 4 | Section H2 bar wipe | Section 20% in view (`ScrollFX`) | Bar `scaleX` `--dur-slow-2` `--ease-expr-standard`; H2 lift `--dur-slow-1` | Bar shown, no wipe | Same | Not applicable |
| 5 | Group reveal | Services, credibility points, portfolio teaser only | Lift + fade `--dur-slow-1` `--ease-expr-enter`, `--stagger-list` 40 ms, last item starts by 400 ms | Shown | Same | Not applicable |
| 6 | **Services carousel** (signature, option 3) | Autoplay every `--autoplay-services` (4.5 s), with a progress bar | Tiles move `transform` (translateX/Z, rotateY ±40°, scale .8), `--dur-slow-2` `--ease-expr-standard` | No autoplay, no 3D turn: flat, instant change; arrows still work | **Below 1024 px:** flat swipe track (scroll-snap), front tile 85vw with the next one peeking, **autoplay off**. Swipe or arrows | Arrow buttons; Left/Right keys when the region is focused; dots are buttons; hidden tiles get `inert` |
| 7 | Carousel autoplay rules | – | Pauses on hover, on focus inside, and on Pause. **Stops for good after the first manual arrow, dot or swipe** (the user has taken control) | – | – | Pause button first in tab order within the region |
| 8 | Tile focus/hover | Hover, `:focus-visible`, or front tile | Image `scale 1.07` `--dur-slow-2`; name lift 6 px `--dur-slow-1`; red bar `scaleX` `--dur-slow-1` `--ease-expr-enter`; description fades in (front tile) | End state shown on the front tile, no zoom | Front tile always shows bar + description (no hover needed) | Same as hover on `:focus-visible` |
| 9 | 3D arrow buttons | Hover / press | `transform` + `box-shadow` `--dur-fast-2` `--ease-standard` (lift −3 px, press +6 px) | Colour change only | Press state on tap | Instant focus ring, 3 px white |
| 10 | Buttons and links | Hover / press | Background and colour `--dur-fast-2` `--ease-standard` | Same (colour is not motion) | Press state | Instant focus ring |
| 11 | Header condense | Scroll > 40 px (existing) | Background → `--raised` 95%, padding shrinks, `--dur-mod-2` | Instant | Same | Not applicable |
| 12 | Mobile menu | Tap menu | Panel opacity + translateY 8 px, open `--dur-mod-2` `--ease-expr-enter`, close `--dur-mod-1` `--ease-expr-exit` | Opacity only, ≤ 150 ms | – | Escape closes, focus is trapped and then returned |
| 13 | Portfolio video tiles | Tap / click | Play icon scale 1.1 on hover `--dur-fast-2`; the video plays in place with controls | Same | Play icon always visible | Enter/Space plays |
| 14 | Page change | Route change | See decision below | – | – | Focus moves to H1 |

## Page transition: decision needed
- **Recommended: no true page transition.** Each page's H1 bar wipe (#4) plays on arrival. True same-document View Transitions with the App Router need Next's experimental `viewTransition` flag or React's canary `<ViewTransition>`; the skill rule says to use those only by explicit choice.
- Alternative: enable `experimental.viewTransition` (a cross-fade with the red bar sweeping across). Record it as experimental and test before launch.

## Performance
- Only `transform` and `opacity` animate (except the button colour changes).
- The hero still is the LCP element: never lazy, never animated.
- The video loads after `load`, with `preload="none"` until then; it's skipped entirely under reduced motion and on Save-Data.
- `ServicesCarousel` is the only new client island. `ScrollFX` stays the single reveal controller.

## Motion study (Stage 10)
Built into the interactive "Home · desktop 1440" board (study panel bottom-left: Replay hero, Reduced motion, Video state). It proves the feel, not the production code.

**Storyboard: Home hero load + services**
| Frame | Time | What has changed |
|---|---|---|
| 1 | 0 ms | Hero still (LCP) and scrims visible; header and proof line in place. Red bar at scaleX 0 |
| 2 | 240 ms | Red bar about 40% across the slant; H1 starts lifting (24 px below, fading in) |
| 3 | 700 ms | Bar complete; H1 settled; subline and CTAs finishing their lift (last starts at 400 ms, ends at 800 ms) |
| 4 | Video `canplay` (about 0.5–2 s) | Loop fades up over the still (400 ms); Pause button appears bottom-right |
| 5 | Services in view, then every 4.5 s | H2 bar wipes, heading lifts; carousel turns one step in 3D (700 ms); progress bar refills |

**Real vs simulated in the study**
- Really moves: bar wipe, text lift, video fade-in and loop, pause, 3D carousel, autoplay with progress, hover pause, arrows, dots, the manual stop of autoplay, header condense, phone menu, phone swipe track, reduced-motion mode.
- Simulated: scroll reveals use CSS `animation-timeline: view()` (Chromium only; elsewhere content just shows) in place of the `ScrollFX` island; links go nowhere; "Video: loading/failed" are forced states.

## Check per project (not facts yet)
- 3D `rotateY` + `clip-path` rendering on Safari iOS (fallback: drop `clip-path` on the side tiles).
- Whether the loop seam fade looks right on the final encode.
