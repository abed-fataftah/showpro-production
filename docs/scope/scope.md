# Scope: Showpro Production, Stage Cut redesign

The marketing site for a live show production agency in Macau, Hong Kong, Malaysia and Singapore, rebuilt to the approved design handoff (Direction A, "Stage Cut": black, white and the logo crimson, Anton + Inter, slanted cuts). It serves event managers at hotels, casinos, corporates and malls, and its job is to turn a visit into a WhatsApp chat.

**Build approach:** Tracer Bullet (prove the whole thread first: foundation plus the Home hero, built to the design and live on a Pages preview, then thicken one section at a time, each shipped finished).
**Workflow:** Alpha (after `/develop`, `/check verify` on the real site). The project default level of rigor. `/architect` is the recommended first stop for a feature with a real decision, but skippable when you already know the build. Any feature can carry its own tag (e.g. `· Beta`) to do more or less.

**Design source:** `docs/design-handoff/` (decisions, `tokens.css`, `pages/home.md`, `pages/portfolio.md`, motion plan, art direction, boards). Only Home and Portfolio have approved page designs; About, Contact, Privacy and 404 get the new foundation and chrome now and a full page design later.
**Copy rule for this pass:** drafted lines from the handoff go into `content/` marked as placeholders, so preview builds work and the production build stays blocked until the owner approves them.

_These are recommendations to keep your build orderly, not requirements. Skip anything that does not fit: if you already know how to build a feature, use `/develop` and skip `/architect`. You decide when a feature is `done`._

## At a glance

| # | Feature | Phase | Status |
|---|---------|-------|--------|
| A | Site pages, content and build checks | Existing | existing |
| B | SEO and metadata | Existing | existing |
| C | Prototype UI and motion (gold) | Existing | existing |
| D | Portfolio video playback | Existing | in-progress |
| 1 | Stage Cut foundation | Foundation | in-progress |
| 2 | Global chrome | Foundation | in-progress |
| 3 | Home hero | Slice 1 | in-progress |
| 4 | Hero video loop | Slice 2 | done |
| 5 | Services carousel | Slice 2 | done |
| 6 | Venues section | Slice 2 | done |
| 7 | Work teaser and WhatsApp band | Slice 2 | done |
| 8 | Portfolio page redesign | Slice 3 | done |
| 9 | Other pages reskin | Slice 4 | in-progress |
| 10 | WhatsApp click analytics | Slice 5 | dropped |

## Already built

### A. Site pages, content and build checks · existing
Five static routes (home, portfolio, about, contact, privacy) plus 404, with all business copy typed in `content/*.ts` and checked by Zod and the placeholder scan at build time. code in `app/`, `content/`, `schema/`

### B. SEO and metadata · existing
Per route metadata, sitemap and robots from one route list and one site URL helper. code in `lib/seo.ts`, `lib/site-url.ts`, `app/sitemap.ts`, `app/robots.ts`

### C. Prototype UI and motion (gold) · existing
The current dark, gold and serif look with `ScrollFX` reveals and header condense. Features 1, 2 and 9 replace the look; `ScrollFX` stays as the motion controller. code in `components/`, `styles/`

### D. Portfolio video playback · in-progress
Clips encoded to 6 to 9 MB, tap to play island with sound, one at a time, off screen pause, failure state, media build gate, immutable caching. Built and checked locally; the Pages preview checks are still owed. Not committed yet.
**Done when:** every acceptance criterion in spec 0001 passes on a Pages preview, including iPhone Safari, range requests and the CSP console check.
- [x] Design it (spec): `/architect portfolio video playback`
- [x] Build it: `/develop portfolio video playback`
   - [x] Encode script, new clips and posters, content pointed at them (AC-7)
   - [x] Tap to play island, one at a time, off screen pause, failure state (AC-1 to AC-6, AC-11, AC-12)
   - [x] Media build gate and `/media/*` cache header (AC-8 to AC-10)
- [ ] Verify it: `/check verify portfolio video playback`
Spec [0001](../specs/0001-portfolio-video-playback/index.md) (updated 2026-11-29: AC-1, AC-5, AC-11, AC-12) · code in `components/client/PortfolioVideo/`, `lib/media.ts`, `schema/validate.ts`

## Foundations

