# Stage 2: Reference research (Client, 8 sites)

Fetched 2026-11-23. Method: rendered-text fetch plus raw HTML grep for build and motion markers.
Labels: **V** = verified from source or rendered page, **I** = inferred, **NV** = not verified, **NO** = motion not observed (fetch gives no animation).
Failed and replaced: Power Productions HK (DNS fail), Hometainment HK (404), Alda Events (domain dead or redirected), Bella Entertainment SG and bandmasters.sg (no response).

Inspiration only. Nothing from these sites (text, images, code) is copied.

## Sites

| # | Site | Type | Does well | Weakness | Build | Motion / media |
|---|---|---|---|---|---|---|
| 1 | [Scarlett Entertainment](https://scarlettentertainment.com/) + [Macau page](https://scarlettentertainment.com/locations/china-hong-kong-and-macau/macau) | Global booking leader | "Start Enquiry" in the header on every page; location pages per city (V) | Huge mega menu, dense; no WhatsApp (V) | Odoo (I, `odoo` markers) | Looping muted `<video>` in act cards (V); Barba marker (I); NO |
| 2 | [Talents & Productions](https://www.talents-productions.com/) | Global booking agency | Fixed WhatsApp button in header plus 8-field Quick Enquiry (V) | Empty-state text left live, stale © year (V) | WordPress + Elementor (V) | Swiper, Lottie markers (V); NO. Red #C7342E, Lato (V) |
| 3 | [DMC Macau](https://www.doc-dmc-macau.com/dmc-macau) | Local Macau DMC | "Get Free Quote" + phone in header (V) | 2015-era images, mislabelled icons (NV) | WordPress Divi (V), Google Fonts Montserrat/Poppins (V) | None found (V). Red #D70036 (V) |
| 4 | [Band Masters Entertainment](https://livebandsingapore.pages.dev/) | Local SG band agency, **direct competitor** | Floating WhatsApp + header "WhatsApp Us"; tracks WhatsApp clicks as conversions (V) | **Gold #C9A84C + Playfair serif on dark**, the same generic look Showpro has now (V) | Static, Cloudflare Pages (V) | None found (V); NO |
| 5 | [Broadwick Live](https://broadwicklive.com/) | UK live events, Awwwards SOTD 2022 | Shows as stacked rows with date, venue, actions (V) | Contact only in footer (V) | WordPress (I) | `<video autoplay muted loop playsinline>` hero (V); Barba (V); GSAP + Locomotive per Awwwards (I); NO |
| 6 | [Balich Wonder Studio](https://www.balichwonderstudio.com/) | Ceremonies / show production | One image tile per line of business (V) | Sparse home copy, no case previews (V) | WordPress + Elementor (V) | Barba marker (V); NO |
| 7 | [Dragone](https://www.dragone.com/) | Live show creation studio | Shows named as big section headings (V) | Contact hidden in a dropdown (V) | WordPress + Elementor (V) | Lottie, Swiper (V); NO. Playfair/Libre Caslon/Futura; red #EC2028 (V) |
| 8 | [Studio Gobo](https://studiogobo.com/) | Unusual: experience design studio | Full-screen muted video, numbered nav "01 / 06", one huge line per screen (V) | Hard to scan for a buyer in a hurry (I) | Custom CMS (V) | GSAP (V), scroll-triggered tweens (V config); `<video autoplay loop muted playsinline>` (V); pink #FF3D74 (V) |

## What the sites share

1. **Booking agencies put the enquiry in the header: 4 of 4** (Scarlett, Talents, DMC, Band Masters). The 4 production studios hide contact (footer or dropdown).
2. **WhatsApp is prominent on Asia-facing agencies: 3 of 3** (Talents, DMC, Band Masters). None of the European studios use it.
3. **Muted looping video carries the show: 3 of 8** (Broadwick hero, Studio Gobo hero, Scarlett act cards).
4. **Service lines as large image tiles: 4 of 8** (Balich, Talents, Scarlett, Dragone).
5. **Page transitions with a library (Barba): 3 of 8** (Broadwick, Balich, Scarlett).
6. **Red or pink accent on black and white: 5 of 8** (Talents, DMC, Dragone, Studio Gobo, Broadwick partly). Gold-on-dark serif: 1 of 8 (Band Masters, the closest competitor).
7. **WordPress/Elementor: 5 of 8**. These are heavy pages, 270 to 770 KB of HTML alone (V, byte counts).

Ideas only one site has:
- Band Masters counts WhatsApp clicks as the conversion, which is what this project wants.
- Studio Gobo shows one huge line per screen over video, with a numbered nav.
- Broadwick lists work as rows (date, venue, title), which fits a credibility list of venues.

## What this means for Showpro

**Adopt**
- WhatsApp in the header on every page, plus a sticky bottom bar on phones. This matches the 3 of 3 Asian agencies and is the one primary action.
- Video-first hero using Showpro's own clips (muted, looping, with poster and a pause control; reduced motion shows the poster).
- The 4 services as big image tiles that open filtered portfolio media.
- Venue proof (casino, hotel, corporate, mall) placed right before the CTA.

**Skip**
- Barba/GSAP page transitions. Use native CSS View Transitions instead: no library, and it fits the CSP.
- Enquiry forms. The site is a static export with no API, and WhatsApp is the channel.
- Mega menus. With 5 pages they're not needed.

**Differentiate**
- Drop gold and serif. The closest competitor uses exactly that look.
- Build from the logo: black, white, crimson #EA1B46, the slanted red bar as a graphic device, and bold condensed sans type like the logo's wordmark.
