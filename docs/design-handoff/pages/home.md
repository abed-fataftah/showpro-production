# Home
Route: `/`
Purpose: show the quality of the shows in seconds and turn an event manager into a WhatsApp chat.
Primary action: Chat on WhatsApp | at 390: sticky bottom bar (always visible) + hero button | at 1440: header button + hero button + band button | event: `whatsapp_click` with `location` = header / phone_bar / hero / band
Secondary action: See the work (→ `/portfolio`)
Flows: F1 Enquire: entry → **Home** → WhatsApp (wa.me with the opener). F2 See the work: **Home** → Portfolio → WhatsApp band
Source in scope: F-001 pages, F-007 content, F-008 UI (existing feature ids)
Boards: `boards/Home.dc.html` (desktop 1440 + phone 390 in one responsive file; canvas: https://claude.ai/artifact/XvEbuzFFmt3NZKaRMtrzyW#artboard-Home)
Approval: **approved 2026-11-23** (page + motion, real images)

## Content (exact copy)
All business copy stays in `content/*.ts`. Labels: **CS** client-supplied · **DR** drafted (owner must approve) · **PH** placeholder · **UI** fixed UI label in code.

| Key | Text | Label |
|---|---|---|
| `hero.headline` | Bringing Live To Life (rendered uppercase by CSS) | CS |
| `hero.subhead` → **new field `hero.lead`** | Dancers, singers, musicians and models, rehearsed to your event's theme, from concept to the night. | DR |
| `hero.subhead` (long) | moves to About (see about page file) | CS |
| hero proof line (new `hero.proof`) | Hotels & resorts · Casinos · Corporate · Malls | DR (derived from event types) |
| `siteSettings.reachLine` | Macau · Hong Kong · Malaysia · Singapore | CS |
| `servicesSection.heading` | Full productions, or a single element. | CS |
| `services[0..3].title` / `.description` | Band Performance / Dance Shows / Modelling & Ushers / Sound & Lighting + existing descriptions | CS |
| `servicesSection.closing` | Book a single element or a full production. We scope each show to the event. | CS (dash replaced by a full stop) |
| `credibility.heading` / `.body` | Built for premium venues. / existing body | CS |
| `eventTypesSection.intro` | We work with professional event teams: | CS |
| `eventTypes[0..3].title` | Hotel & resort private events · Casino premium-membership events · Corporate events · Mall festival & parade shows | CS (shortened slightly: "Private Events" → "events", "Dance Shows" → "shows"; owner to OK) |
| event-type region notes (new `eventTypes[].region`) | [PLACEHOLDER: cities per event type] | PH |
| `credibility.points[0..3]` | existing 4 title + body pairs | CS |
| work heading | Selected work (from `portfolioTeaser.eyebrow`) | CS |
| `portfolioTeaser.line` | A complete end-to-end bespoke service, from conception to execution, bringing your vision to life. | DR (tidied CS) |
| work CTA | See all the work | UI |
| `contactBand.heading` | Let's talk about your event. | CS |
| band line | Tell us the date, the venue, and what you have in mind. We'll take it from there. (from `contactPage.intro`) | CS |
| band reply line | Fastest way to reach us · [PLACEHOLDER: typical reply time] | PH |
| WeChat line | On WeChat? Scan to add us. | UI |
| `siteSettings.tagline` | Live show production — Macau & Malaysia. (shown with a colon) | CS |
| buttons | Chat on WhatsApp · See the work · Pause / Play · Menu / Close · Previous service · Next service | UI |

## Layout
Container: `max-width: 1440px`, side padding `--pad-x`. Section padding `--section-y`.

**1440**
1. Header, sticky, 88 px tall over the hero (transparent); condenses to 72 px on `--raised` at 95% after 40 px of scroll. Logo (white tile, 5 px padding, 42 px tall) left; nav right: Portfolio, About, Contact (15/500, gap 36) + primary button small (15 px, 12×20 padding).
2. Hero: `height: min(900px, 100vh)`, min 640, pulled up under the header (−88 px). Layers: still image → video → 3 scrims (`--scrim-hero-x`, `--scrim-hero-top`, `--scrim-hero-bottom`) → content. Content is vertically centred: red bar (width `min(760px, 62vw)`, height `clamp(64px, 8.6vw, 124px)`, clip 12%) starting at the left screen edge behind the first H1 line; H1 `--fs-display-1`, max-width 960; lead `--fs-lead`, max-width 560, margin-top 32; CTAs row (gap 16), margin-top 32. Proof line: absolute, bottom 28, caps 14/600 tracking `--tracking-caps`, split left (venue types) and right (reach). Video Pause button: right `--pad-x`, bottom 72.
3. Services: H2 block left (red bar behind, starting at the screen edge), controls right (Pause, ‹ ›). Carousel stage 560 px tall, perspective 1400 px; tiles 560×520, slant 5%. Dots + 200 px progress bar centred below. Closing line, muted, max-width 620, margin-top 40.
4. Venues: `--surface` background. Two-column intro (H2 + body, `auto-fit minmax(320px, 1fr)`, gap 48). Intro label 15/600 muted, margin-top 64. Four rows: grid `80px 1fr auto`, padding 22 0, divider `--line`; number 15/600 muted; title Anton `clamp(28px, 3.4vw, 48px)`; region note muted. Points: 4 columns, gap 32, margin-top 64; each has a 56×8 red slant bar, H3 22/600, body muted.
5. Work: header row (H2 + line left; "See all the work" secondary right). Grid `1.4fr 1fr 1fr` × two 300 px rows, gap 12; first tile spans both rows (video, slant 6%), play badge 84 px (slanted, `--action`).
6. WhatsApp band: two columns `1.2fr 0.8fr`. Left: `--red` field with clip 10% on the right edge, padding 72 `--pad-x`; H2 Anton `clamp(48px, 6.4vw, 96px)`; line 26/600 white (large text; 4.43 on red passes 3:1 only because it is ≥ 24 px **bold-equivalent**: keep it ≥ 24 px). Right: primary button, number line, WeChat QR 96 px on white + email.
7. Footer: border-top `--line`, 4 columns `1.4fr 1fr 1fr 1fr`; © line 13 px `--faint`.

**1280**: same; carousel side tiles keep their ±430 px offset (fits).
**1024**: carousel stays 3D. Points 2 columns. Work grid 2 columns (big tile spans the full width, 260 px; then 2 × 200 px rows). Band stacks (red field above, side below).
**768**: same as 1024 for content. **Below 1024 the carousel becomes the swipe track** (see Components).
**390**: header 72 px: logo + "Menu" button (44 px); nav links and header WhatsApp hidden. Hero `88vh`, min 600; bar width 88vw; CTAs full width, stacked. Proof line 12 px, wraps. Video Pause moves to the top-right (top 84). Venue rows `44px 1fr`, region note hidden. Points 1 column. Footer 2 columns, brand spans both. **Sticky phone bar** at the bottom: WhatsApp (flex 1, 48 px) + WeChat (outline `--edge`).
**320**: no page-level horizontal scroll (the services track scrolls inside its own region only). H1 clamps at 64 px; the CTAs stay full width.

## Components
| Element | Component (repo) | Variant / props | Notes |
|---|---|---|---|
| Header | `components/Header` | `condensed` via `data-scrolled` (existing ScrollFX) | WhatsApp button small; `MobileMenu` island below 768 |
| Mobile menu | `components/client/MobileMenu` | full-screen `--raised` panel, Anton 48 px links | Escape closes; focus trapped, returned to the Menu button |
| Hero | `components/Hero` | still + `HeroVideo` | `HeroVideo` = new small client island (canplay fade, pause button, reduced-motion/Save-Data skip) |
| WhatsApp button | `components/WhatsAppCTA` | `size="sm" | "lg"`, `location` prop for analytics | Builds `https://wa.me/<digits>?text=<opener>` from `siteSettings` |
| Services | `components/Services` → **new `components/client/ServicesCarousel`** | `items` from `content/services.ts` + image map | 3D ≥ 1024, swipe track < 1024 (see Interactions) |
| Section heading | `components/SectionHeading` | new `bar` treatment (red slant bar behind, wipe on reveal); **eyebrow prop removed** | H2 Anton `--fs-display-2` |
| Venues | `components/EventTypes` + `components/Credibility` | merged visually into one section on `--surface` | rows + points |
| Work teaser | `components/PortfolioTeaser` + `PortfolioTile` | 5 items, first is a video | video tiles open Portfolio (Home doesn't play video inline) |
| Band | `components/ContactBand` | red field + side | WeChat QR from `siteSettings.wechatQr` |
| Footer | `components/Footer` | 4 columns | existing links kept |
| Phone bar | new `components/PhoneBar` (server) | `position: sticky; bottom: 0` below 768 | must not cover focused elements (2.4.11): add `scroll-padding-bottom: 72px` on `html` below 768 |

## Data
- Services: 4 items from `content/services.ts`; images map by index: band `svc-band`, dance `svc-dance`, models `svc-models`, sound `svc-sound` (see `assets.md`). Add `image` + `alt` to the `Service` schema.
- Event types: 4 from `content/event-types.ts` (schema enforces exactly 4); add optional `region`.
- Work teaser: `portfolio.filter(featured)`, first 5, the first must be a video.

## States
| State | What is seen | Controls |
|---|---|---|
| Video loading | Still image only (it is the LCP). No Pause button | – |
| Video playing | Loop at full opacity; Pause button visible | Pause ↔ Play |
| Video failed / Save-Data / reduced motion | Still image only, no Pause button | – |
| Carousel autoplay | Progress bar fills over `--autoplay-services`; Pause visible | Pause, arrows, dots |
| Carousel paused (hover, focus, Pause) | Progress bar frozen | Play resumes |
| Carousel after manual use | Autoplay off for good; Pause and progress hidden | arrows, dots |
| No JS | Everything visible: hero still, all 4 service tiles as a static row/track, reveals not armed | links work; carousel renders as the swipe track (server markup is the track; the island upgrades it to 3D) |
| Empty | Not possible: content is static and schema-checked at build time |
| Error | Not applicable (no data fetching); broken media falls back to the still / dark tile with the name still readable |

## Interactions
1. Load → hero sequence (Motion row 1). Video requested after `load` unless reduced motion or Save-Data.
2. Video Pause → `video.pause()`, label "Play", `aria-label` "Play background video". Play → `video.play()`.
3. Any "Chat on WhatsApp" → opens `wa.me` in a new tab (`target="_blank" rel="noopener"`), fires `whatsapp_click`.
4. "See the work" / "See all the work" / work tiles → `/portfolio` (video tiles deep-link to the item: `/portfolio#<id>`).
5. Carousel ≥ 1024: ‹ / › and dots move one step (`took = true`, autoplay off for good); clicking a side tile brings it to the front; Left/Right keys when the region is focused do the same; hover or focus inside pauses autoplay.
6. Carousel < 1024: horizontal swipe with snap; ‹ › scroll by one tile width (84% of the track); smooth unless reduced motion.
7. Menu (390) → opens the panel; Close or Escape closes it.
8. Scroll > 40 px → header condenses.

## Motion
One orchestrated moment: **hero load sequence**.

| Element | Trigger | Start state | End state | Duration | Easing | Delay / stagger | Scroll range | Library | Reduced motion | Touch | Keyboard | RTL |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Hero red bar | load | scaleX 0 (origin left) | scaleX 1 | `--dur-slow-2` | `--ease-expr-standard` | 0 | none | CSS | shown, no motion | same | none | not applicable (LTR only) |
| H1 / lead / CTAs | load | opacity 0, `--distance-reveal` down | opacity 1, 0 | `--dur-slow-1` | `--ease-expr-enter` | 3 × `--stagger-hero` (H1 at 3×, lead 4×, CTAs 5×) | none | CSS | shown | same | focus order unaffected | not applicable |
| Hero video | `canplay` | opacity 0 | opacity 1 | `--dur-slow-1` | `--ease-expr-enter` | none | none | CSS + `HeroVideo` island | not loaded | same, `playsinline` | Pause button | not applicable |
| Section H2 bar | 20% in view | scaleX 0 | scaleX 1 | `--dur-slow-2` | `--ease-expr-standard` | none | entry (ScrollFX threshold 0.15) | ScrollFX | shown | same | none | not applicable |
| Section H2 + groups (services, venues, work) | 20% in view | opacity 0, `--distance-reveal` down | opacity 1 | `--dur-slow-1` | `--ease-expr-enter` | `--stagger-list`, cap 400 ms total | entry | ScrollFX `data-reveal` | shown | same | none | not applicable |
| Carousel step | autoplay / arrow / dot / key | position n | position n+1 (translateX ±430, translateZ −160, rotateY ∓40°, scale .8) | `--dur-slow-2` | `--ease-expr-standard` | autoplay every `--autoplay-services` | none | `ServicesCarousel` | instant, flat, no autoplay | swipe track < 1024 | arrows, dots, Left/Right | not applicable |
| Tile emphasis | front tile / hover / focus | image scale 1, bar scaleX 0 | image 1.07, name −6 px, bar 1, description opacity 1 | image `--dur-slow-2`, rest `--dur-slow-1` | `--ease-expr-standard` / `--ease-expr-enter` | none | none | CSS | end state, no zoom | front tile always emphasised | `:focus-visible` = hover | not applicable |
| 3D arrows | hover / press | skew −12°, `--shadow-arrow` | hover −3 px `--shadow-arrow-hover`; press +6 px `--shadow-arrow-press` | `--dur-fast-2` | `--ease-standard` | none | none | CSS | colour only | press on tap | instant focus ring | not applicable |
| Header condense | scroll > 40 px | transparent, 88 px | `--raised` 95%, 72 px | `--dur-mod-2` | `--ease-standard` | none | none | ScrollFX | instant | same | none | not applicable |

## Media
LCP element: `home-hero-still`, `<img>` with `fetchpriority="high"`, never lazy, width/height set.
- `home-hero-loop`: requested after `load`; muted, `playsinline`, loop; sources WebM then MP4; `aria-hidden`; Pause control.
- `svc-*`: lazy, width/height set.
- Work teaser images: lazy.
- `wechat-qr`: lazy, 96×96.

## Accessibility
- Landmarks: `header`, `nav[aria-label=Main]`, `main`, `footer` with `nav[aria-label=Footer]`.
- Headings: one H1 (hero); H2 per section; service names and points are H3.
- Carousel: `role="region"`, `aria-roledescription="carousel"`, `aria-label="Services"`; hidden tiles `inert` + `aria-hidden`; a polite live region announces "2 of 4: Dance shows" on manual moves only (not on autoplay).
- Pause controls for the hero loop and the carousel (2.2.2). Non-drag path for the swipe track: ‹ › buttons (2.5.7).
- Focus ring: 3 px `--focus`, offset 3 px, instant. The sticky header and phone bar never cover the focused element (`scroll-padding-top: 96px`, `scroll-padding-bottom: 72px` below 768).
- Targets ≥ 44 px (dots are 44×44 hit areas).

## SEO
Title and description from `routeMetadata("/")` (unchanged). H1 is HTML text. Share image: `og` (to be remade in direction A, see `assets.md`). Structured data: existing (if any) unchanged; consider `EntertainmentBusiness` later (open item).

## Open items
- Owner to approve the drafted `hero.lead`, the shortened event-type titles and the teaser line.
- [PLACEHOLDER] typical reply time; [PLACEHOLDER] cities per event type.
- Clean (unwatermarked) video exports.