### 1. Stage Cut foundation · in-progress
Swap in the approved design tokens and type (Anton + Inter, self hosted), base buttons, focus ring, red slant bar and slant cut utilities, so every page picks up the new look at once.
**Done when:** `styles/tokens.css` matches the handoff tokens, no gold or Cormorant remains anywhere, every page still renders and builds, the focus ring is 3 px white, and the contrast pairs in `decisions.md` hold.
- [x] `/develop stage cut foundation`
code in `styles/`, `app/layout.tsx`, `components/WhatsAppCTA/`

### 2. Global chrome · in-progress
Header (transparent over the hero, condensing on scroll), full screen mobile menu, sticky WhatsApp phone bar below 768 px, and the four column footer with the WeChat QR, per the Home page file's component table.
**Done when:** the header condenses after 40 px of scroll, the mobile menu traps focus and closes on Escape, the phone bar never covers a focused element, and the footer shows reach line, QR, email and privacy link on every page.
- [x] `/develop global chrome`
code in `components/Header/`, `components/client/MobileMenu/`, `components/PhoneBar/`, `components/Footer/`, `components/WhatsAppCTA/`, `lib/whatsapp.ts`

## Slice 1: the thread (foundation live on the real host)

### 3. Home hero · in-progress
The hero still (the LCP image) with scrims, the red bar wipe behind the H1, the drafted lead, both CTAs and the proof line, built to the design and deployed to a Pages preview. This is the thin thread that proves tokens, fonts, CSP and the placeholder flags on the real host.
**Done when:** the hero matches the approved board at 1440 and 390, the still loads eagerly with `fetchpriority="high"`, drafted lines are flagged placeholders that block a production build, and the Pages preview shows no CSP violations.
- [x] `/develop home hero` (built and checked locally at 1440, 1024, 768, 390 and 320; the Pages preview and its CSP check are still owed)
code in `components/Hero/`, `content/hero.ts`, `schema/content.ts` (`drafted` flag), `lib/media.ts`, `public/media/home/`

## Slice 2: thicken the Home page

