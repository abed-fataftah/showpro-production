# Showpro Production redesign: decision record

Source of truth for the design run (web-design-handoff skill). Re-read before handoff.

## Settings
- Tier: **Client** (approved 2026-11-23)
- Motion level: **Polished** (approved 2026-11-23)

## Brief (from repo; no scope.md / architecture.md exists)
- Product: marketing site for a live show production agency (bands, dance shows, models & ushers, sound & lighting).
- Audience: event managers at hotels, resorts, casinos, corporates and malls in Macau, HK, Malaysia, Singapore.
- Pages: home, portfolio, about, contact, privacy (all 5 in this run).
- Primary action: WhatsApp chat link (WeChat QR and email as secondary).
- Language: English only, left to right.
- Stack: Next.js 16 static export, React 19, CSS Modules + tokens.css, no UI library, Cloudflare Pages, strict CSP (no third-party scripts/fonts/media).

## Discovery (approved 2026-11-23)
- Why redesign: current dark + gold + serif look reads **too generic / templated**.
- Brand fixed: **logo only** (`public/logo/mark.png`). Colours and fonts open.
- Logo colours, measured with code: black, white, crimson **#EA1B46**. Gold (#C8A96A) is not from the brand.
- Device: **equal weight** desktop and phone.
- References: designer researches (no user links).
- Competitors: designer finds 2 to 3 regional agencies.
- Content: **keep current copy and media** (`content/*.ts`, `public/media/portfolio`: 7 clips + photos). Any new line is a [PLACEHOLDER] for owner approval.
- Success metric: **WhatsApp link clicks** through Cloudflare Web Analytics (cookieless).

## Brand brief (approved 2026-11-23)
1. Audience: event managers at hotels, resorts, casinos, corporates and malls in Macau, HK, Malaysia, Singapore.
2. Promise: a rehearsed live show built around your event's theme, with one team from concept to the night.
3. Voice: assured, energetic, polished.
4. Not: a generic dark-and-gold luxury template, a cheap party-DJ look, or a stock-photo corporate look.

## Research (approved 2026-11-23)
- 8 sites, see `research.md`. Adopt: WhatsApp always visible, own video in hero, services as image tiles, venue proof before the CTA. Skip: Barba/GSAP, forms, mega menu. Differentiate: drop gold/serif (closest competitor uses it); build from the logo's black, white, crimson #EA1B46.

## Structure (approved 2026-11-23)
- See `structure.md`. Same 5 routes. WhatsApp in header + sticky phone bar + page bands; WeChat QR in footer. Event `whatsapp_click` with a location parameter.
- Portfolio: **no filters** (from brief).
- Hero subhead: a short version to be drafted for owner approval; the long text moves to About.

## UI library (Stage 4, settled by repo)
- CSS Modules + `styles/tokens.css`, no component library, no CSS framework. LTR only. Page transitions use native CSS View Transitions (no library).

## Directions (Stage 5)
- Canvas: https://claude.ai/artifact/XvEbuzFFmt3NZKaRMtrzyW (private until shared)
- Round 1 (2026-11-23): A Stage Cut / B House Lights / C Marquee. User preference: **A** (round 2 pending).
- User request (2026-11-23): the services strip must move by itself or use 3D arrows, with more animation. Interactive study on the canvas board "A · Services motion": 1 marquee / 2 3D carousel + 3D arrows / 3 both (autoplay 4.5 s + pause + arrows). **Chosen: option 3 (both)** (approved 2026-11-23).
- **Final direction: A · Stage Cut** (approved 2026-11-23). Round 2 skipped: the user picked A and its services motion directly.
- Note: autoplay over 5 s needs a visible pause control (WCAG 2.2.2). All options pause on hover and focus and stop under reduced motion.
- Contrast (computed): #EA1B46 on white 4.43 and on #0B0B0C 4.44, so large text and graphics only. Action red #D3103B on white 5.37 for buttons and small text. Muted text #A3A09B on #0B0B0C 7.55.

## Art direction (Stage 6, approved 2026-11-23)
- See `art-direction.md`. Real media only, no filters, text only on dark scrims, tiles cut on the logo slant.
- Hero: still BZ95916 (LCP, reduced-motion) + 7 s silent loop from clip02 6–13 s (MP4 2.0 MB / WebM 1.9 MB tested). Loop gets a pause control.
- Tiles: band "Black Pearl Dinner 3-67", dance BZ94516, models ISP_4185, sound & lighting BZ95951.
- Portfolio additions: BZ9_2632, BZ94424, copy_3B5520DD.

## Foundation (Stage 7, approved 2026-11-23)
- `tokens.css` + canvas board "A · Foundation sheet". Dark-only. Anton + Inter (self-hosted). Radius 0, slant 6% / 12%.
- Contrast fixes: button hover darkens to #B00D31 (7.12), faint → #85827D (5.14), control edge → #6A6A6E (3.65).
- Hero contrast measured on the real BZ95916: headline 4.30 worst (large text, needs 3.0), subline 8.12, nav 9.29 **with the top scrim** (3.23 without it, so the top scrim is mandatory), proof line 16.68.

## Motion plan (Stage 8, approved 2026-11-23)
- Page transition: **none**. The H1 bar wipe plays on arrival (no experimental flags).
- See `motion-plan.md`. No library: CSS + existing ScrollFX + new `ServicesCarousel` island.
- Carousel: autoplay 4.5 s on ≥1024 px only; stops for good after a manual interaction; flat swipe track under 1024 px.

## Pages
- **Home: approved 2026-11-23** (page + motion study, real images). `pages/home.md`, `boards/Home.dc.html`.
- **Portfolio: approved 2026-11-23**. Video plays in place with sound on tap; no filters. `pages/portfolio.md`. Watermark: the owner is checking.

## Assumptions
- Fonts must be self-hosted through `next/font` (CSP blocks third-party font origins). Free/open licences only unless the owner approves a budget.

## Open items
- Set up Cloudflare Web Analytics and WhatsApp click events (must fit the CSP).
- Event type descriptions currently repeat their titles; owner one-liners wanted.
- Portfolio alt text is generic; needs per-item descriptions.
- **Third-party watermark:** clips have "STAN LEE PRODUCTION" burned in top-left (plus the Showpro mark top-right; clip01 also has captions). Owner to confirm permission to show it, or supply clean exports.
- Portfolio clips are 14–23 MB each: re-encode before launch with the tested settings in `art-direction.md` (≈6–9 MB each).
- Budget for paid fonts or resources: not given (assumed none).

## Change requests
- None.
