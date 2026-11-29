# 0005. Video delivery from pages.dev: one free address, no custom domain

**Date**: 2026-11-29
**Status**: Accepted
**Supersedes**: [0004](0004-video-range-delivery.md) (video through a Cloudflare zone custom domain)

## Summary

The site and all its videos are served only from `https://showpro-production.pages.dev`, the free Cloudflare Pages address. The custom domain test host from spec 0004 (`showpro-preview.abedautomation.com`) is gone, because the owner wants one free address with no "abedautomation" in it. `pages.dev` does not answer video range requests the official way (it sends the whole file with `200` instead of a piece with `206`), but a real iPhone test on 2026-11-29 showed both video features play there. If a client domain arrives later, it goes on Cloudflare and gets proper range support for free.

## Context

> ⚠️ Premise note: this rests on iPhone Safari tolerating a full `200` reply to its range requests, which WebKit does not promise (spec 0004 records a WebKit maintainer saying the server should answer `206`). It was tested on one iPhone, on one iOS version, on 2026-11-29, for the two main flows. A future iOS release, an older iPhone, Low Power Mode, or seeking far into a clip could behave differently. That is why AC-3 and AC-4 stay open checks and why the fallback in Consequences is written down. The decision is still sound for a free preview stage site; it is the launch on a client domain that removes the risk.

Spec 0004 found that Cloudflare Pages ignores `Range` request headers on its `*.pages.dev` addresses: a request for bytes 0 to 99 of an MP4 gets the whole file with status `200`. It chose a custom domain on a Cloudflare zone, because Cloudflare's edge cache answers ranges with `206` there, and set up `showpro-preview.abedautomation.com` as the test host.

On 2026-11-29 the owner asked for a single public address, free, carrying only the Showpro name, with nothing from `abedautomation`. The Pages project had just been recreated in the `abed@abedautomation.com` Cloudflare account so it could take the plain name `showpro-production.pages.dev` (the old project of that name, in another account, was deleted).