### 4. Hero video loop · done
The 7 second silent loop from clip02 fading in over the still, loaded after `load`, with a Pause control, skipped under reduced motion and Save-Data (spec 0001 follow-up).
**Done when:** the loop never delays the LCP, has a visible Pause/Play control, is skipped under reduced motion and Save-Data, and stays within the CSP and the media build gate.
- [x] Design it (spec): `/architect hero video loop`
- [ ] Build it: `/develop hero video loop` (marked done 2026-11-28 on the engineer's call; still open: the iPhone Low Power Mode check on `showpro-production.pages.dev` (spec 0005 AC-3), and the owner's watermark approval before the loop can ship to production)
   - [x] One file end to end on a Pages preview: encode script and the 1280 clip, `hero.video` content and drafted flag, the island with late load, skip checks, fade, Pause/Play and blocked autoplay (AC-1 to AC-3, AC-5, AC-6, AC-8, AC-11, AC-13 to AC-16) (code built and checked locally on desktop Chrome; deployed to the preview host 2026-11-28, where desktop Chrome passed: no `<video>` in the server HTML, loop requested only after `load` and the still, LCP is the still, Pause/Play works, clean console, `206` ranges and immutable cache headers on both files; real iPhone checks, normal and Low Power Mode, passed per the engineer 2026-11-28; spec tasks 4 and 10 ticked on the engineer's call, the throttled five run LCP comparison was not recorded)
   - [x] Phone file, one time size pick and the media build gate (AC-4, AC-12, AC-13)
   - [x] Other states: play only when visible, give up cleanly on failure or after 15 s, reduced motion change (AC-7, AC-9, AC-10)
   - [x] Range delivery for iPhone: spec 0004 (custom domain test host, `206` passed 2026-11-27/28) was superseded on 2026-11-29 by spec [0005](../specs/0005-pages-dev-video-delivery.md): the site is served only from `showpro-production.pages.dev`, the custom domain and its rule were removed, and the engineer confirmed iPhone playback there (clips with sound, hero loop). Open: Low Power Mode and seeking (0005 AC-3, AC-4)
- [x] Verify it: `/check verify hero video loop`
Spec [0003](../specs/0003-hero-video-loop/index.md) · video delivery [0005](../specs/0005-pages-dev-video-delivery.md) (supersedes 0004)
code in `components/client/HeroVideo/`, `components/Hero/`, `content/hero.ts`, `schema/content.ts`, `schema/validate.ts`, `lib/media.ts`, `media-work/process-hero-loop.mjs`, `public/media/home/hero-loop-v1-*.mp4`

### 5. Services carousel · done
The four services as image tiles: 3D carousel with autoplay, pause, arrows and dots at 1024 px and up; a flat swipe track below that.
**Done when:** autoplay pauses on hover, focus and Pause and stops for good after a manual move; hidden tiles are inert; the swipe track has a non drag path; reduced motion gives a flat, instant change.
- [x] Design it (spec): `/architect services carousel`
- [x] Build it: `/develop services carousel`
   - [x] Tile images, `image` + `alt` on the Service schema, media build check (AC-10)
   - [x] Island: 3D stage, autoplay + progress, pause rules, swipe track, reduced motion, no JS track (AC-1 to AC-9, AC-11); checked on the static export at 1440, 1024, 768, 390 and 320
- [x] Verify it: `/check verify services carousel` (2026-11-28 on the preview host, Chrome at 1440, 1024, 1023, 1000, 768, 390 and 320, with reduced motion and JS off: AC-1 to AC-11 pass; a real Safari device was not run)
Spec 0002 · code in `components/client/ServicesCarousel/`, `components/Services/`, `components/SectionHeading/`, `content/services.ts`, `public/media/home/svc-*`

### 6. Venues section · done
Event types and credibility points merged into one section on the surface colour, with numbered rows, the optional region note per event type (a placeholder for now) and the four points.
**Done when:** the section matches the board at 1440 and 390, region notes are flagged placeholders, and the schema still enforces exactly four event types.
- [x] `/develop venues section` (built and checked locally at 1440, 390 and 320; the board's numbered rows were replaced, by the owner's choice, with a hover reveal list: a venue photo wipes in behind the row on a mouse, and sits beside the title as a slanted thumbnail on touch and phones)
code in `components/Venues/`, `content/event-types.ts`, `content/credibility.ts`, `schema/content.ts`, `schema/validate.ts`

### 7. Work teaser and WhatsApp band · done
The Home work grid (five featured items, first is a video that opens Portfolio rather than playing) and the red WhatsApp band with the reply line, QR and email.
**Done when:** the teaser shows the first five featured items with the video first, its tiles link to `/portfolio`, and the band matches the board, keeping the white line on red at 24 px or larger.
- [x] `/develop work teaser and whatsapp band` (built and checked locally on the static export at 1440, 1024, 390 and 320; `photo09` marked featured to reach five; the build now fails if fewer than five items are featured or the first is not a video; video tiles link to `/portfolio`, the `#<id>` deep link waits for feature 8 to give items ids)
code in `components/PortfolioTeaser/`, `components/ContactBand/`, `content/portfolio.ts`, `content/contact.ts`, `schema/content.ts`, `schema/validate.ts`, `styles/global.css` (`.visually-hidden`)

## Slice 3: Portfolio

### 8. Portfolio page redesign · done
The 12 column grid with slanted video tiles, count line, "Video · m:ss" meta, the three new photos, the H1 bar wipe, and the play badge in the action red. Builds on feature D.
**Done when:** the grid follows the span rules at 1440, 1024 and 390, the first poster is the eager LCP image, durations come from content, and every spec 0001 behaviour still passes.
- [x] `/develop portfolio page redesign` (built to `pages/portfolio.md` and the board, checked locally on the static export at 1440, 1024, 390 and 320: spans, eager high priority first poster, play one at a time, focus into the player, no JS native players, reduced motion; the new photos sit where the board puts them (2nd, 8th, 12th); the 1024 spans follow the page file, not the board's 1023 breakpoint; the build now checks each `duration` and photo size against the files)
- Verified locally 2026-11-28 (`/check verify`): spans, LCP, durations and spec 0001 AC-1 to AC-8 and AC-11 pass on the static export. Marked done by the engineer; skipped for now: the Pages host checks (served cache header, CSP on the real host, iPhone Safari), which feature D's `Verify it` still covers
code in `app/portfolio/`, `components/PortfolioTile/`, `components/client/PortfolioVideo/`, `components/client/NavLink/`, `components/Header/`, `components/ContactBand/`, `content/portfolio.ts`, `schema/content.ts`, `schema/validate.ts`, `schema/probe.ts`, `lib/media.ts`, `public/media/portfolio/photo{16,27,45}-*`

## Slice 4: the rest of the site

### 9. Other pages reskin · in-progress
About, Contact, Privacy and 404 moved onto the new headings, band and spacing without a new layout, plus the share image remade in the Stage Cut look.
**Done when:** no page shows the old look, each page has one H1 and the WhatsApp band where `structure.md` says, contact copy buttons still work, and the new share image is served for every route.
- [x] `/develop other pages reskin` (built and checked locally on the static export at 1440 and 390: one H1 per page, the shared `PageIntro` H1 bar wipe on all five inner pages (Portfolio moved onto it, unchanged), the band at the end of About only, Home as the secondary on Privacy and 404, WhatsApp plus home on 404, copy buttons work; eyebrows removed; share image `og/share-stage-cut.jpg` made from the hero still by `media-work/make-og.mjs`, the old `og/og.jpg` removed)
- [ ] Verify it: `/check verify other pages reskin` (the share image on a Pages preview with a link preview check)
code in `components/PageIntro/`, `app/about/`, `app/contact/`, `app/privacy/`, `app/not-found.*`, `app/portfolio/`, `components/SectionHeading/`, `components/client/CopyButton/`, `content/seo.ts`, `content/contact.ts`, `content/credibility.ts`, `schema/content.ts`, `lib/seo.ts`, `app/layout.tsx`, `public/og/share-stage-cut.jpg`

## Slice 5: measure it

### 10. WhatsApp click analytics · dropped
Cookieless page analytics plus a `whatsapp_click` event with its location (header, phone bar, hero, band, contact, 404), the success metric from the brief.
- Dropped 2026-11-28 by the owner's choice during `/architect`: no analytics or click tracking on the site. The privacy page line "We don't use analytics or tracking" stays true. Kept for history; no spec written.

## Deferred
Out of scope for this pass, kept so the plan stays honest.
- **Full page designs for About, Contact, Privacy and 404**: a design run like Home and Portfolio got · needs a decision
- **Structured data**: `VideoObject` per clip, `EntertainmentBusiness` for the site · needs a decision
- **Clip captions**: a WebVTT track if any clip has spoken words that matter
- **Clean video exports**: run `media-work/process-videos.mjs` again under new file names once the owner supplies unwatermarked clips

## Legend

**The decision box.** Every designed feature carries exactly one, the sub task whose label ends with `(spec)`. Skills locate it by that `(spec)` suffix, never by an exact label. Every other box is an execution box and `/architect` never ticks one.

**Feature lifecycle**: the scope updates as a feature moves; each row is what it shows and who sets it:

| State | Set by | The feature shows |
|---|---|---|
| `planned` · needs a decision | `/scope` | one box: `Design it (spec): /architect <feature>` |
| `planned` | `/scope` | one box: `/develop <feature>` |
| `in-progress` (designed) | **`/architect` at spec capture** | `Design it` ticked; spec linked; `Build it: /develop <feature>` + **2 to 5 milestones**; `Verify it` (Alpha) |
| `in-progress` (building) | `/develop` | milestone sub boxes tick one by one; code pointer filled |
| `done` | **you, when you decide it is**; `/sync` reconciles | boxes you ran ticked, skipped ones marked skipped; at Alpha, `/check verify` is the suggested point to call it done |

- **Next step** = the first unticked box (always a command or a tracked milestone).
- **needs a decision** = run `/architect` first; otherwise straight to `/develop`. The tag drops once the spec is captured.
- **Atomic build tasks live in the spec's `## Build plan`, not here**: the scope carries only the milestone rollup.
- **Status** `planned` → `in-progress` → `done`, plus `existing` (built before this workflow) and `dropped` (de scoped, kept for history).
- **Workflow tier tag** beside a heading (e.g. `· Beta`) sets that one feature's rigor above or below the project default; no tag inherits it.
- **Workflow** (header line) is the project default, what runs after `/develop`: **Prototype** = nothing; **Alpha** = `/check verify`; **Beta** = `/check verify` then `/test`; **GA** = adds a fresh model `/check review` then `/document`.
- **Pointer line** (`spec <n> · code in <path>`): the spec link added by `/architect`, the code path by `/develop`.
