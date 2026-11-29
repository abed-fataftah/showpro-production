import type {
  PortfolioItem,
  PortfolioTeaser,
  PortfolioIntro,
} from "../schema/content";

// alt text is intentionally neutral (I can't see the images); refine per-item anytime.
// The three photos added in feature 8 (portfolio-add, art-direction.md) carry the board's alt text.
const VIDEO_ALT = "Live show performance by Showpro Production";
const PHOTO_ALT = "Live event performance by Showpro Production";

// Order follows boards/Portfolio.dc.html (portfolio.md Layout): the new photos sit 2nd, 8th and 12th.
// `duration` is whole seconds (rounded down, as the native player shows it); photo `width` and
// `height` are the `-lg.jpg` pixels. schema/validate.ts checks both against the files.
export const portfolio = [
  {
    type: "video",
    src: "/media/portfolio/clip01-720.mp4",
    poster: "/media/portfolio/clip01-poster-lg.jpg",
    alt: VIDEO_ALT,
    duration: 59,
    consentConfirmed: true,
    featured: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo27-lg.jpg",
    alt: "Dragon dance with performers in orange and green",
    width: 1600,
    height: 1066,
    consentConfirmed: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo37-lg.jpg",
    alt: PHOTO_ALT,
    width: 1600,
    height: 1067,
    consentConfirmed: true,
    featured: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo09-lg.jpg",
    alt: PHOTO_ALT,
    width: 1600,
    height: 2400,
    consentConfirmed: true,
    featured: true,
  },
  {
    type: "video",
    src: "/media/portfolio/clip03-720.mp4",
    poster: "/media/portfolio/clip03-poster-lg.jpg",
    alt: VIDEO_ALT,
    duration: 43,
    consentConfirmed: true,
    featured: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo04-lg.jpg",
    alt: PHOTO_ALT,
    width: 1600,
    height: 1067,
    consentConfirmed: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo14-lg.jpg",
    alt: PHOTO_ALT,
    width: 1600,
    height: 2400,
    consentConfirmed: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo16-lg.jpg",
    alt: "Dancer with a giant feather fan",
    width: 1600,
    height: 1067,
    consentConfirmed: true,
  },
  {
    type: "video",
    src: "/media/portfolio/clip05-720.mp4",
    poster: "/media/portfolio/clip05-poster-lg.jpg",
    alt: VIDEO_ALT,
    duration: 50,
    consentConfirmed: true,
    featured: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo24-lg.jpg",
    alt: PHOTO_ALT,
    width: 1600,
    height: 1067,
    consentConfirmed: true,
  },
  {
    type: "video",
    src: "/media/portfolio/clip02-720.mp4",
    poster: "/media/portfolio/clip02-poster-lg.jpg",
    alt: VIDEO_ALT,
    duration: 49,
    consentConfirmed: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo45-lg.jpg",
    alt: "Showgirls in feathered costumes",
    width: 1600,
    height: 1200,
    consentConfirmed: true,
  },
  {
    type: "video",
    src: "/media/portfolio/clip04-720.mp4",
    poster: "/media/portfolio/clip04-poster-lg.jpg",
    alt: VIDEO_ALT,
    duration: 43,
    consentConfirmed: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo36-lg.jpg",
    alt: PHOTO_ALT,
    width: 1600,
    height: 1067,
    consentConfirmed: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo21-lg.jpg",
    alt: PHOTO_ALT,
    width: 1600,
    height: 2400,
    consentConfirmed: true,
  },
  {
    type: "video",
    src: "/media/portfolio/clip06-720.mp4",
    poster: "/media/portfolio/clip06-poster-lg.jpg",
    alt: VIDEO_ALT,
    duration: 59,
    consentConfirmed: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo29-lg.jpg",
    alt: PHOTO_ALT,
    width: 1600,
    height: 1067,
    consentConfirmed: true,
  },
  {
    type: "video",
    src: "/media/portfolio/clip07-720.mp4",
    poster: "/media/portfolio/clip07-poster-lg.jpg",
    alt: VIDEO_ALT,
    duration: 50,
    consentConfirmed: true,
  },
  {
    type: "photo",
    src: "/media/portfolio/photo42-lg.jpg",
    alt: PHOTO_ALT,
    width: 1600,
    height: 1098,
    consentConfirmed: true,
  },
] as const satisfies readonly PortfolioItem[];

// Home work teaser (home.md Content). The line is the handoff's tidied version (label DR), so it
// stays `drafted` until the owner approves it. The tiles are the first five `featured` items above.
export const portfolioTeaser = {
  heading: "Selected work",
  line: "A complete end-to-end bespoke service, from conception to execution, bringing your vision to life.",
  drafted: ["line"],
} as const satisfies PortfolioTeaser;

// Portfolio page (portfolio.md Content). `bandHeading` is drafted (DR) until the owner approves it.
export const portfolioIntro = {
  heading: "One curated look at what we do.",
  lede: "Live bands, dance productions, models and ushers, and the shows we build around them.",
  bandHeading: "Want this at your event?",
  drafted: ["bandHeading"],
} as const satisfies PortfolioIntro;
