# Stage 3: Structure and UX

## Sitemap (all first release, same 5 routes as now)

```
/            Home       hero video → services → proof (venues) → work teaser → WhatsApp band
/portfolio   Portfolio  all clips + photos, video plays in place
/about       About      what we do (and don't), where we work, experience
/contact     Contact    WhatsApp (primary), WeChat QR, email, copy buttons
/privacy     Privacy    plain text
404          Not found  link home + WhatsApp
Global: header (logo, 3 links, WhatsApp button), sticky WhatsApp bar on phones, footer (reach line, WeChat QR, email, privacy)
```

## Task-to-path

| Buyer task | Path | Clicks |
|---|---|---|
| See the quality of the shows | Home (hero video plays) → Portfolio | 0–1 |
| Check they cover my event type, service, city | Home sections | 0 |
| Start an enquiry | WhatsApp button (header / phone bar / page band), any page | 1 |
| Reach them without WhatsApp (mainland China, email) | Footer WeChat QR / email, or Contact | 0–1 |
| Check who they are | About | 1 |

No task is more than 1 click deep.

## Flow maps

**F1 Enquire (main)**
```
Entry: link shared on WhatsApp/WeChat/IG, or Google
  → any page; WhatsApp button always visible
  → tap "Chat on WhatsApp"
      ├─ phone with WhatsApp → app opens with the opener message → END: chat sent
      ├─ desktop → wa.me → WhatsApp Web / desktop app → END
      └─ no WhatsApp (e.g. mainland China) → exit to WeChat QR (footer/Contact) or copy email → END
```

**F2 See the work, then enquire**
```
Home hero video → "See the work" → Portfolio → play clip in place (sound off by default, controls on)
  → after the grid: WhatsApp band → F1
```

## Voice
Assured, energetic, polished.

| Say this | Not this |
|---|---|
| Tell us the date and the venue. We'll build the show. | Unleash unforgettable magical experiences!!! |
| Dancers, singers, musicians and models, rehearsed to your theme. | World-class talent at unbeatable prices. |
| Chat on WhatsApp | Submit your enquiry |

Copy ownership: all business copy is **client-supplied** (`content/*.ts`). Any new or shortened line is **drafted** and needs owner approval. Missing facts are **[PLACEHOLDER]**.
Flag: the hero subhead (client-supplied) is 60+ words and more hype than the voice. A short drafted version will be offered at Stage 9; the long one can move to About.

## One primary action per page

Analytics event on every WhatsApp link: `whatsapp_click` with `location` = header | phone_bar | hero | band | contact | 404.

| Page | Primary | Secondary | Primary at 390 px | Primary at 1440 px | Trust beside it | LCP element |
|---|---|---|---|---|---|---|
| Home | Chat on WhatsApp | See the work | Sticky bottom bar + hero button | Header button + hero button | Venue types line (casino, hotel, corporate, mall) | Hero video poster image |
| Portfolio | Chat on WhatsApp | none | Sticky bar; band after grid | Header; band after grid | The work itself | First tile image |
| About | Chat on WhatsApp | See the work | Sticky bar; band at end | Header; band at end | Dual base Macau + Malaysia, reach line | Page heading (text) |
| Contact | Chat on WhatsApp | WeChat QR / copy email | First item under H1 | Left column, top | Phone number shown in full + reply promise [PLACEHOLDER: typical reply time] | Heading (text) |
| Privacy | none | Home | Sticky bar | Header | – | Text |

## SEO with heavy media
- One H1 per page, as text. Hero copy is HTML over the video, never baked into it.
- Video posters are real `<img>`/`poster` with alt text; the hero poster is never lazy-loaded.
- Portfolio media stays in the static HTML (no load on scroll that hides content from crawlers).
