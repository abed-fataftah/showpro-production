# 0004. Video range delivery: serve MP4s through a Cloudflare zone, not pages.dev

**Date**: 2026-11-27
**Status**: Superseded by [0005](0005-pages-dev-video-delivery.md) (2026-11-29: the site moved to `showpro-production.pages.dev` only; the custom domain test host and its rule were removed)

## Summary

iPhones play video by asking the server for small pieces of the file (range requests, answered with status `206`). Cloudflare Pages never answers those on its own, but Cloudflare's cache in front of a custom domain does, with no code. So the site's videos must always reach visitors through a custom domain on a Cloudflare zone (a domain whose DNS is on Cloudflare, proxied). The `*.pages.dev` addresses will keep answering `200`, so range and iPhone checks run on a custom domain test host instead.

## Context

`/check verify` for spec 0003 found that on the Pages preview, a request with `Range: bytes=0-99` for `hero-loop-v1-1280.mp4` returns `200` with all 2,099,376 bytes and no `Content-Range`. The same holds for the portfolio clips (spec 0001), images, and a second Pages project on the same account. Our `public/_headers` file is not the cause.

Safari on iOS relies on range requests for video playback; a WebKit maintainer states the server is supposed to answer `206` (basis: WebKit bug 284443; Cloudflare's MP4 on iOS troubleshooting page). Both video features (the hero loop, spec 0003, and the portfolio clips, spec 0001) could fail on iPhones, which matter for an audience of event managers who browse on phones.

Forces: specs 0001 and 0003 require same origin media so the CSP stays `media-src 'self'`; the engineer wants the smallest change that works; there is no production domain yet (`SITE_URL` is a placeholder), so the hosting shape can still be set before launch.

Measured on 2026-11-27 on the engineer's own Pages site: the custom domain `abedautomation.com` answered range requests with `206` and a correct `content-range`, on a cache `MISS` (fresh query string) and on a `HIT`; the same files on `abedautomation.pages.dev` answered `200`. Cloudflare documents this: a proxied hostname can return `206` from the cache even when the origin ignores `Range` (basis: Cloudflare cache range requests reference).

## Requirements

**User stories**:
- As an event manager on an iPhone, I want the hero loop and the portfolio clips to play so that I can see the show before I get in touch.
- As the developer, I want range support to come from the hosting setup, not custom code, so that there is nothing extra to maintain.
- As the developer, I want a test host that behaves like production so that iPhone playback is proven before launch, not after.

**Acceptance criteria**:
- **AC-1**: On the custom domain test host, a `GET` with `Range: bytes=0-99` to `/media/home/hero-loop-v1-1280.mp4`, `/media/home/hero-loop-v1-960.mp4`, and one portfolio clip returns `206 Partial Content` with `Content-Range: bytes 0-99/<file size>` and a 100 byte body. This holds on a cache miss (a fresh query string) and on a repeat request.
- **AC-2**: On the custom domain test host, `/media/*` responses keep `Cache-Control: public, max-age=31536000, immutable`, and `/` sends the CSP from `public/_headers` unchanged. `public/_headers` is byte identical before and after this spec.
- **AC-3**: On a real iPhone in Safari, on the custom domain test host: the hero loop autoplays, fades in, and loops; with Low Power Mode on, the still shows with a Play button and a tap starts the loop; a portfolio clip plays with sound on tap. No error state shows in either feature.
- **AC-4**: Every response from the test host carries `X-Robots-Tag: noindex`.
- **AC-5**: No code is added for range handling: the built `out/` has no `_worker.js`, no `_routes.json`, and the repo has no `functions/` directory.
- **AC-6**: At launch, the production domain (the real `SITE_URL`) is a proxied hostname on a Cloudflare zone, and the AC-1 and AC-2 checks pass against it.
- **AC-7**: The range and iPhone checks in specs 0001 and 0003 name the custom domain host (and link here); their other preview checks stay on `pages.dev`.

## Options considered

### Option 1: Custom domain on a Cloudflare zone (the edge cache answers ranges)
Serve the site through a proxied custom domain. Cloudflare's cache fetches the full file from Pages and slices ranges itself.
**Pros**: no code; proven on the engineer's own Pages site, miss and hit; `_headers` still applies; same origin, CSP unchanged.
**Cons**: `pages.dev` previews never show `206`, so a test host is needed; depends on the zone not bypassing cache for `/media/*`.

### Option 2: Pages Function for `/media/*`
A function reads the asset and answers `Range` itself with `206` or `416`.
**Pros**: works on any hostname, including `pages.dev` previews.
**Cons**: custom code on the request path of every video; only community reported; `_headers` rules (CSP, immutable cache) do not apply to function responses, so they must be copied into code; function invocations count against plan limits.

### Option 3: Move to Workers static assets
**Pros**: Cloudflare's recommended path for new projects.
**Cons**: does not answer ranges either (workers-sdk issue 8967, closed as not planned); a hosting move for no gain on this problem.

### Option 4: Videos on R2 behind a media subdomain
**Pros**: R2 answers single ranges with `206`.
**Cons**: a second origin breaks the same origin rule from specs 0001 and 0003 and widens `media-src`; ruled out by the engineer.

## Decision

**Chosen option**: Option 1: Custom domain on a Cloudflare zone.

All video must reach visitors through a proxied custom domain on a Cloudflare zone; range and iPhone checks run on `showpro-preview.abedautomation.com` until the client's domain exists, then on the production domain.

## Rationale

The problem is a missing protocol feature at the host, and the measured evidence shows the zone cache already provides it for free, on a miss as well as a hit. That meets the engineer's "smallest change that works" bar with zero code, keeps media same origin so the CSP and the `_headers` cache rules stay exactly as specs 0001 and 0003 set them, and fits the launch plan, since the client's domain is going on Cloudflare anyway. Option 2 is the runner up: it is the only path that would make `pages.dev` previews honest, but it puts custom code in front of every video and silently drops the `_headers` rules, a worse trade than running two checks on a different host. Options 3 and 4 fail the problem or the same origin constraint.

## Feature design

**Hosting setup** (no data model, no code):
- Test host: `showpro-preview.abedautomation.com` on the existing `abedautomation.com` zone, attached to Pages project `showpro-production` and routed to the `stage-cut-redesign` branch alias (`stage-cut-redesign.showpro-production.pages.dev`; the project was recreated on 2026-11-29 to take the plain `showpro-production.pages.dev` name, replacing the earlier `-aat` one). Add the custom domain in the Pages project, then point its proxied `CNAME` at the branch alias (Cloudflare's documented way to give a branch its own domain).
- Test host privacy: a zone Transform Rule (response header modification) on `http.host eq "showpro-preview.abedautomation.com"` that sets `X-Robots-Tag: noindex`.
- Production: the client's domain on a Cloudflare zone, proxied (orange cloud), attached to the same Pages project on `main`.
- Zone rules: no Cache Rule, Page Rule, or Worker route may bypass the cache for `/media/*` on either host. MP4 is in Cloudflare's default cached extensions, so no new rule is needed.

**Value sourcing**:
| Action | Value | Source |
|---|---|---|
| Range reply | `206`, `Content-Range` | Cloudflare edge cache on the proxied hostname |
| Full file for the cache | the MP4 bytes | Pages origin (`200`) |
| Cache lifetime on `/media/*` | `immutable`, one year | `public/_headers` (spec 0001) |
| Test host name | `showpro-preview.abedautomation.com` | this spec |
| Branch it serves | `stage-cut-redesign` alias | Pages branch alias from the deploy |
| `noindex` on the test host | `X-Robots-Tag` | zone Transform Rule (this spec) |
| Production host | the client's domain | future `SITE_URL`; owner (Follow-up) |

**Key invariants**:
- Video is only ever linked by same origin paths (`/media/...`); no absolute media URLs.
- Every hostname a visitor or a range check uses is proxied through a Cloudflare zone; `pages.dev` results do not count for range or iPhone checks.
- No code answers range requests.
- `public/_headers` does not change for this spec.

**Security model**: public, read only static files. The test host is public but `noindex` and short lived. No new origin, no CSP change, no secrets.

**Configuration required**: none in the repo. Dashboard only: the custom domain, the `CNAME`, and the Transform Rule on the `abedautomation.com` zone.

**Critical test scenarios**:
- `curl -s -D - -o /dev/null -H "Range: bytes=0-99" https://showpro-preview.abedautomation.com/media/home/hero-loop-v1-1280.mp4?miss=<random>` → `206`, `content-range: bytes 0-99/2099376`; repeat without the query string twice → `206`. Same for the 960 file and `clip01-720.mp4`. Verifies **AC-1**.
- `curl -sI` a loop file → immutable cache header; `curl -sI /` → the CSP line equals the one in `public/_headers`; `git diff -- public/_headers` empty. Verifies **AC-2**.
- iPhone Safari on the test host: hero loop plays and loops; Low Power Mode → Play button, tap plays; `/portfolio` clip tap plays with sound. Verifies **AC-3**.
- `curl -sI` `/` and a loop file on the test host → `x-robots-tag: noindex`. Verifies **AC-4**.
- `ls out/_worker.js out/_routes.json functions` → none exist. Verifies **AC-5**.
- At launch, the AC-1 and AC-2 curls against the production domain pass. Verifies **AC-6**.
- Read the range checks in 0001 and 0003 → they name the custom domain host. Verifies **AC-7**.

## Build plan

Tracer Bullet: prove the real path (zone → Pages → iPhone) on the test host first; production repeats the same checks at launch.

1. (Optional, two minutes) Open the current `pages.dev` preview on the iPhone. This records whether Safari tolerates `200` today; it does not change the decision. Informs **AC-3**.
2. Add `showpro-preview.abedautomation.com` to the `showpro-production` Pages project and point its proxied `CNAME` at the `stage-cut-redesign` branch alias. Satisfies **AC-1**.
3. Add the Transform Rule for `X-Robots-Tag: noindex` on that hostname. Satisfies **AC-4**.
4. Run the range, header, and no code checks. Satisfies **AC-1**, **AC-2**, **AC-5**.
5. Run the iPhone checks for the hero loop (normal and Low Power Mode) and a portfolio clip. Satisfies **AC-3**.
6. Update the range and iPhone checks in specs 0001 and 0003 and in their `verify.md` files to name the custom domain host. Satisfies **AC-7**. (Done 2026-11-27 by `/architect` on acceptance.)
7. At launch: put the client's domain on a Cloudflare zone, proxied, attach it to the project, and run the AC-1 and AC-2 checks against it. Satisfies **AC-6**.

## Consequences

**Positive**:
- iPhone video playback comes from hosting, with no code to maintain.
- Same origin and CSP stay as specs 0001 and 0003 require.
- The same setup gives production edge caching for every static file.

**Negative / tradeoffs**:
- `pages.dev` previews never show `206`; anyone checking ranges there will see a false failure. Range and iPhone checks need the custom domain host.
- The client's site sits under the engineer's own domain during testing; it must be removed after launch.
- Launch now depends on the client's domain being proxied on Cloudflare. A domain kept on outside DNS reopens this decision (Option 2).
- A future zone rule that bypasses cache for `/media/*` would silently break iPhone playback.

**Neutral**:
- Workers static assets is not a way out of this; a later move to Workers would need this spec again.
- No change to deploys: still `wrangler pages deploy out`.

## Follow-up

- [ ] Owner: confirm the production domain and move its DNS to Cloudflare, proxied, before launch (AC-6).
- [ ] After launch: delete `showpro-preview.abedautomation.com`, its `CNAME`, and the Transform Rule.
- [ ] For `/sync`: root `AGENTS.md` Hosting line should note that video needs a proxied Cloudflare zone for range requests, and that range and iPhone checks never run on `pages.dev`.
- [ ] For a launch checklist (owned by `/scope`): include "production domain proxied on Cloudflare, range curl returns 206".

## References

**Project sources**:
- Spec 0001 (same origin portfolio clips, `206` check) · spec 0003 (hero loop, AC-14) · `public/_headers` · root `AGENTS.md` (Hosting: Cloudflare Pages)
- `/check verify hero video loop` run, 2026-11-27 (preview `200` on every file)
- Range tests on `abedautomation.com` vs `abedautomation.pages.dev`, 2026-11-27

**Practices & standards**:
- HTTP range requests and `206 Partial Content` (RFC 9110)

**Links**:
- Cloudflare cache, range requests: https://developers.cloudflare.com/cache/reference/range-requests/
- Cloudflare, MP4 videos on iOS and Safari: https://developers.cloudflare.com/cache/troubleshooting/mp4-videos-on-ios-and-safari/
- workers-sdk issue 8967 (Workers static assets ignore Range): https://github.com/cloudflare/workers-sdk/issues/8967
- WebKit bug 284443 (server should answer 206): https://bugs.webkit.org/show_bug.cgi?id=284443
- Workers static assets, headers: https://developers.cloudflare.com/workers/static-assets/headers/
