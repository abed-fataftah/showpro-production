# Portfolio
Route: `/portfolio`
Purpose: let a buyer judge show quality from real footage and photos, then start a chat.
Primary action: Chat on WhatsApp | at 390: sticky phone bar + band after the grid | at 1440: header button + band | event: `whatsapp_click` (`location` = header / phone_bar / band)
Secondary action: none
Flows: F2 See the work: Home → **Portfolio** → WhatsApp band → wa.me
Source in scope: F-003 Portfolio page, F-008 UI
Boards: `boards/Portfolio.dc.html` (responsive; phone board imports it). Canvas: https://claude.ai/artifact/XvEbuzFFmt3NZKaRMtrzyW#artboard-Portfolio
Approval: **approved 2026-11-23** (real photos; every video tile on the board plays a clip01 sample)

## Content (exact copy)
| Key | Text | Label |
|---|---|---|
| `portfolioIntro.heading` | One curated look at what we do. (uppercase via CSS) | CS |
| `portfolioIntro.lede` | Live bands, dance productions, models and ushers, and the shows we build around them. | CS |
| `portfolioIntro.eyebrow` | not shown (eyebrows removed in direction A) | CS |
| count line | `{videos} videos · {photos} photos`, computed from `content/portfolio.ts` | UI (computed) |
| video meta | `Video · m:ss` (duration, new field `duration` on video items) | UI + data |
| band heading | Want this at your event? | DR |
| band line | Tell us the date, the venue, and what you have in mind. We'll take it from there. | CS (`contactPage.intro`) |
| band note | Or scan our WeChat QR on the Contact page. | UI |
| `items[].alt` | per item, see `assets.md` (current alt text is generic) | PH until the owner reviews |

## Layout
**1440**: header condensed state from load (72 px, `--raised` 95%); "Portfolio" nav item shows the current-page red slant underline (4 px). Intro: padding-top `clamp(56px, 7vw, 104px)`; H1 Anton `clamp(48px, 6.6vw, 96px)` lh 1 with the red bar behind; lede `--fs-lead` max 620; count line 14/600 caps muted. Grid: 12 columns, `grid-auto-rows: 220px`, gap 12, `grid-auto-flow: dense`. Video items span 8 columns × 2 rows with a 3% slant on the right edge; photos span 4 × 2; portrait photos (h > w) span 4 × 3. Band (same as the Home band, heading changed) then footer.
**1024**: videos span 12; photos span 6.
**768**: same as 1024.
**390**: `grid-auto-rows: 150px`, gap 8; videos 12 × 2; photos 6 × 2 (portraits too). Play badge 64 px. Sticky phone bar.
**320**: no horizontal scroll; the grid keeps 2 photo columns (min 140 px each).

Order: the order of `content/portfolio.ts`; place the 3 new photos (`portfolio-add`) after items 1, 7 and 12 so photos and videos alternate. Board order is the reference.

## Components
| Element | Component | Variant / props | Notes |
|---|---|---|---|
| Grid | `components/PortfolioTile/PortfolioMasonry` | 12-column span rules above (replaces masonry columns) | server component |
| Photo tile | `PortfolioTile` (photo) | `<img>` lazy, width/height from the manifest | hover zoom 1.05 |
| Video tile | `PortfolioTile` (video) → **new `components/client/VideoTile`** | idle: poster + play button; playing: `<video controls autoplay playsinline>` with sound | one video plays at a time: starting one pauses any other |
| Band | `ContactBand` | `heading` prop override | |

## Data
`portfolio` array: `type`, `src`, `poster`, `alt`, `featured`, **new** `duration` (seconds) and `orientation` ("landscape" / "portrait", or derive from the manifest dimensions).

## States
| State | Seen | Controls |
|---|---|---|
| Idle | Poster, play badge, "Video · m:ss" | Play button (whole tile) |
| Playing | Native video with controls, sound on | Native controls; starting another video pauses this one |
| Video error | Poster stays; badge replaced by "Video unavailable" (13 px on a dark chip) | none |
| No JS | Video tiles render a native `<video controls preload="none" poster>` (works without the island) | native |
| Empty | Not possible (schema requires items); if a filter is added later: "No work in this category yet." | – |

## Interactions
1. Click/tap or Enter/Space on a video tile → the tile swaps to a playing `<video>`; focus moves to the video element.
2. Starting a second video pauses the first.
3. WhatsApp buttons → wa.me (new tab), `whatsapp_click`.

## Motion
One orchestrated moment: **H1 bar wipe on arrival**.

| Element | Trigger | Start state | End state | Duration | Easing | Delay / stagger | Scroll range | Library | Reduced motion | Touch | Keyboard | RTL |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| H1 red bar | load | scaleX 0 | scaleX 1 | `--dur-slow-2` | `--ease-expr-standard` | 0 | none | CSS | shown | same | none | not applicable |
| H1, lede, count | load | opacity 0, `--distance-reveal` down | opacity 1 | `--dur-slow-1` | `--ease-expr-enter` | 3, 4, 5 × `--stagger-hero` | none | CSS | shown | same | none | not applicable |
| Grid items | 20% in view | opacity 0, `--distance-reveal` down | opacity 1 | `--dur-slow-1` | `--ease-expr-enter` | `--stagger-list` per row, cap 400 ms | entry | ScrollFX `data-reveal` | shown | same | none | not applicable |
| Photo hover zoom | hover / focus-within | scale 1 | scale 1.05 | `--dur-slow-2` | `--ease-expr-standard` | none | none | CSS | none | none (no hover) | `:focus-within` | not applicable |
| Play badge | hover / focus | scale 1 | scale 1.1 | `--dur-fast-2` | `--ease-standard` | none | none | CSS | none | badge always visible | `:focus-visible` | not applicable |

## Media
LCP element: the first grid item's poster image (`portfolio-clip01-poster`), eager, `fetchpriority="high"`. All other images lazy. Videos `preload="none"`, re-encoded per `art-direction.md` (≈6–9 MB each).

## Accessibility
- H1, then the grid as a list (`ul`/`li`); each video is a `button` labelled "Play video: <alt>, <m:ss>".
- No autoplay; every video is user-started (2.2.2 not triggered).
- Focus ring on tiles; after play, focus moves to the native player.
- Captions: none exist for the clips (music performance). Open item: confirm no spoken content needs captions (1.2.2).

## SEO
`routeMetadata("/portfolio")`. Images as `<img>` with alt. Optional later: `VideoObject` structured data per clip (open item).

## Open items
- Per-item alt text and durations confirmed by the owner.
- Third-party watermark ("STAN LEE PRODUCTION") on the clips: the owner is checking.
- Drafted band heading "Want this at your event?" needs owner approval.
