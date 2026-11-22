# Showpro Production

Marketing site for a live show production agency (Macau, Hong Kong, Malaysia, Singapore). Five static pages: home, portfolio, about, contact, privacy. The main call to action is a WhatsApp chat link.

## Stack

- **Language / Runtime**: TypeScript 5 (strict, `noUncheckedIndexedAccess`), Node
- **Framework**: Next.js 16 App Router with `output: "export"` (fully static, builds to `out/`), React 19
- **Key dependencies**: Zod 4 (content schema, checked at build time), CSS Modules, `next/font` (Cormorant Garamond + Inter), sharp (media processing)
- **Hosting**: Cloudflare Pages (security headers and CSP live in `public/_headers`)
- **Package manager**: npm

## Build approach

<TBD, set by /scope>

## Commands

```bash
npm install          # install
npm run dev          # dev server
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run build        # static export to out/ (preview mode by default)
# Release build: SITE_BUILD_MODE=production SITE_URL=https://<real-domain> npm run build
# No test runner is set up yet.
```

Env vars are documented in `.env.example`. `SITE_BUILD_MODE=production` fails the build if any placeholder content or a placeholder `SITE_URL` remains.

## Specs

Stored in `docs/specs/`. Format: `docs/specs/NNNN-title.md`. Commits reference feature ids (`F-001` and up) and requirement codes (`CS §6.8`, `D-25`) from the project's planning docs.

## Rules

- All business copy lives in `content/*.ts`, typed against `schema/content.ts`. Never hardcode business text in components; only fixed UI labels (like "Chat on WhatsApp") may live in code.
- Server components by default. Anything with `"use client"` goes in `components/client/<Name>/` and stays a small leaf island.
- One folder per component: `components/<Name>/<Name>.tsx` plus `<Name>.module.css`, named exports (`export function Hero`).
- Styling uses CSS Modules plus the design tokens in `styles/tokens.css` (`--gold`, `--space-*`, `--serif`). Use the global `container` class for page width. No CSS framework.
- Imports are relative (`../../content/hero`), even though the `@/*` alias exists.
- Per page metadata comes from `routeMetadata("<route>")` in `lib/seo.ts`; the absolute base URL comes only from `getSiteUrl()` in `lib/site-url.ts`.
- Motion is progressive enhancement: add `data-reveal` to an element and `ScrollFX` animates it. Content must stay visible without JS and respect `prefers-reduced-motion`.
- Static export only: no API routes, server actions, or runtime image optimisation. Keep the CSP in `public/_headers` in mind (no third party scripts, fonts, or media origins).
- Adding a route means updating `lib/seo.ts` (`PATHS`), `content/seo.ts`, the `seoSchema`, and `app/sitemap.ts`.

## Agent skills

- [vercel-react-best-practices](.agents/skills/vercel-react-best-practices/): `vercel-labs/agent-skills`, React and Next.js performance and best practices
- [vercel-composition-patterns](.agents/skills/vercel-composition-patterns/): `vercel-labs/agent-skills`, React 19 APIs and component composition
- [wrangler](.agents/skills/wrangler/): `cloudflare/skills`, Wrangler CLI for Cloudflare Pages deploys
- [nextjs-on-cloudflare](.agents/skills/nextjs-on-cloudflare/): `cloudflare/skills`, Next.js on Cloudflare (aimed at Workers; this site is a pure static export)

MCP servers: next-devtools-mcp (recommended), Cloudflare Docs MCP (recommended)

## Context files

- [content/AGENTS.md](content/AGENTS.md): typed site content, the Zod schema, and the build time placeholder check

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
