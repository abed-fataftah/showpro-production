# 🎭 Showpro Production: Website

**A cinematic, video-led website for Showpro Production, a live-show and talent agency based in Macau that supplies dancers, singers, musicians and models to hotels, casinos and corporate events across Asia.**

[![Live site](https://img.shields.io/badge/Live-showpro--production.pages.dev-E11D48?style=flat-square&logo=googlechrome&logoColor=white)](https://showpro-production.pages.dev/)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=flat-square&logo=zod&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-F38020?style=flat-square&logo=cloudflare&logoColor=white)

![Showpro Production homepage hero](docs/images/homepage.jpg)

> **Paid freelance project.** The client needed a professional website as part of his submission to work with MGM. He submitted it with his profile and was accepted.

## What's on the site

- **Home:** full-bleed hero with a background video loop, a 3D services carousel, venues, event types, portfolio teaser and a WhatsApp call to action
- **Portfolio:** a grid of show clips that play in place with sound when tapped
- **About** and **Contact**, with click-to-copy contact details and WhatsApp chat
- **Privacy** page, custom 404, sitemap and robots

## Engineering highlights

### 🎬 Video that never slows the page down
- The hero is a still photo first, so it sets the page's speed score (LCP). A 7-second silent loop fades in over it **only after the page has fully loaded**, and never at all for visitors with reduced motion, data saver on, or a slow connection.
- Phones get a smaller video file than desktops. Visitors can pause the loop at any time.
- Portfolio clips download **no video bytes until tapped**. Posters load lazily near the viewport, only one clip plays at a time, and a clip pauses itself when scrolled out of view.
- Clips were re-encoded from 14 to 23 MB down to about 6 to 9 MB each, and the **build fails if any clip is missing or too large**.
- Video playback was tested on a real iPhone against the hosting's handling of HTTP range requests (documented in specs 0004 and 0005).

### 🎠 3D services carousel
At 1024px and up, the four services turn on a 3D stage that steps on its own with a progress bar, driven by arrows, dots or the keyboard. Below that it becomes a swipeable scroll-snap track. Without JavaScript, everything stays visible and scrollable.

### ✅ Typed, validated content
All copy and media live in typed files in [`content/`](content), checked by **Zod schemas at build time**. The build also checks image sizes and video durations, and a production build refuses to ship if any placeholder text is left.

### 🔒 Security and performance
- Static export (`output: "export"`), so there is no server to attack
- Strict security headers: Content Security Policy, `X-Frame-Options: DENY`, Permissions-Policy, COOP
- Images in AVIF and WebP at several sizes, with media cached for a year as immutable

## Tech stack

| | |
|---|---|
| **Framework** | Next.js 16 (App Router, static export), React 19, TypeScript |
| **Styling** | CSS Modules with design tokens |
| **Validation** | Zod (content schema checked at build time) |
| **Media** | Sharp, AVIF/WebP image sets, MP4 video in two sizes |
| **Hosting** | Cloudflare Pages |
| **Process** | Design handoff (art direction, motion plan, page boards) and written specs in [`docs/`](docs) |

## Run it locally

```bash
npm install
npm run dev         # local dev server
npm run typecheck   # TypeScript check
npm run lint        # ESLint
npm run build       # static export to out/
```

---

Built by **[Abdalrahman Fatafta](https://github.com/abed-fataftah)** · [abedautomation.com](https://abedautomation.com/)
