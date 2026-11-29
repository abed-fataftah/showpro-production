import type { Hero } from "../schema/content";
export const hero = {
  headline: "Bringing Live To Life",
  // Drafted for the Stage Cut redesign (home.md, label DR). Remove a key from `drafted` once the owner approves it.
  lead: "Dancers, singers, musicians and models, rehearsed to your event's theme, from concept to the night.",
  proof: "Hotels & resorts · Casinos · Corporate · Malls",
  subhead: "Showpro Production is a cutting edge international creative and talent agency that elevates any event or function. Our extensive and diverse network of world class talent provides breath taking and unforgettable experiences! We provide a complete end-to-end bespoke service, from conception to execution making sure we bring your vision to life.",
  image: {
    src: "/media/home/hero-1920.jpg",
    alt: "Full cast performing in front of a kaleidoscope LED stage",
  },
  // Background loop (spec 0003). Cut from the watermarked clip02, so it stays drafted until the owner
  // approves it or sends a clean clip. A new encode is a new version (v2) and a new path here.
  video: { src: "/media/home/hero-loop-v1-1280.mp4" },
  drafted: ["lead", "proof", "video"],
} as const satisfies Hero;
