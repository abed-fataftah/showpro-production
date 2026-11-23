# Stage 6: Art direction (Polished, Direction A · Stage Cut)

Media is Showpro's own footage (decision: keep current media). No AI image generation needed.

## Photo direction
- **Subject:** performers mid-performance, on stage or with the audience. Costume colour is the hero; the page frame stays black, white and one red.
- **Crop:** tight to the performers. Cut off empty ceilings and floors. In tiles, faces sit in the top third (`object-position` set per image).
- **Tone:** keep the photos' own saturated colour. No filters, no duotone, no grading to the red.
- **Over images:** text only on a dark scrim (left-to-right black gradient on the hero, bottom gradient on tiles). Never text straight on a photo.
- **Shape:** tiles and feature images are cut on the logo's slant (`clip-path`, about 6% inset on one side). Full-bleed hero stays rectangular.
- **Do not:** use stock photos, mirror images that contain text or logos, crop off a performer's head, or show the burned-in Showpro watermark next to the real logo in the header.

## Shot list (real media mapped to slots)

| ID | Page | Purpose | Source | Type | Aspect | Notes |
|---|---|---|---|---|---|---|
| `home-hero-loop` | Home | Hero background | clip02.mp4, 6.0 s to 13.0 s | Video loop, muted, no audio track | 16:9 | Test encode: MP4 2,083 KB / WebM 1,985 KB at 1280 px, CRF 28/38. Ends before the black logo card at about 14 s |
| `home-hero-still` | Home | LCP image + reduced-motion still | `media-work/src-photos/BZ95916.JPG` (kaleidoscope LED stage, full cast) | Image | 16:9 crop | Clean original, no watermark. Export 2880 px AVIF/WebP, 200 KB or less. Video fades in over it once ready |
| `home-loop-poster` | Home | `poster` of the loop | clip02.mp4 frame at 9.5 s | Image | 16:9 | Test: 1600 px WebP, 55 KB |
| `svc-band` | Home | Service tile | `src-photos/20250427 Black Pearl Dinner Day 3-67.jpg` | Image | 14:13 tile | Marina Bay Sands band + singer |
| `svc-dance` | Home | Service tile | `src-photos/BZ94516.JPG` | Image | 14:13 tile | Winged dancer under stage light |
| `svc-models` | Home | Service tile | `src-photos/ISP_4185.jpg` | Image | 14:13 tile | Period-costume models |
| `svc-sound` | Home | Service tile | `src-photos/BZ95951.JPG` | Image | 14:13 tile | Full LED stage (shows lighting, not an act) |
| `portfolio-add` | Portfolio | New items | `src-photos/BZ9_2632.JPG` (dragon dance), `BZ94424.JPG` (feather fan), `copy_3B5520DD-….jpeg` (showgirls) | Image | as source | Approved 2026-11-23 |
| `portfolio-*` | Portfolio | Grid | all 7 clips + 10 photos | Video / image | as source | Clips play on tap only, `preload="none"` |
| `og` | All | Share image | `public/og/og.jpg` | Image | 1200×630 | Re-make in direction A (red slant + photo) |

## Specs and budgets (Polished starting defaults)

| Asset | Cap | Status |
|---|---|---|
| Hero poster / LCP | 200 KB | 55 KB test: OK |
| Hero loop (from brief: video hero approved at Stage 2) | 2.5 MB, 8 s or less | 2.0 MB, 7 s: OK. Plays longer than 5 s, so it needs a visible pause control |
| Service tile images | 150 KB | From full-size originals (3–28 MB): export at tile size × 2 (1120 px) to AVIF/WebP, 150 KB or less each |
| Portfolio clips (play on tap) | Re-encode | **14–23 MB each, 43–60 s, with audio.** Tested 2026-11-23: plain 720p CRF 28 only reaches 18 MB (clip01) / 13 MB (clip03), because glitter, LED walls and fast cuts are hard to compress. **Use 720p, CRF 26 with `-maxrate 1100k -bufsize 2200k`, AAC 96k: clip01 8.2 MB, clip03 6.2 MB**, with no visible loss at tile size (frame compared). Expect about 6–9 MB per clip. `preload="none"`; plays only on tap |

Every asset records width and height so the page reserves its space.

## Source note (2026-11-23)
The owner's Drive folder (55 files) is byte-identical to `media-work/src-photos` + `src-videos`. The photos are clean originals; every video has the logo burned in. Clean video exports must come from whoever edited the videos.

## Known issues
- **Burned-in watermarks (corrected 2026-11-23):** clips carry **two** burned-in marks: **top-left "STAN LEE PRODUCTION"** (another company's logo) and top-right the Showpro mark. clip01 also has captions burned in. Showing a third-party company's logo on Showpro's own site is a **business/rights question for the owner** (partner? subcontractor? permission?). In the hero, the top gradient and header cover most of the watermark, but **clean exports without the watermark are best**. This is an open item for the owner.
- clip02 is a highlight reel with a cut every ~2 s. That's fine for energy, but the loop jumps at the restart; a 300 ms fade to black at the loop point hides it.

## Alt text (English)
- Hero still (BZ95916): "Full cast performing in front of a kaleidoscope LED stage".
- Loop: decorative (`aria-hidden`); the still carries the alt text.
- Tiles: see the services study board. Each tile's alt describes the photo; the service name is real text, not part of the image.
- Portfolio: per-item alt text is still an open item (currently generic).

## Reproduce the hero encodes
```bash
ffmpeg -ss 6 -i clip02.mp4 -t 7 -an -vf "scale=1280:-2,fps=25" -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart hero-loop.mp4
ffmpeg -ss 6 -i clip02.mp4 -t 7 -an -vf "scale=1280:-2,fps=25" -c:v libvpx-vp9 -crf 38 -b:v 0 hero-loop.webm
ffmpeg -ss 9.5 -i clip02.mp4 -frames:v 1 -vf scale=1600:-2 -c:v libwebp -quality 72 hero-poster.webp
```

## Portfolio clip encode (tested)
```bash
ffmpeg -i clipNN.mp4 -vf "scale=1280:-2" -c:v libx264 -crf 26 -maxrate 1100k -bufsize 2200k -preset slow -c:a aac -b:a 96k -movflags +faststart clipNN-720.mp4
```