Measured the same day:
- `showpro-production.pages.dev` answers `Range: bytes=0-1` on `clip01-720.mp4` and `hero-loop-v1-1280.mp4` with `200`; the custom domain answered `206`.
- On the owner's iPhone in Safari, at `showpro-production.pages.dev`: a portfolio clip played in its tile with sound on tap, and the home hero loop faded in and looped.
- Not tested on the iPhone: Low Power Mode (the hero's Play button path) and seeking within a clip.

Forces: free only (no paid domain); one address; no `abedautomation` in it; the same origin and CSP rules from specs 0001 and 0003 still hold; there is no client domain yet (`SITE_URL` is set per build).

## Requirements

**User stories**:
- As the owner, I want the site at one free address with the Showpro name only, so that I can share it without my own business name in it.
- As an event manager on an iPhone, I want the hero loop and the portfolio clips to play, so that I can see the show before I get in touch.
- As the developer, I want no extra code or hosting pieces for video, so that there is nothing more to maintain.

**Acceptance criteria**:
- **AC-1**: The site's only public address is `https://showpro-production.pages.dev`, served by a production deploy from the `main` branch. The Pages project has no custom domain, and the `abedautomation.com` zone has no Showpro DNS record or rule.
- **AC-2**: On a real iPhone in Safari at that address, a portfolio clip plays in its tile with sound on tap, and the home hero loop fades in and loops. No error state shows. (Passed 2026-11-29, engineer's test.)
- **AC-3**: On a real iPhone in Safari with Low Power Mode on, at that address, the hero shows the still with a Play button, and a tap starts the loop.
- **AC-4**: On a real iPhone in Safari at that address, dragging a portfolio clip's timeline to near its end keeps it playing from there.
- **AC-5**: At that address, `/media/*` responses carry `Cache-Control: public, max-age=31536000, immutable`, and `/` sends the CSP from `public/_headers` unchanged.
- **AC-6**: No code handles ranges: the built `out/` has no `_worker.js` and no `_routes.json`, and the repo has no `functions/` directory.
- **AC-7**: Production builds set `SITE_URL=https://showpro-production.pages.dev`, so canonical links and the `og:image` URL on every page use that address.
- **AC-8**: The range and iPhone checks in specs 0001 and 0003 (and their `verify.md` files) run on `showpro-production.pages.dev`, expect a range request to return `200` (not `206`), and link here.

## Options considered

### Option 1: pages.dev only, relying on Safari tolerating `200` (chosen)
**Pros**: free; one address with the Showpro name only; no code, no DNS, no rules; tested working on the owner's iPhone for both video flows.
**Cons**: not the protocol Safari expects; proven on one device for two flows only; any regression shows up as videos that do not play on iPhones.

### Option 2: Keep a custom domain on `abedautomation.com` (spec 0004's choice)
**Pros**: proper `206` ranges from Cloudflare's cache, no code; already proven with curls and an iPhone.
**Cons**: the address carries `abedautomation`, which the owner rejected.

### Option 3: Buy a Showpro domain and put it on Cloudflare
**Pros**: proper `206` ranges and the right name; it is the launch address anyway.
**Cons**: costs money, which the owner rejected for now.

### Option 4: A Pages Function that answers ranges on `/media/*`
**Pros**: proper `206` on any address, including `pages.dev`; free within plan limits.
**Cons**: custom code in front of every video; `_headers` rules do not apply to function responses, so the cache and security headers must be copied into code; not needed while Safari plays the `200` replies.

## Decision

**Chosen option**: Option 1: serve everything from `showpro-production.pages.dev`, with no custom domain and no range code.

Keep Option 4 as the fallback if any iPhone check fails, and move to a client domain on Cloudflare (proper `206`) when one exists.

## Rationale

The owner set three hard constraints (free, one address, no `abedautomation`), and only `pages.dev` meets all of them without code. The risk that made spec 0004 choose a custom domain, Safari refusing to play video without `206`, was tested directly on the real address and did not show up for the two flows that matter most. Adding a Pages Function now would put code in front of every video and force the `_headers` rules into code, to fix a failure nobody has seen. So the simplest setup wins, with the untested paths (Low Power Mode, seeking) kept as open checks and a clear fallback written down. A client domain later is the natural way out of the risk, at no cost to this decision.

## Feature design

**Hosting setup** (no data model, no code):
- Cloudflare Pages project `showpro-production` in the `abed@abedautomation.com` account, classic Pages (created with `--force` because the current Wrangler tries to turn new Pages projects into Workers projects), production branch `main`, no Git connection.
- Public address: `https://showpro-production.pages.dev`, the production deployment.
- Preview deploys get their own `<branch>.showpro-production.pages.dev` alias; they are not the public address.
- No custom domain, no DNS record, no Transform Rule, no Pages Function.

**Value sourcing**:
| Action | Value | Source |
|---|---|---|
| Public address | `showpro-production.pages.dev` | Pages project name (this spec) |
| Video bytes | the whole MP4, status `200` | Pages origin (ranges ignored) |
| Cache lifetime on `/media/*` | `immutable`, one year | `public/_headers` (spec 0001) |
| CSP | `media-src 'self'` and the rest | `public/_headers` (specs 0001, 0003) |
| Canonical and `og:image` base | `https://showpro-production.pages.dev` | `SITE_URL` at build time (AC-7) |
| Which branch is public | `main` | Pages production branch (`--branch main` on deploy) |

**Key invariants**:
- Video is only ever linked by same origin paths (`/media/...`).
- `public/_headers` does not change for this spec.
- No code answers range requests.

**Security model**: public, read only static files. No new origin, no CSP change, no secrets. The address is public and indexable; the drafted copy flags in `content/` still block a `SITE_BUILD_MODE=production` build until the owner approves the copy.

**Configuration required**: none in the repo. Deploy command: `SITE_URL=https://showpro-production.pages.dev npm run build`, then `npx wrangler pages deploy out --project-name showpro-production --branch main`.

**Critical test scenarios**:
- Cloudflare dashboard: the project's Custom domains tab is empty; the `abedautomation.com` DNS and Rules pages have no Showpro entries. `nslookup showpro-preview.abedautomation.com` → non existent. Verifies **AC-1**.
- iPhone Safari at `https://showpro-production.pages.dev`: hero loop fades in and loops; on `/portfolio`, tap a clip → plays with sound. Verifies **AC-2**.
- Same, Low Power Mode on → the still with Play; tap → the loop plays. Verifies **AC-3**.
- Same, drag a clip's timeline to near the end → it plays from there. Verifies **AC-4**.
- `curl -sI https://showpro-production.pages.dev/media/portfolio/clip01-720.mp4` → the immutable header; `curl -sI https://showpro-production.pages.dev/` → the CSP line equals the one in `public/_headers`. Verifies **AC-5**.
- `ls out/_worker.js out/_routes.json functions` → none exist. Verifies **AC-6**.
- `curl -s https://showpro-production.pages.dev/ | grep og:image` → starts with `https://showpro-production.pages.dev/`. Verifies **AC-7**.
- Read the range and iPhone checks in 0001 and 0003 → they name `showpro-production.pages.dev` and expect `200`. Verifies **AC-8**.

## Build plan

The hosting work is already done (2026-11-29); what remains is checks and doc updates.

1. [x] Recreate the Pages project as `showpro-production` in the `abed@abedautomation.com` account and deploy `main` with the matching `SITE_URL`. Satisfies **AC-1**, **AC-7**.
2. [x] Remove `showpro-preview.abedautomation.com` from the project, its DNS record, and its `noindex` Transform Rule. Satisfies **AC-1**.
3. [x] iPhone test of the portfolio clip and hero loop on the public address. Satisfies **AC-2**.
4. Run the cache header, CSP, no code, and `og:image` checks. Satisfies **AC-5**, **AC-6**, **AC-7**.
5. iPhone Low Power Mode and seeking checks. Satisfies **AC-3**, **AC-4**.
6. Point the range and iPhone checks in specs 0001 and 0003 and their `verify.md` files at the public address, expecting `200`. Satisfies **AC-8**. (Done by `/architect` on acceptance.)

## Consequences

**Positive**:
- Free, one address, the Showpro name only.
- Nothing to run or maintain: no domain, no DNS, no rules, no code.
- Specs 0001 and 0003 keep same origin media and an unchanged CSP.

**Negative / tradeoffs**:
- iPhone video works by Safari's tolerance, not by the protocol. If an iOS update or an untested path (Low Power Mode, seeking, an older iPhone) breaks, the symptom is videos that do not play on iPhones, which is the audience that matters most. Fallback: Option 4 (a Pages Function for `/media/*`) or a client domain on Cloudflare, either of which brings back `206`.
- Without ranges, Safari may download more of each clip than it needs, especially when seeking. Clips are 6 to 9 MB (spec 0001), so the cost is bounded.
- `pages.dev` is public and indexable; search engines can list the site, drafted copy included, before launch.
- No edge caching from a zone: `pages.dev` still uses Cloudflare's network, but zone level cache controls are not available.

**Neutral**:
- Spec 0004's measurements stay true: `pages.dev` answers `200`, a proxied custom domain answers `206`.
- Deploys are unchanged in shape: `wrangler pages deploy out`, now always `--branch main` for the public address.

## Follow-up

- [ ] Engineer: run the iPhone Low Power Mode and seeking checks (AC-3, AC-4). If either fails, reopen this decision with Option 4 or a domain.
- [ ] At launch, if the client gets a domain: put it on Cloudflare, proxied, attach it to the project, confirm a range request returns `206`, and set `SITE_URL` to it. That will supersede this spec's address.
- [ ] For `/sync`: root `AGENTS.md` Hosting line should say the public address is `showpro-production.pages.dev` (production branch `main`, deploy with Wrangler, no Git connection) and that `pages.dev` answers ranges with `200` by design.
- [ ] Scope: feature 4's "Range delivery for iPhone (spec 0004)" milestone and its "0004 AC-6 at launch" note now point here.
