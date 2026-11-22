# Content and schema

## Overview

Every piece of business copy, contact detail, portfolio item, and SEO entry on the site lives here as typed TypeScript data. `schema/content.ts` defines the Zod shape, and `schema/validate.ts` checks all of it when the build or dev server starts, so bad or unfinished content fails early instead of shipping.

## Key files

| File | Owns |
|---|---|
| `content/site-settings.ts` | business name, WhatsApp number and opener text, email, WeChat QR, tagline |
| `content/portfolio.ts` | portfolio items (photo or video), teaser and intro copy |
| `content/seo.ts` | title, description, and OG image per route |
| `schema/content.ts` | Zod schemas, inferred types, placeholder patterns, contact checks |
| `schema/validate.ts` | parses all content at build start; imported by `next.config.ts` |

## Conventions

- Each file exports a plain object written as `export const x = { ... } as const satisfies X;` with the type imported from `../schema/content`.
- Schemas use `z.strictObject`, so any unknown key fails the build. Add the field to the schema first.
- A new content file must be imported and added to the `raw` object in `schema/validate.ts`, and its schema added to `siteContentSchema`. If you skip this, it is never checked.
- Components import content straight from `content/*` (not from `validate.ts`). Validation is a build gate, not a data source.
- Portfolio items need non empty `alt` and `consentConfirmed: true`; video items also need a `poster`. There is deliberately no category field.
- `eventTypes` must hold exactly four entries.
- Media paths point into `public/` (for example `/media/portfolio/clip01.mp4`). Raw sources and processing scripts live in `media-work/`, which is gitignored.

## Gotchas

- Placeholder detection: any string matching `PLACEHOLDER`, `+000 0000 0000`, or text in square brackets like `[like this]` counts as a placeholder. In preview mode it only warns; with `SITE_BUILD_MODE=production` the build fails. Avoid square brackets in real copy.
- Email and WhatsApp number shapes are checked too (valid email, at least 8 digits), even in preview mode.
- `validate.ts` runs inside `next.config.ts`, so a content error shows up as a config load failure for `npm run dev` and `npm run build`.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
